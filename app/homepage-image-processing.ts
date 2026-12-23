import "server-only";
import sharp from "sharp";
import { createHash, randomUUID } from "node:crypto";
import { mkdir, readFile, readdir, rename, stat, unlink, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { homepageImageMaxWidth, homepageImageWidths } from "./homepage-image-sizes";

export const homepageImageInputLimit = 8 * 1024 * 1024;
export const homepageImagePixelLimit = 40_000_000;
export const homepageImageCacheLimit = 256 * 1024 * 1024;
// Bump whenever output settings change. Source UUIDs are immutable (x-upsert:false).
export const homepageImagePipelineVersion = "webp-v2-orient-q72-e5";
export class HomepageImageError extends Error {
  constructor(message: string, public readonly status: number) { super(message); }
}
export function homepageImageWidth(url: string): number {
  const values = new URL(url).searchParams.getAll("w");
  if (!values.length) return homepageImageMaxWidth;
  const width = Number(values[0]);
  if (values.length !== 1 || String(width) !== values[0] || !homepageImageWidths.some(value => value === width)) throw new HomepageImageError("Invalid image width", 400);
  return width;
}

let active = 0;
const queue: { start: () => void; cancel: () => void }[] = [];
async function acquire(signal: AbortSignal): Promise<() => void> {
  signal.throwIfAborted();
  if (active >= 2) {
    if (queue.length >= 16) throw new HomepageImageError("Image processor busy", 503);
    await new Promise<void>((resolve, reject) => {
      const cleanup = () => { clearTimeout(timer); signal.removeEventListener("abort", entry.cancel); };
      const entry = {
        start: () => { cleanup(); resolve(); },
        cancel: () => {
          const index = queue.indexOf(entry);
          if (index >= 0) queue.splice(index, 1);
          cleanup();
          reject(signal.aborted ? signal.reason : new HomepageImageError("Image processor queue timed out", 503));
        },
      };
      const timer = setTimeout(entry.cancel, 10_000);
      timer.unref();
      queue.push(entry); signal.addEventListener("abort", entry.cancel, { once: true });
    });
  } else active++;
  return () => { const next = queue.shift(); if (next) next.start(); else active--; };
}
// Callback runs only after admission, so callers do not buffer queued uploads.
export async function withHomepageImageJob<T>(job: (signal: AbortSignal) => Promise<T>, signal: AbortSignal = new AbortController().signal): Promise<T> {
  const release = await acquire(signal);
  try { signal.throwIfAborted(); return await job(signal); } finally { release(); }
}

export async function readHomepageImage(response: Response, signal: AbortSignal, limit = homepageImageInputLimit): Promise<Buffer> {
  const reader = response.body?.getReader();
  if (!reader) throw new HomepageImageError("Missing image", 404);
  const cancel = () => { void reader.cancel().catch(() => {}); };
  signal.addEventListener("abort", cancel, { once: true });
  try {
    signal.throwIfAborted();
    if (Number(response.headers.get("content-length")) > limit) throw new HomepageImageError("Image exceeds 8 MB", 413);
    const chunks: Uint8Array[] = []; let size = 0;
    while (true) {
      const { done, value } = await reader.read();
      signal.throwIfAborted();
      if (done) break;
      size += value.byteLength;
      if (size > limit) throw new HomepageImageError("Image exceeds 8 MB", 413);
      chunks.push(value);
    }
    return Buffer.concat(chunks, size);
  } finally {
    signal.removeEventListener("abort", cancel);
    await reader.cancel().catch(() => {}); reader.releaseLock();
  }
}

// Upload masters retain their original quality; delivery derivatives use a separate policy.
// Both paths must run inside withHomepageImageJob.
export function normalizeHomepageImage(input: Uint8Array, width = homepageImageMaxWidth): Promise<Buffer> {
  return encodeHomepageImage(input, width, { quality: 82, effort: 4 });
}
async function encodeHomepageImage(input: Uint8Array, width: number, output: { quality: number; effort: number }): Promise<Buffer> {
  if (input.byteLength > homepageImageInputLimit) throw new HomepageImageError("Image exceeds 8 MB", 413);
  try {
    return await sharp(input, { limitInputPixels: homepageImagePixelLimit, failOn: "warning" })
      .autoOrient()
      .resize({ width, height: homepageImageMaxWidth, fit: "inside", withoutEnlargement: true })
      .webp(output)
      .timeout({ seconds: 10 })
      .toBuffer(); // No metadata retention: EXIF and other metadata are stripped.
  } catch (error) {
    const message = error instanceof Error ? error.message : "Invalid raster";
    if (/pixel limit/i.test(message)) throw new HomepageImageError("Image exceeds 40 MP", 413);
    throw new HomepageImageError("Invalid image", /timeout/i.test(message) ? 503 : 400);
  }
}

const cacheDirectory = () => process.env.HOMEPAGE_IMAGE_CACHE_DIR || join(process.cwd(), ".next/cache/homepage-images");
const digest = (value: string | Uint8Array) => createHash("sha256").update(value).digest("hex");
export const homepageImageETag = (bytes: Uint8Array): string => `"${digest(bytes)}"`;
async function cachedImage(path: string): Promise<Buffer | null> {
  try {
    const info = await stat(path);
    if (info.size > homepageImageInputLimit) return null;
    return await readFile(path);
  } catch (error) { if ((error as NodeJS.ErrnoException).code === "ENOENT") return null; throw error; }
}
// Serialize disk mutations within the process, including eviction and atomic rename.
let cacheWrite: Promise<void> = Promise.resolve();
async function storeImage(directory: string, key: string, bytes: Buffer) {
  const write = cacheWrite.catch(() => {}).then(async () => {
    await mkdir(directory, { recursive: true });
    const path = join(directory, `${key}.webp`), temporary = join(directory, `${key}.${randomUUID()}.tmp`);
    try {
      await writeFile(temporary, bytes, { flag: "wx", mode: 0o600 });
      await rename(temporary, path);
      const entries = [];
      let temporaryBytes = 0;
      for (const name of await readdir(directory)) {
        const temporaryFile = /^[a-f0-9]{64}\.[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}\.tmp$/.test(name);
        if (!temporaryFile && !/^[a-f0-9]{64}\.webp$/.test(name)) continue;
        try {
          const info = await stat(join(directory, name));
          if (temporaryFile) {
            if (Date.now() - info.mtimeMs >= 3_600_000) await unlink(join(directory, name));
            else temporaryBytes += info.size;
          } else entries.push({ name, size: info.size, time: info.mtimeMs });
        }
        catch (error) { if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error; }
      }
      let total = entries.reduce((sum, entry) => sum + entry.size, temporaryBytes);
      for (const entry of entries.sort((a, b) => a.time - b.time)) {
        if (total <= homepageImageCacheLimit) break;
        await unlink(join(directory, entry.name)).catch(error => { if (error.code !== "ENOENT") throw error; });
        total -= entry.size;
      }
    } finally { await unlink(temporary).catch(error => { if (error.code !== "ENOENT") throw error; }); }
  });
  cacheWrite = write; await write;
}

type Flight = { promise: Promise<Buffer>; controller: AbortController; users: number };
const flights = new Map<string, Flight>();
function subscribe(flight: Flight, signal: AbortSignal): Promise<Buffer> {
  flight.users++;
  return new Promise((resolve, reject) => {
    let finished = false;
    const finish = (error?: unknown, bytes?: Buffer) => {
      if (finished) return; finished = true;
      signal.removeEventListener("abort", abort);
      if (--flight.users === 0) flight.controller.abort();
      if (error) reject(error); else resolve(bytes!);
    };
    const abort = () => finish(signal.reason);
    signal.addEventListener("abort", abort, { once: true });
    flight.promise.then(bytes => finish(undefined, bytes), error => finish(error));
    if (signal.aborted) abort();
  });
}
// The route must authorize EVERY request before calling this (even cache hits).
export function homepageImageVariant(file: string, width: number, fetchOriginal: (signal: AbortSignal) => Promise<Response>, signal: AbortSignal): Promise<Buffer> {
  signal.throwIfAborted();
  const directory = cacheDirectory();
  const key = digest(`${homepageImagePipelineVersion}:${file}:${width}`), flightKey = `${directory}/${key}`;
  let flight = flights.get(flightKey);
  if (!flight || flight.controller.signal.aborted) {
    const controller = new AbortController();
    const promise = (async () => {
      return withHomepageImageJob(async jobSignal => {
        const cached = await cachedImage(join(directory, `${key}.webp`));
        if (cached) return cached;
        const fetchSignal = AbortSignal.any([jobSignal, AbortSignal.timeout(10_000)]);
        const response = await fetchOriginal(fetchSignal);
        if (!response.ok) {
          await response.body?.cancel().catch(() => {});
          throw new HomepageImageError("Original unavailable", response.status === 404 ? 404 : 503);
        }
        const input = await readHomepageImage(response, fetchSignal);
        const output = await encodeHomepageImage(input, width, { quality: 72, effort: 5 });
        jobSignal.throwIfAborted();
        await storeImage(directory, key, output);
        return output;
      }, controller.signal);
    })();
    flight = { promise, controller, users: 0 };
    flights.set(flightKey, flight);
    void promise.finally(() => { if (flights.get(flightKey) === flight) flights.delete(flightKey); }).catch(() => {});
  }
  return subscribe(flight, signal);
}

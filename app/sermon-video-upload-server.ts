import "server-only";
import { createHash, randomUUID } from "node:crypto";
import { createReadStream, createWriteStream } from "node:fs";
import { link, mkdir, readFile, readdir, rename, rm, stat, statfs, unlink, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { Readable, Transform, Writable } from "node:stream";
import { pipeline } from "node:stream/promises";
import { VIDEO_MAX_BYTES } from "./sermon-model";
import { sermonVideoFile, sermonVideoRoot, sermonVideoStatus } from "./sermon-video-store";
import { VIDEO_CHUNK_BYTES, VIDEO_UPLOAD_TTL_MS, type VideoUploadPlan, type VideoUploadState } from "./sermon-video-upload-model";

type Manifest = VideoUploadPlan & { owner: string; expiresAt: number };
export class VideoUploadError extends Error { constructor(public status: number, message: string) { super(message); } }
function fail(status: number, message: string): never { throw new VideoUploadError(status, message); }
const sessionsRoot = () => join(sermonVideoRoot(), ".uploads");
const directory = (id: string) => join(sessionsRoot(), id);
const manifestPath = (id: string) => join(directory(id), "manifest.json");
const exists = (path: string) => stat(path).then(() => true, () => false);
const shared = globalThis as typeof globalThis & { churchVideoLocks?: Map<string, Promise<unknown>>; churchVideoCleanupTimer?: ReturnType<typeof setInterval> };
const locks = shared.churchVideoLocks ??= new Map();
export async function videoUploadLock<T>(key: string, operation: () => Promise<T>): Promise<T> {
  const previous = locks.get(key) ?? Promise.resolve();
  const next = previous.catch(() => {}).then(operation); locks.set(key, next);
  try { return await next; } finally { if (locks.get(key) === next) locks.delete(key); }
}
async function manifest(id: string, owner: string): Promise<Manifest | null> {
  const data = await readFile(manifestPath(id), "utf8").catch(error => { if (error.code === "ENOENT") return null; throw error; });
  if (!data) return null;
  const value = JSON.parse(data) as Manifest;
  if (value.owner !== owner) fail(403, "To przesyłanie należy do innego autora.");
  if (value.expiresAt <= Date.now()) fail(410, "Przesyłanie wygasło. Usuń je i wybierz plik ponownie.");
  return value;
}
export function ensureVideoUploadCleanup() {
  if (!shared.churchVideoCleanupTimer) {
    shared.churchVideoCleanupTimer = setInterval(() => { void cleanupExpiredVideoUploads().catch(error => console.error("Video upload cleanup:", error.message)); }, 3600_000);
    shared.churchVideoCleanupTimer.unref();
  }
}
export async function videoUploadState(id: string, owner: string): Promise<VideoUploadState | null> {
  ensureVideoUploadCleanup();
  const value = await manifest(id, owner); if (!value) return null;
  const names = new Set(await readdir(directory(id)));
  return { fingerprint: value.fingerprint, size: value.size, expiresAt: value.expiresAt,
    received: value.hashes.flatMap((_, index) => names.has(index + ".part") ? [index] : []), committed: names.has("committed") };
}
export async function startVideoUpload(id: string, owner: string, input: unknown) {
  const plan = input as VideoUploadPlan;
  if (!plan || !Number.isSafeInteger(plan.size) || plan.size <= 0 || plan.size > VIDEO_MAX_BYTES ||
    !Array.isArray(plan.hashes) || plan.hashes.length !== Math.ceil(plan.size / VIDEO_CHUNK_BYTES) ||
    !plan.hashes.every(hash => typeof hash === "string" && /^[a-f0-9]{64}$/.test(hash)) ||
    typeof plan.name !== "string" || plan.name.length > 200) fail(400, "Nieprawidłowy plik MP4.");
  const fingerprint = createHash("sha256").update(JSON.stringify({ size: plan.size, hashes: plan.hashes })).digest("hex");
  if (plan.fingerprint !== fingerprint) fail(400, "Nieprawidłowa suma kontrolna pliku.");
  return videoUploadLock("initialize", async () => {
    await mkdir(sessionsRoot(), { recursive: true, mode: 0o700 });
    await cleanupExpiredVideoUploads();
    return videoUploadLock(id, async () => {
    const current = await manifest(id, owner);
    if (current && !(await exists(join(directory(id), "committed")) && sermonVideoStatus(id) === "failed")) {
      if (current.fingerprint !== fingerprint) fail(409, "Wybrano inny plik. Wybierz poprzedni albo usuń nieukończone przesyłanie.");
      return videoUploadState(id, owner);
    }
    if (current) await rm(directory(id), { recursive: true, force: true });
    if (["ready", "processing"].includes(sermonVideoStatus(id))) fail(409, "Kazanie ma już wideo lub trwa jego przetwarzanie.");
    const legacy = (await readdir(sermonVideoRoot())).some(name => name.startsWith(id + ".pending.") && name.endsWith(".upload"));
    if (legacy) fail(409, "Trwa przesyłanie w innym oknie. Poczekaj na jego zakończenie.");
    let reservations = 0, active = 0;
    for (const name of await readdir(sessionsRoot())) {
      const value = await readFile(join(sessionsRoot(), name, "manifest.json"), "utf8").then(data => JSON.parse(data) as Manifest, () => null);
      if (!value) continue;
      if (!await exists(join(sessionsRoot(), name, "committed"))) { active++; reservations += 2 * value.size; }
    }
    if (active >= 4) fail(503, "Serwer przyjmuje już kilka nagrań. Spróbuj później.");
    const disk = await statfs(sermonVideoRoot());
    if (disk.bavail * disk.bsize < reservations + 2 * plan.size + 2 * VIDEO_MAX_BYTES) fail(507, "Za mało wolnego miejsca na przetwarzanie wideo.");
    await mkdir(directory(id), { recursive: true, mode: 0o700 });
    try {
      const temporary = join(directory(id), randomUUID() + ".writing");
      await writeFile(temporary, JSON.stringify({ ...plan, owner, expiresAt: Date.now() + VIDEO_UPLOAD_TTL_MS }), { flag: "wx", mode: 0o600 });
      await rename(temporary, manifestPath(id));
    }
    catch (error) { await rm(directory(id), { recursive: true, force: true }); throw error; }
    return videoUploadState(id, owner);
    });
  });
}
export async function saveVideoChunk(id: string, owner: string, fingerprint: string, index: number, request: Request) {
  return videoUploadLock(id, async () => {
    const value = await manifest(id, owner);
    if (!value) fail(404, "Nie znaleziono przesyłania. Wybierz plik ponownie.");
    if (value.fingerprint !== fingerprint || !Number.isInteger(index) || index < 0 || index >= value.hashes.length) fail(409, "Część nie należy do wybranego pliku.");
    const destination = join(directory(id), index + ".part");
    const duplicate = await exists(join(directory(id), "committed")) || await exists(destination);
    if (!request.body) fail(400, "Brak części pliku.");
    const expected = Math.min(VIDEO_CHUNK_BYTES, value.size - index * VIDEO_CHUNK_BYTES);
    const declared = request.headers.get("content-length");
    if (declared !== null && Number(declared) !== expected) fail(400, "Niepełna część pliku.");
    const disk = await statfs(sermonVideoRoot());
    if (disk.bavail * disk.bsize < expected + 2 * VIDEO_MAX_BYTES) fail(507, "Za mało miejsca na wideo.");
    const temporary = join(directory(id), randomUUID() + ".writing");
    let bytes = 0; const hash = createHash("sha256");
    try {
      const limiter = new Transform({ transform(chunk: Buffer, _, done) {
        bytes += chunk.length;
        if (bytes > expected) done(new VideoUploadError(413, "Za duża część pliku."));
        else { hash.update(chunk); done(null, chunk); }
      } });
      await pipeline(Readable.fromWeb(request.body as import("node:stream/web").ReadableStream), limiter,
        duplicate ? new Writable({ write(_chunk, _encoding, done) { done(); } }) : createWriteStream(temporary, { flags: "wx", mode: 0o600 }), { signal: AbortSignal.any([request.signal, AbortSignal.timeout(180_000)]) });
      if (bytes !== expected || hash.digest("hex") !== value.hashes[index]) fail(422, "Część jest niepełna lub uszkodzona. Zostanie wysłana ponownie.");
      if (!duplicate) await link(temporary, destination);
      return videoUploadState(id, owner);
    } finally { await unlink(temporary).catch(() => {}); }
  });
}
export async function completeVideoUpload(id: string, owner: string, fingerprint: string) {
  return videoUploadLock(id, async () => {
    const value = await manifest(id, owner); if (!value) fail(404, "Nie znaleziono przesyłania.");
    if (fingerprint !== value.fingerprint) fail(409, "Wybrano inny plik.");
    if (await exists(join(directory(id), "committed"))) return;
    const pending = sermonVideoFile(id, "pending");
    const temporary = join(directory(id), "assembled.writing");
    if (!["ready", "processing"].includes(sermonVideoStatus(id))) {
      for (let index = 0; index < value.hashes.length; index++) {
        const info = await stat(join(directory(id), index + ".part")).catch(() => null);
        if (info?.size !== Math.min(VIDEO_CHUNK_BYTES, value.size - index * VIDEO_CHUNK_BYTES)) fail(409, "Brakuje części pliku. Wznów przesyłanie.");
      }
      async function* chunks() { for (let index = 0; index < value!.hashes.length; index++) yield* createReadStream(join(directory(id), index + ".part")); }
      try {
        await pipeline(Readable.from(chunks()), createWriteStream(temporary, { flags: "w", mode: 0o600 }));
        await link(temporary, pending);
      } finally { await unlink(temporary).catch(() => {}); }
    }
    await writeFile(join(directory(id), "committed"), "", { mode: 0o600 });
    for (let index = 0; index < value.hashes.length; index++) await unlink(join(directory(id), index + ".part")).catch(() => {});
  });
}
export async function deleteVideoUpload(id: string, owner: string) {
  return videoUploadLock(id, async () => {
    const value = await readFile(manifestPath(id), "utf8").then(data => JSON.parse(data) as Manifest, () => null);
    if (value && value.owner !== owner) fail(403, "To przesyłanie należy do innego autora.");
    await rm(directory(id), { recursive: true, force: true });
  });
}
export async function cleanupExpiredVideoUploads() {
  const names = await readdir(sessionsRoot()).catch(error => { if (error.code === "ENOENT") return []; throw error; });
  for (const id of names) {
    if (!/^[a-f0-9-]{36}$/.test(id)) continue;
    await videoUploadLock(id, async () => {
      const value = await readFile(manifestPath(id), "utf8").then(data => JSON.parse(data) as Manifest, () => null);
      if (value && value.expiresAt < Date.now()) await rm(directory(id), { recursive: true, force: true });
    });
  }
}

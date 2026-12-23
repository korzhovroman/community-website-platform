import { BlobSource, Conversion, Input, MP4, Mp4OutputFormat, Output, Quality, StreamTarget } from "mediabunny";

type Job = { id: string; fingerprint: string; file: File };
const scope = globalThis as unknown as { onmessage: ((event: MessageEvent<Job>) => void) | null; postMessage: (value: unknown) => void };
const VERSION = 2;
scope.onmessage = event => { void compress(event.data).catch(error => scope.postMessage({ type: "fallback", message: error.message === "slow" ? "Na tym urządzeniu zmniejszanie trwałoby zbyt długo. Wysyłamy oryginał z możliwością wznowienia." : "Nie udało się zmniejszyć pliku na tym urządzeniu. Wysyłamy oryginał z możliwością wznowienia." })); };
async function compress({ id, fingerprint, file }: Job) {
  const root = await navigator.storage.getDirectory();
  const directory = await root.getDirectoryHandle("church-video", { create: true });
  const entries = directory as FileSystemDirectoryHandle & { entries(): AsyncIterableIterator<[string, FileSystemHandle]> };
  for await (const [name, handle] of entries.entries()) {
    if (handle.kind !== "file" || !/^[a-f0-9-]{36}\.(json|mp4)$/.test(name)) continue;
    try {
      const stored = await (await directory.getFileHandle(name)).getFile();
      const expired = name.endsWith(".json") ? JSON.parse(await stored.text()).expiresAt < Date.now() : stored.lastModified < Date.now() - 72 * 3600_000;
      if (expired) { await directory.removeEntry(name); if (name.endsWith(".json")) await directory.removeEntry(name.replace(/\.json$/, ".mp4")).catch(() => {}); }
    } catch { /* Another tab may already have removed an expired local file. */ }
  }
  const filename = id + ".mp4", metadata = id + ".json";
  try {
    const cached = JSON.parse(await (await (await directory.getFileHandle(metadata)).getFile()).text());
    if (cached.fingerprint === fingerprint && cached.version === VERSION && cached.expiresAt > Date.now()) {
      const output = await (await directory.getFileHandle(filename)).getFile();
      if (output.size === cached.size) { scope.postMessage({ type: "done", file: output, cached: true }); return; }
    }
  } catch { /* Missing or evicted local files are regenerated from the original. */ }
  if (!("VideoEncoder" in globalThis) || !("VideoDecoder" in globalThis)) { scope.postMessage({ type: "fallback", message: "Ta przeglądarka nie obsługuje szybkiego zmniejszania wideo. Wysyłamy oryginał z możliwością wznowienia." }); return; }
  const input = new Input({ formats: [MP4], source: new BlobSource(file) });
  let conversion: Conversion | undefined;
  try {
    const video = await input.getPrimaryVideoTrack();
    if (!video || !await video.canDecode()) throw new Error("unsupported");
    const color = await video.getColorSpace();
    if (["pq", "hlg", "smpte2084", "arib-std-b67"].includes(String(color.transfer)) || String(color.primaries) === "bt2020") {
      scope.postMessage({ type: "fallback", message: "Zachowujemy oryginał HDR, aby nie zmieniać kolorów i jasności nagrania." }); return;
    }
    const width = await video.getDisplayWidth(), height = await video.getDisplayHeight();
    const duration = await input.computeDuration();
    if (!Number.isFinite(duration) || duration <= 0 || duration > 4 * 3600) throw new Error("duration");
    // Avoid re-encoding already compact recordings; preserve their original quality.
    if (file.size * 8 / duration < width * height * 3) { scope.postMessage({ type: "fallback", message: "Plik jest już dobrze skompresowany. Wysyłamy oryginał bez dodatkowej utraty jakości." }); return; }
    const estimate = await navigator.storage.estimate();
    if ((estimate.quota ?? 0) - (estimate.usage ?? 0) < file.size * 1.1) throw new Error("quota");
    await directory.removeEntry(metadata).catch(() => {});
    const handle = await directory.getFileHandle(filename, { create: true });
    const writable = await handle.createWritable();
    const output = new Output({ format: new Mp4OutputFormat({ fastStart: false }), target: new StreamTarget(writable, { chunked: true, chunkSize: 1024 * 1024 }) });
    conversion = await Conversion.init({ input, output, video: { codec: "avc", quality: new Quality({ quantizer: 18, bitrate: Math.max(1_500_000, width * height * 3) }), hardwareAcceleration: "no-preference" } });
    if (!conversion.isValid || conversion.discardedTracks.length) { await conversion.cancel(); throw new Error("tracks"); }
    const started = performance.now(); let tooSlow = false;
    conversion.onProgress = progress => {
      scope.postMessage({ type: "progress", percent: Math.min(99, Math.floor(progress * 100)) });
      const elapsed = (performance.now() - started) / 1000;
      if (elapsed > 8 && progress > 0 && elapsed / progress > Math.max(30, file.size / (1024 * 1024) * 0.5)) {
        tooSlow = true; void conversion?.cancel();
      }
    };
    try { await conversion.execute(); } catch (error) { if (tooSlow) throw new Error("slow"); throw error; }
    const result = await handle.getFile();
    if (!result.size || result.size >= file.size * 0.9) { await directory.removeEntry(filename); scope.postMessage({ type: "fallback", message: "Dodatkowe zmniejszanie nie daje istotnej oszczędności. Wysyłamy oryginał." }); return; }
    const check = new Input({ formats: [MP4], source: new BlobSource(result) });
    try {
      if (Math.abs(await check.computeDuration() - duration) > 0.25 || (await check.getAudioTracks()).length !== (await input.getAudioTracks()).length) throw new Error("integrity");
    } finally { check.dispose(); }
    const meta = await (await directory.getFileHandle(metadata, { create: true })).createWritable();
    await meta.write(JSON.stringify({ version: VERSION, fingerprint, size: result.size, expiresAt: Date.now() + 72 * 3600_000 })); await meta.close();
    scope.postMessage({ type: "done", file: result });
  } catch (error) {
    await conversion?.cancel().catch(() => {});
    await directory.removeEntry(filename).catch(() => {}); await directory.removeEntry(metadata).catch(() => {});
    throw error;
  } finally { input.dispose(); }
}

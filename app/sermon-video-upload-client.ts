import { compressSermonVideo } from "./sermon-video-compress";
import { VIDEO_CHUNK_BYTES, videoFilePlan, type VideoUploadState, type VideoTransferProgress } from "./sermon-video-upload-model";
class TransferError extends Error { constructor(message: string, public status: number) { super(message); } }
const pause = (ms: number, signal: AbortSignal) => new Promise<void>((resolve, reject) => {
  const abort = () => { clearTimeout(timer); reject(signal.reason); };
  const timer = setTimeout(() => { signal.removeEventListener("abort", abort); resolve(); }, ms);
  signal.addEventListener("abort", abort, { once: true }); if (signal.aborted) abort();
});
async function api(url: string, token: string, signal: AbortSignal, method: string, body?: BodyInit, fingerprint?: string) {
  const response = await fetch(url, { method, signal: AbortSignal.any([signal, AbortSignal.timeout(210_000)]), headers: {
    authorization: `Bearer ${token}`, "content-type": body instanceof Blob ? "application/octet-stream" : "application/json", ...(fingerprint ? { "upload-fingerprint": fingerprint } : {}),
  }, body });
  const result = await response.json().catch(() => ({}));
  if (!response.ok) throw new TransferError(result.error || `Błąd przesyłania (${response.status}).`, response.status);
  return result as { upload: VideoUploadState; status?: string };
}
async function retry<T>(operation: () => Promise<T>, signal: AbortSignal, progress: (value: VideoTransferProgress) => void): Promise<T> {
  for (let attempt = 0;; attempt++) {
    signal.throwIfAborted();
    try { return await operation(); }
    catch (error) {
      if (signal.aborted) throw error;
      if (error instanceof TransferError && ![408, 422, 429, 500, 502, 503, 504].includes(error.status)) throw error;
      if (attempt >= 5) throw new Error("Połączenie przerwane. Zapisane części pozostają na serwerze. Wybierz ten sam plik, aby wznowić.");
      progress({ stage: "retrying", percent: 0 }); await pause(Math.min(30_000, 1000 * 2 ** attempt), signal);
    }
  }
}
export async function uploadSermonVideo(id: string, original: File, token: () => string, signal: AbortSignal, progress: (value: VideoTransferProgress) => void) {
  const source = await videoFilePlan(original, signal, percent => progress({ stage: "checking", percent }));
  const file = await compressSermonVideo(id, source.fingerprint, original, signal, progress);
  const plan = file === original ? source : await videoFilePlan(file, signal, percent => progress({ stage: "checking", percent }));
  const url = `/api/sermons/${id}/video/upload`;
  let { upload } = await retry(() => api(url, token(), signal, "POST", JSON.stringify(plan)), signal, progress);
  if (upload.committed) return;
  const received = new Set(upload.received);
  for (let index = 0; index < plan.hashes.length; index++) {
    signal.throwIfAborted();
    if (received.has(index)) continue;
    const chunk = file.slice(index * VIDEO_CHUNK_BYTES, Math.min(file.size, (index + 1) * VIDEO_CHUNK_BYTES));
    ({ upload } = await retry(() => api(url + "?part=" + index, token(), signal, "PATCH", chunk, plan.fingerprint), signal, progress));
    for (const part of upload.received) received.add(part);
    progress({ stage: "uploading", percent: Math.min(99, Math.floor(received.size / plan.hashes.length * 100)) });
  }
  await retry(() => api(url, token(), signal, "PUT", undefined, plan.fingerprint), signal, progress);
  progress({ stage: "uploading", percent: 100 });
  try {
    const directory = await (await navigator.storage.getDirectory()).getDirectoryHandle("church-video");
    await directory.removeEntry(id + ".mp4").catch(() => {}); await directory.removeEntry(id + ".json").catch(() => {});
  } catch { /* Local storage may be unavailable when the original file was uploaded. */ }
}

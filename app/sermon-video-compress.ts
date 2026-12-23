import type { VideoTransferProgress } from "./sermon-video-upload-model";
export async function compressSermonVideo(id: string, fingerprint: string, original: File, signal: AbortSignal, progress: (value: VideoTransferProgress) => void): Promise<File> {
  if (!navigator.storage?.getDirectory || typeof Worker === "undefined") {
    progress({ stage: "checking", percent: 100, message: "Ta przeglądarka nie obsługuje zmniejszania pliku. Wysyłamy oryginał z możliwością wznowienia." });
    return original;
  }
  progress({ stage: "compressing", percent: 0 });
  const worker = new Worker(new URL("./sermon-video-compress.worker.ts", import.meta.url), { type: "module" });
  try {
    return await new Promise<File>((resolve, reject) => {
      const abort = () => reject(signal.reason ?? new DOMException("Paused", "AbortError"));
      signal.addEventListener("abort", abort, { once: true });
      const finish = (file: File) => { signal.removeEventListener("abort", abort); resolve(file); };
      worker.onerror = () => finish(original);
      worker.onmessage = (event: MessageEvent<{ type: string; percent: number; file: File; message: string }>) => {
        if (event.data.type === "progress") progress({ stage: "compressing", percent: event.data.percent });
        if (event.data.type === "fallback") { progress({ stage: "checking", percent: 100, message: event.data.message }); finish(original); }
        if (event.data.type === "done") {
          const file = new File([event.data.file], original.name, { type: "video/mp4", lastModified: original.lastModified });
          progress({ stage: "checking", percent: 100, message: `Plik zmniejszony: ${(original.size / 1024 / 1024).toFixed(0)} → ${(file.size / 1024 / 1024).toFixed(0)} MB.` });
          finish(file);
        }
      };
      if (signal.aborted) abort(); else worker.postMessage({ id, fingerprint, file: original });
    });
  } finally { worker.terminate(); }
}

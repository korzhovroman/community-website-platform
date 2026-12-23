export const VIDEO_CHUNK_BYTES = 4 * 1024 * 1024;
export const VIDEO_UPLOAD_TTL_MS = 72 * 3600_000;
export type VideoUploadPlan = { size: number; hashes: string[]; fingerprint: string; name: string };
export type VideoUploadState = { fingerprint: string; size: number; received: number[]; committed: boolean; expiresAt: number };
export type VideoTransferProgress = { stage: "checking" | "compressing" | "uploading" | "retrying"; percent: number; message?: string };
export async function videoFilePlan(file: File, signal: AbortSignal, progress: (percent: number) => void): Promise<VideoUploadPlan> {
  const hashes: string[] = [];
  for (let offset = 0; offset < file.size; offset += VIDEO_CHUNK_BYTES) {
    signal.throwIfAborted();
    const bytes = await file.slice(offset, offset + VIDEO_CHUNK_BYTES).arrayBuffer();
    hashes.push(await videoDigest(bytes));
    progress(Math.round(Math.min(file.size, offset + bytes.byteLength) / file.size * 100));
  }
  const fingerprint = await videoDigest(new TextEncoder().encode(JSON.stringify({ size: file.size, hashes })).buffer);
  return { size: file.size, hashes, fingerprint, name: file.name.slice(0, 200) };
}
async function videoDigest(bytes: ArrayBuffer) {
  return Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256", bytes)), byte => byte.toString(16).padStart(2, "0")).join("");
}

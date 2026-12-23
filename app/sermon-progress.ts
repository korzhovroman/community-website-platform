export const SERMON_PROGRESS_KEY = "church.sermon-progress.v1";
export const PROGRESS_MAX_ITEMS = 100;
const MAX_AGE = 90 * 24 * 60 * 60 * 1000;
const MAX_DURATION = 7 * 24 * 60 * 60;
export type SermonProgress = { position: number; duration: number; updatedAt: number };

export function normalizeProgress(value: unknown, now = Date.now()): Record<string, SermonProgress> {
  if (!value || typeof value !== "object" || Array.isArray(value)) return {};
  return Object.fromEntries(Object.entries(value).filter(([id, entry]) => {
    if (!/^[0-9a-f-]{36}$/i.test(id) || !entry || typeof entry !== "object") return false;
    const { position, duration, updatedAt } = entry as SermonProgress;
    return Number.isFinite(position) && Number.isFinite(duration) && Number.isFinite(updatedAt)
      && duration > 0 && duration <= MAX_DURATION && position >= 0 && position <= duration
      && updatedAt >= now - MAX_AGE && updatedAt <= now + 60000;
  }).sort((a, b) => (b[1] as SermonProgress).updatedAt - (a[1] as SermonProgress).updatedAt).slice(0, PROGRESS_MAX_ITEMS));
}

export function resumePosition(position: number, duration: number): number {
  if (!Number.isFinite(position) || position < 0 || !Number.isFinite(duration) || duration <= 0) return 0;
  // Finished recordings restart instead of resuming in the last few seconds.
  return position >= duration - 5 ? 0 : position;
}

export function readProgress(storage: Pick<Storage, "getItem">): Record<string, SermonProgress> {
  try { return normalizeProgress(JSON.parse(storage.getItem(SERMON_PROGRESS_KEY) || "{}")); } catch { return {}; }
}

export function writeProgress(storage: Pick<Storage, "getItem" | "setItem">, id: string, position: number, duration: number) {
  try {
    const progress = readProgress(storage);
    progress[id] = { position, duration, updatedAt: Date.now() };
    storage.setItem(SERMON_PROGRESS_KEY, JSON.stringify(normalizeProgress(progress)));
  } catch { /* Playback must still work with blocked or full browser storage. */ }
}

export function audioTime(seconds: number) {
  return !Number.isFinite(seconds) || seconds < 0 ? "0:00" : `${Math.floor(seconds / 60)}:${Math.floor(seconds % 60).toString().padStart(2, "0")}`;
}

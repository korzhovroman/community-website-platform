const buckets = new Set(["site-media", "news", "homepage", "event-media", "prayer-media", "support", "sermons"]);

/** Storage paths are object keys, never URLs or encoded URL components. */
export function validStoragePath(path: unknown): path is string {
  if (typeof path !== "string") return false;
  const parts = path.split("/");
  return buckets.has(parts[0]) && parts.every(part => part.length > 0 && part !== "." && part !== ".." && !/[^A-Za-z0-9._-]/.test(part));
}

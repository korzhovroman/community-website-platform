import { validStoragePath } from "./storage-path";

export const validNewsId = (id: unknown): id is string => typeof id === "string" && id.length === 36 && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);

export function newsImagePaths(id: string, urls: unknown[]): string[] {
  if (!validNewsId(id)) return [];
  const marker = "/storage/v1/object/public/";
  return [...new Set(urls.flatMap(url => {
    if (typeof url !== "string") return [];
    const proxy = `/api/news/images/${id}/`;
    const offset = url.indexOf(marker);
    const path = url.startsWith(proxy) ? `news/${id}/${url.slice(proxy.length)}` : offset >= 0 ? url.slice(offset + marker.length) : "";
    return validStoragePath(path) && path.startsWith(`news/${id}/`) ? [path] : [];
  }))];
}

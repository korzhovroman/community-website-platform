import type { EventItem } from "./event-model";
export const eventUuid = (value: string) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(value);
export const eventImageFile = (value: string) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(jpg|png|webp|avif)$/.test(value);
export function eventImagePath(id: string, url: string): string | null {
  const prefix = `/api/events/images/${id}/`;
  if (!eventUuid(id) || !url.startsWith(prefix) || !eventImageFile(url.slice(prefix.length))) return null;
  return `${id}/${url.slice(prefix.length)}`;
}
export function eventImagePaths(item: Pick<EventItem, "id" | "imageUrl" | "translations">): string[] {
  const urls = [item.imageUrl, ...Object.values(item.translations).flatMap(copy => [...copy.description.matchAll(/<img\b[^>]*\bsrc=["']([^"']+)["']/gi)].map(match => match[1]))];
  return [...new Set(urls.map(url => eventImagePath(item.id, url ?? "")).filter((value): value is string => Boolean(value)))];
}

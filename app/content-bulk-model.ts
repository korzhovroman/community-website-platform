export type ContentKind = "news" | "events" | "sermons" | "weekly-prayers";
export type ContentAction = "publish" | "draft" | "archive" | "delete" | "update";
export type BulkFailure = { id: string; error: string };
export type BulkResult<T> = { items: T[]; deletedIds: string[]; failures: BulkFailure[]; warnings: BulkFailure[] };
export const bulkLimit = 100;
export const bulkKinds: ContentKind[] = ["news", "events", "sermons", "weekly-prayers"];
export const bulkActions: ContentAction[] = ["publish", "draft", "archive", "delete", "update"];
export const bulkFields: Record<ContentKind, { key: string; label: string; max?: number; options?: string[] }[]> = {
  news: [{ key: "featured", label: "Na stronie głównej", options: ["true", "false"] }, { key: "audience", label: "Odbiorcy", options: ["publiczne", "zalogowani", "członkowie"] }, { key: "category", label: "Kategoria", max: 100 }],
  events: [{ key: "featured", label: "Na stronie głównej", options: ["true", "false"] }, { key: "audience", label: "Odbiorcy", options: ["publiczne", "zalogowani", "członkowie"] }, { key: "locationName", label: "Miejsce", max: 300 }, { key: "address", label: "Adres", max: 500 }],
  sermons: [{ key: "preacher", label: "Kaznodzieja", max: 150 }, { key: "series", label: "Seria", max: 200 }, { key: "topic", label: "Temat", max: 200 }, { key: "language", label: "Język", options: ["PL", "UA", "EN", "DE", "ES"] }],
  "weekly-prayers": [],
};
export function bulkSelection(selected: Set<string>, visibleIds: string[]): Set<string> {
  const next = new Set(selected), all = visibleIds.length > 0 && visibleIds.every(id => selected.has(id));
  for (const id of visibleIds) { if (all) next.delete(id); else next.add(id); }
  return next;
}

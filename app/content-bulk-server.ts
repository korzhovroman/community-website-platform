import type { Locale } from "./news-model";
import { configuredInstallation } from "./locale-server";
import "server-only";
import { supabaseRest, supabaseStorage } from "./supabase-server";
import { mapItem, type StoredItem } from "./news-data";
import { newsImagePaths } from "./news-media";
import { mapEvent, type StoredEvent } from "./event-data";
import { sermonDto, type StoredSermon } from "./sermons-server";
import { weeklyPrayerDto, type StoredWeeklyPrayer } from "./weekly-prayer-server";
import { validateWeeklyPrayer } from "./weekly-prayer-model";
import { eventImagePaths } from "./event-media";
import { invalidatePublicContent } from "./public-cache";
import { bulkFields, type ContentKind, type ContentAction, type BulkResult } from "./content-bulk-model";
import type { NewsItem } from "./news-model";
import type { EventItem } from "./event-model";
import type { Sermon } from "./sermon-model";
import type { WeeklyPrayer } from "./weekly-prayer-model";
export type ContentItem = NewsItem | EventItem | Sermon | WeeklyPrayer;
type Row = Record<string, unknown> & { id: string; updated_at?: string };
const tables: Record<ContentKind, string> = { news: "news_items", events: "event_items", sermons: "sermons", "weekly-prayers": "weekly_prayers" };
const relations: Record<ContentKind, string> = { news: ",news_translations(*)", events: ",event_translations(*)", sermons: "", "weekly-prayers": "" };
const columns: Record<string, string> = { featured: "featured", audience: "audience", category: "category", locationName: "location_name", address: "address", preacher: "preacher", series: "series", topic: "topic", language: "language" };
function dto(kind: ContentKind, row: Row): ContentItem {
  if (kind === "news") return mapItem(row as unknown as StoredItem);
  if (kind === "events") return mapEvent(row as unknown as StoredEvent);
  if (kind === "sermons") return sermonDto(row as unknown as StoredSermon);
  return weeklyPrayerDto(row as unknown as StoredWeeklyPrayer);
}
export function bulkPatch(kind: ContentKind, action: ContentAction, changes: unknown): Record<string, unknown> {
  if (action !== "update") {
    if (changes !== undefined && (!changes || typeof changes !== "object" || Object.keys(changes).length)) throw new Error("Ta operacja nie przyjmuje dodatkowych pól.");
    if (action === "delete") return {};
    const status = action === "publish" ? "Opublikowane" : action === "draft" ? "Szkic" : "Archiwalne";
    return { status, ...(["news", "events"].includes(kind) ? { archived: action === "archive" } : {}), ...(kind === "news" && action !== "archive" ? { publish_at: action === "publish" ? new Date().toISOString() : null, unpublish_at: null } : {}) };
  }
  if (!changes || typeof changes !== "object" || Array.isArray(changes) || !Object.keys(changes).length) throw new Error("Wybierz pole do zmiany.");
  const patch: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(changes)) {
    const field = bulkFields[kind].find(field => field.key === key);
    if (!field) throw new Error("To pole nie może być edytowane masowo.");
    if (key === "featured") { if (typeof value !== "boolean") throw new Error("Wybierz tak lub nie."); patch.featured = value; }
    else {
      if (typeof value !== "string" || (field.max && value.length > field.max) || (field.options && !field.options.includes(value))) throw new Error(`Sprawdź pole: ${field.label}.`);
      if (key === "category" && !value.trim()) throw new Error("Kategoria nie może być pusta.");
      patch[columns[key]] = value.trim();
    }
  }
  return patch;
}
function validatePublication(kind: ContentKind, row: Row, defaultLocale: Locale) {
  if (row.status !== "Opublikowane" && !(kind === "news" && row.status === "Zaplanowane")) return;
  if (kind === "news") {
    const item = mapItem(row as unknown as StoredItem);
    if (!item.translations[defaultLocale].title.trim()) throw new Error("Uzupełnij tytuł w domyślnym języku.");
    if (item.imageUrl && !item.imageRightsConfirmed) throw new Error("Potwierdź prawa do obrazu.");
  } else if (kind === "events") {
    const item = mapEvent(row as unknown as StoredEvent);
    if (!item.translations[defaultLocale].title.trim() || !Number.isFinite(Date.parse(item.startsAt))) throw new Error("Uzupełnij tytuł i termin wydarzenia.");
    if (item.registrationEnabled && !item.registrationUrl) throw new Error("Dodaj link zapisów w OpenCalendar.");
    if (eventImagePaths(item).length && !item.imageRightsConfirmed) throw new Error("Potwierdź prawa do obrazów.");
  } else if (kind === "sermons") {
    const item = sermonDto(row as unknown as StoredSermon);
    if (!item.title.trim() || !item.preacher.trim() || !item.date || (!row.audio_path && !item.externalAudioUrl && !item.videoUrl)) throw new Error("Podaj tytuł, kaznodzieję, datę i nagranie.");
    if (item.externalAudioUrl) { const url = new URL(item.externalAudioUrl); if (url.protocol !== "https:" || url.username || url.password || !/\.mp3$/i.test(url.pathname)) throw new Error("Podaj bezpośredni link HTTPS do MP3."); }
  } else validateWeeklyPrayer(weeklyPrayerDto(row as unknown as StoredWeeklyPrayer), defaultLocale);
}
async function cleanup(kind: ContentKind, row: Row) {
  let bucket = "", paths: string[] = [];
  if (kind === "sermons" && typeof row.audio_path === "string" && row.audio_path.startsWith(row.id + "/")) { bucket = "sermons"; paths = [row.audio_path]; }
  if (kind === "events") { bucket = "event-media"; paths = eventImagePaths(mapEvent(row as unknown as StoredEvent)); }
  if (kind === "news") {
    bucket = "news";
    const item = mapItem(row as unknown as StoredItem);
    const urls = [item.imageUrl, ...Object.values(item.translations).flatMap(copy => [...copy.body.matchAll(/<img[^>]*src=["']([^"']+)["']/gi)].map(match => match[1]))];
    paths = newsImagePaths(row.id, urls).map(path => path.slice("news/".length));
  }
  if (paths.length && !(await supabaseStorage(bucket, { method: "DELETE", headers: { "content-type": "application/json" }, body: JSON.stringify({ prefixes: paths }) })).ok) throw new Error("Wpis usunięty; nie udało się usunąć jego plików. Wymagane porządkowanie Storage.");
}
export async function mutateContent(kind: ContentKind, ids: string[], action: ContentAction, patch: Record<string, unknown>, actor: string): Promise<BulkResult<ContentItem>> {
  const { defaultLocale } = await configuredInstallation();
  const result: BulkResult<ContentItem> = { items: [], deletedIds: [], failures: [], warnings: [] };
  for (const id of ids) {
    try {
      const current = await supabaseRest(`${tables[kind]}?id=eq.${id}&select=*${relations[kind]}&limit=1`);
      if (!current.ok) throw new Error("Nie udało się odczytać wpisu.");
      const row = (await current.json() as Row[])[0];
      if (!row) throw new Error("Wpis nie istnieje. Odśwież listę.");
      const next = { ...row, ...patch, updated_by: actor, updated_at: new Date().toISOString() };
      if (action !== "delete") {
        validatePublication(kind, next, defaultLocale);
        if (kind === "events" && action === "publish") {
          for (const path of eventImagePaths(mapEvent(next as unknown as StoredEvent))) if (!(await supabaseStorage(`event-media/${path}`, { method: "HEAD" })).ok) throw new Error("Obraz jest niedostępny. Prześlij go ponownie.");
        }
      }
      // Touch only the selected metadata; a concurrent edit is a reported conflict.
      const guard = row.updated_at ? `&updated_at=eq.${encodeURIComponent(row.updated_at)}` : "";
      const videoReady = kind === "sermons" && Boolean(sermonDto(next as unknown as StoredSermon).videoUrl);
      const response = await supabaseRest(`${tables[kind]}?id=eq.${id}${guard}&select=*`, { method: action === "delete" ? "DELETE" : "PATCH", headers: { "content-type": "application/json", prefer: "return=representation" }, ...(action === "delete" ? {} : { body: JSON.stringify({ ...patch, ...(videoReady ? { has_ready_video: true } : {}), updated_by: actor, updated_at: next.updated_at }) }) });
      if (!response.ok) {
        const detail = await response.json().catch(() => ({})) as { code?: string };
        throw new Error(detail.code === "23P01" ? "Okres publikacji pokrywa się z inną modlitwą. Zmień daty lub zarchiwizuj poprzednią." : "Nie udało się wykonać operacji.");
      }
      const updated = (await response.json() as Row[])[0];
      if (!updated) throw new Error("Wpis został zmieniony w innym oknie. Odśwież listę przed ponowieniem.");
      try { invalidatePublicContent(kind); } catch { result.warnings.push({ id, error: "Zmiana zapisana; odświeżenie publicznego cache wymaga ponowienia." }); }
      if (action === "delete") {
        result.deletedIds.push(id);
        try { await cleanup(kind, row); } catch (error) { result.warnings.push({ id, error: error instanceof Error ? error.message : "Wpis usunięty, ale pliki wymagają porządkowania." }); }
      } else {
        const item = dto(kind, { ...row, ...updated }); result.items.push(item);
        if (kind === "news") {
          try {
            const version = await supabaseRest("news_versions", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ news_id: id, changed_by: actor, snapshot: item }) });
            if (!version.ok) throw new Error();
          } catch { result.warnings.push({ id, error: "Zmiana zapisana; nie udało się zachować wpisu historii wersji." }); }
        }
      }
    } catch (error) { result.failures.push({ id, error: error instanceof Error ? error.message : "Przerwano połączenie. Odśwież listę, aby sprawdzić wynik." }); }
  }
  return result;
}

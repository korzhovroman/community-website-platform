import { configuredInstallation } from "./locale-server";
import "server-only";
import { supabaseRest, supabaseStorage } from "./supabase-server";
import { sanitizeNewsBody } from "./rich-text";
import { assertSupportPublishable, defaultSupportGeneral, defaultSupportSelection, supportImageUrls, supportVisible, validateSupportDocument, type SupportDocument, type SupportEntry, type SupportItem, type SupportSelection } from "./support-model";

export type SupportRow = { id: string; draft: SupportDocument; published: SupportDocument | null; revision: number; published_at: string | null };
export function supportEntry(row: SupportRow): SupportEntry {
  return { id: row.id, draft: validateSupportDocument(row.draft), published: row.published ? validateSupportDocument(row.published) : null, revision: row.revision, publishedAt: row.published_at };
}
export async function getSupportEntries(): Promise<SupportEntry[]> {
  const response = await supabaseRest("support_documents?select=id,draft,published,revision,published_at&order=updated_at.desc");
  if (!response.ok) throw new Error("Nie udało się wczytać wsparcia. Sprawdź migrację bazy.");
  const entries = (await response.json() as SupportRow[]).map(supportEntry);
  for (const draft of [defaultSupportGeneral(), defaultSupportSelection()]) if (!entries.some(entry => entry.id === draft.id)) entries.push({ id: draft.id, draft, published: null, revision: 0, publishedAt: null });
  return entries;
}
export async function getSupportEntry(id: string, signal: AbortSignal = AbortSignal.timeout(8000)): Promise<SupportEntry | null> {
  const response = await supabaseRest(`support_documents?id=eq.${encodeURIComponent(id)}&select=id,draft,published,revision,published_at`, { signal });
  if (!response.ok) throw new Error("Nie udało się wczytać projektu.");
  const [row] = await response.json() as SupportRow[];
  return row ? supportEntry(row) : null;
}
export async function sanitizeSupportDocument(document: SupportDocument): Promise<SupportDocument> {
  if (document.id === "homepage") return document;
  const item = document as SupportItem;
  for (const copy of Object.values(item.translations)) copy.body = sanitizeNewsBody(copy.body);
  return item;
}
export async function assertSupportImages(item: SupportItem, publishing: boolean) {
  for (const url of supportImageUrls(item)) {
    if (["/images/community.jpg", "/images/church-interior.jpg"].includes(url)) continue;
    const file = /^\/api\/support\/images\/([a-z0-9-]+\.(?:jpg|png|webp|avif))$/.exec(url)?.[1];
    if (!file) throw new Error("Wszystkie zdjęcia muszą pochodzić z tego edytora.");
    const response = await supabaseRest(`support_assets?file=eq.${encodeURIComponent(file)}&document_id=eq.${encodeURIComponent(item.id)}&select=file`);
    if (!response.ok || !(await response.json() as unknown[]).length) throw new Error("Zdjęcie nie jest przypisane do tego projektu. Prześlij je ponownie.");
    if (publishing && !(await supabaseStorage(`support/${file}`, { method: "HEAD" })).ok) throw new Error("Przesłane zdjęcie jest niedostępne.");
  }
  if (publishing) assertSupportPublishable(item, (await configuredInstallation()).defaultLocale);
}
export async function getPublicSupport(): Promise<{ general: SupportItem | null; projects: SupportItem[]; homepage: SupportItem | null }> {
  // Never select drafts or audit fields for public output; no cache on finance data.
  const response = await supabaseRest("support_documents?select=id,published&published=not.is.null", { signal: AbortSignal.timeout(8000) });
  if (!response.ok) throw new Error("Wsparcie jest chwilowo niedostępne.");
  const rows = await response.json() as { id: string; published: SupportDocument }[];
  const { defaultLocale } = await configuredInstallation();
  const items = rows.filter(row => row.id !== "homepage").map(row => validateSupportDocument(row.published) as SupportItem).map(item => ({ ...item, defaultLocale })).filter(item => supportVisible(item));
  const general = items.find(item => item.id === "general") ?? null;
  const projects = items.filter(item => item.id !== "general").sort((a, b) => Number(b.pinned) - Number(a.pinned) || Date.parse(b.publishAt || "1970-01-01") - Date.parse(a.publishAt || "1970-01-01") || a.id.localeCompare(b.id));
  const selection = rows.find(row => row.id === "homepage")?.published as SupportSelection | undefined;
  const selected = selection?.enabled ? items.find(item => item.id === selection.sourceId && item.projectStatus === "active") ?? null : null;
  return { general, projects, homepage: selected };
}

// Selection is configuration, not project content. Never load projects when off.
export async function getHomepageSupport(): Promise<SupportItem | null> {
  const response = await supabaseRest("support_documents?id=eq.homepage&select=id,published&published=not.is.null", { signal: AbortSignal.timeout(8000) });
  if (!response.ok) throw new Error("Wsparcie jest chwilowo niedostępne.");
  const [row] = await response.json() as { id: string; published: SupportDocument }[];
  if (!row) return null;
  const selection = validateSupportDocument(row.published);
  if (selection.id !== "homepage" || !(selection as SupportSelection).enabled) return null;
  const sourceId = (selection as SupportSelection).sourceId;
  const content = await supabaseRest(`support_documents?id=eq.${encodeURIComponent(sourceId)}&select=id,published&published=not.is.null`, { signal: AbortSignal.timeout(8000) });
  if (!content.ok) throw new Error("Wsparcie jest chwilowo niedostępne.");
  const [item] = await content.json() as { id: string; published: SupportDocument }[];
  if (!item || item.id !== sourceId) return null;
  const published = validateSupportDocument(item.published) as SupportItem;
  return supportVisible(published) && published.projectStatus === "active" ? published : null;
}

import "server-only";
import sanitizeHtml from "sanitize-html";
import {supabaseRest} from "../supabase-server";
import {configuredInstallation} from "../locale-server";
import {sanitizeNewsBody} from "../rich-text";
import {emptyPrivacy, parsePrivacy, type PrivacyDocument, type PrivacyEntry} from "./model";

export function safePrivacy(value: unknown): PrivacyDocument {
  const document = parsePrivacy(value);
  for (const copy of Object.values(document.translations)) {
    copy.body = sanitizeHtml(sanitizeNewsBody(copy.body), {
      allowedTags: ["p", "h2", "h3", "h4", "strong", "em", "ul", "ol", "li", "blockquote", "a", "br", "hr"],
      allowedAttributes: {a: ["href", "target", "rel"]},
      allowedSchemes: ["https", "http", "mailto"],
      allowProtocolRelative: false,
    });
  }
  return parsePrivacy(document);
}
const db = (resource: string, init: RequestInit = {}) => supabaseRest(resource, {...init, cache: "no-store", signal: AbortSignal.timeout(6000), redirect: "error"});
function entry(row: {draft: unknown; published: unknown; revision: number; published_at: string | null}): PrivacyEntry {
  if (!Number.isSafeInteger(row.revision) || row.revision < 1) throw Error("Nieprawidłowa wersja polityki.");
  return {draft: safePrivacy(row.draft), published: row.published === null ? null : safePrivacy(row.published), revision: row.revision, publishedAt: row.published_at};
}
export async function getPrivacyEntry(): Promise<PrivacyEntry> {
  const response = await db("church_site_privacy?select=draft,published,revision,published_at&id=eq.site&limit=1");
  if (!response.ok) throw Error("Nie można odczytać polityki prywatności.");
  const [row] = await response.json();
  return row ? entry(row) : {draft: emptyPrivacy((await configuredInstallation()).defaultLocale), published: null, revision: 0, publishedAt: null};
}
export async function getPublishedPrivacy(): Promise<PrivacyDocument | null> {
  const response = await db("church_site_privacy?select=published&id=eq.site&limit=1");
  if (!response.ok) throw Error("Nie można odczytać polityki prywatności.");
  const [row] = await response.json();
  return row?.published ? safePrivacy(row.published) : null;
}
export async function savePrivacy(document: PrivacyDocument, revision: number, publish: boolean, actor: string): Promise<PrivacyEntry | null> {
  const response = await db("rpc/save_church_site_privacy", {method: "POST", headers: {"content-type": "application/json"}, body: JSON.stringify({p_document: document, p_revision: revision, p_publish: publish, p_actor: actor})});
  if (!response.ok) throw Error("Nie można potwierdzić zapisu polityki.");
  const row = await response.json();
  return row ? entry(row) : null;
}

import "server-only";
import {supabaseRest} from "../supabase-server";
import {configuredInstallation} from "../locale-server";
import {resolvePrivacy} from "../privacy/model";
import {safePrivacy} from "../privacy/server";
import {isPolicyVersion, parseConsentSettings, resolveConsentText, type ConsentEntry, type ConsentSettings, type ConsentView} from "./model";
import type {InstallationLocale as Locale} from "../installation-model";
const db = async (path: string, init: RequestInit = {}) => {
  const response = await supabaseRest(path, {...init, cache: "no-store", signal: AbortSignal.timeout(6000)});
  if (!response.ok) throw Error("Ustawienia zgody są chwilowo niedostępne.");
  return response.json();
};
export async function getConsentEntry(): Promise<ConsentEntry> {
  const [row] = await db("church_rsvp_consent?select=settings,revision&id=eq.site&limit=1");
  if (!row || !Number.isSafeInteger(row.revision) || row.revision < 0) throw Error("Ustawienia zgody są chwilowo niedostępne.");
  const settings = parseConsentSettings(row.settings);
  if (row.revision === 0) settings.sourceLocale = (await configuredInstallation()).defaultLocale;
  return {settings, revision: row.revision};
}
export async function publishedConsentPolicy() {
  const [row] = await db("church_site_privacy?select=published,published_version&id=eq.site&limit=1");
  return row?.published && isPolicyVersion(row.published_version) ? {document: safePrivacy(row.published), version: row.published_version as string} : null;
}
export async function getConsentView(locale: Locale): Promise<ConsentView> {
  const entry = await getConsentEntry();
  if (!entry.settings.enabled) return {required: false};
  const settings = await configuredInstallation(), policy = await publishedConsentPolicy();
  const copy = resolveConsentText(entry.settings, locale, settings.defaultLocale);
  const resolved = policy && resolvePrivacy(policy.document, locale, settings.defaultLocale);
  if (!copy || !resolved || !policy) throw Error("Najpierw opublikuj politykę i uzupełnij tekst zgody.");
  return {required: true, revision: entry.revision, policyVersion: policy.version, locale, text: copy.text, textLocale: copy.locale, policyLocale: resolved.locale, policyTitle: resolved.copy.title};
}
export async function saveConsentSettings(settings: ConsentSettings, revision: number, actor: string): Promise<ConsentEntry | null> {
  const row = await db("rpc/save_church_rsvp_consent", {method: "POST", headers: {"content-type": "application/json"}, body: JSON.stringify({p_settings: settings, p_revision: revision, p_actor: actor})});
  return row ? {settings: parseConsentSettings(row.settings), revision: row.revision} : null;
}
export async function getConsentPolicyArchive(version: string) {
  const [row] = await db("church_privacy_versions?select=id,document,published_at&id=eq." + version + "&limit=1");
  return row ? {id: row.id, document: safePrivacy(row.document), publishedAt: row.published_at} : null;
}

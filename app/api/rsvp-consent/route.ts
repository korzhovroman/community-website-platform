import {verifyAdministrator} from "../../supabase-server";
import {sameOriginPrayerRequest} from "../../prayer-request";
import {homepageReadBody, HomepageSizeError} from "../../homepage-server";
import {isInstallationLocale} from "../../installation-model";
import {configuredInstallation} from "../../locale-server";
import {isPolicyVersion, parseConsentSettings} from "../../rsvp-consent/model";
import {getConsentEntry, getConsentPolicyArchive, getConsentView, publishedConsentPolicy, saveConsentSettings} from "../../rsvp-consent/server";
export const dynamic = "force-dynamic";
const reply = (value: unknown, status = 200) => Response.json(value, {status, headers: {"cache-control": "private, no-store"}});
export async function GET(req: Request) {
  const query = new URL(req.url).searchParams;
  if (query.has("scope") || query.has("policyVersion")) {
    if (!await verifyAdministrator(req).catch(() => null)) return reply({error: "Dostęp tylko dla administratora."}, 403);
    try {
      if (query.has("policyVersion")) {
        const version = query.get("policyVersion"); if (!isPolicyVersion(version)) return reply({error: "Nieprawidłowa wersja polityki."}, 400);
        const policy = await getConsentPolicyArchive(version); return policy ? reply({policy}) : reply({error: "Nie znaleziono wersji polityki."}, 404);
      }
      if (query.get("scope") !== "editor") return reply({error: "Nieprawidłowy format."}, 400);
      return reply({consent: await getConsentEntry()});
    } catch { return reply({error: "Ustawienia zgody są chwilowo niedostępne."}, 503); }
  }
  const locale = query.get("lang");
  if (!isInstallationLocale(locale)) return reply({error: "Nieprawidłowy język."}, 400);
  try { return reply({consent: await getConsentView(locale)}); }
  catch { return reply({error: "Ustawienia zgody są chwilowo niedostępne."}, 503); }
}
export async function PUT(req: Request) {
  if (!sameOriginPrayerRequest(req)) return reply({error: "Niedozwolone źródło formularza."}, 403);
  const admin = await verifyAdministrator(req).catch(() => null);
  if (!admin) return reply({error: "Dostęp tylko dla administratora."}, 403);
  if (!/^application\/json(?:\s*;|$)/i.test(req.headers.get("content-type") ?? "")) return reply({error: "Nieprawidłowy format."}, 415);
  let settings, revision;
  try {
    const x = JSON.parse(new TextDecoder("utf-8", {fatal: true}).decode(await homepageReadBody(req, 32768)));
    if (!x || typeof x !== "object" || Array.isArray(x) || Object.keys(x).sort().join() !== "revision,settings" || !Number.isSafeInteger(x.revision) || x.revision < 0) throw Error("Nieprawidłowa operacja lub wersja.");
    settings = parseConsentSettings(x.settings); revision = x.revision;
    if (settings.enabled && (!settings.texts[(await configuredInstallation()).defaultLocale] || !await publishedConsentPolicy())) return reply({error: "Najpierw opublikuj politykę i uzupełnij tekst zgody."}, 400);
  } catch (error) { return reply({error: error instanceof HomepageSizeError ? "Formularz jest za duży." : error instanceof Error ? error.message : "Nieprawidłowe ustawienia zgody."}, error instanceof HomepageSizeError ? 413 : 400); }
  try { const saved = await saveConsentSettings(settings, revision, admin.id); return saved ? reply({consent: saved}) : reply({error: "Zgodę zmieniono w innym oknie. Wczytaj aktualną wersję."}, 409); }
  catch { return reply({error: "Nie można potwierdzić zapisu zgody."}, 503); }
}

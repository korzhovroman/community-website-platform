import {verifyAdministrator} from "../../supabase-server";
import {sameOriginPrayerRequest} from "../../prayer-request";
import {homepageReadBody, HomepageSizeError} from "../../homepage-server";
import {installationState} from "../../installation-server";
import {validatePrivacyPublication} from "../../privacy/model";
import {getPrivacyEntry, safePrivacy, savePrivacy} from "../../privacy/server";
export const dynamic = "force-dynamic";
const reply = (body: unknown, status = 200) => Response.json(body, {status, headers: {"cache-control": "private, no-store"}});
export async function GET(req: Request) {
  if (!await verifyAdministrator(req).catch(() => null)) return reply({error: "Dostęp tylko dla administratora."}, 403);
  try { return reply({policy: await getPrivacyEntry()}); }
  catch { return reply({error: "Nie można odczytać polityki prywatności."}, 503); }
}
export async function PUT(req: Request) {
  if (!sameOriginPrayerRequest(req)) return reply({error: "Niedozwolone źródło formularza."}, 403);
  const admin = await verifyAdministrator(req).catch(() => null);
  if (!admin) return reply({error: "Dostęp tylko dla administratora."}, 403);
  if (!/^application\/json(?:\s*;|$)/i.test(req.headers.get("content-type") ?? "")) return reply({error: "Nieprawidłowy format."}, 415);
  let policy, revision, publish;
  try {
    const x = JSON.parse(new TextDecoder("utf-8", {fatal: true}).decode(await homepageReadBody(req, 512 * 1024)));
    if (!x || typeof x !== "object" || Array.isArray(x) || Object.keys(x).sort().join() !== "action,policy,revision" || !Number.isSafeInteger(x.revision) || x.revision < 0 || !["draft", "publish"].includes(x.action)) throw Error("Nieprawidłowa operacja lub wersja.");
    policy = safePrivacy(x.policy); revision = x.revision; publish = x.action === "publish";
  } catch (error) { return reply({error: error instanceof HomepageSizeError ? "Dokument polityki jest za duży." : error instanceof Error ? error.message : "Nieprawidłowa polityka prywatności."}, error instanceof HomepageSizeError ? 413 : 400); }
  try {
    const installation = await installationState();
    if (!installation.installed || !installation.settings) throw Error();
    if (publish) {
      try { validatePrivacyPublication(policy, installation.settings.defaultLocale); }
      catch (error) { return reply({error: error instanceof Error ? error.message : "Nieprawidłowa polityka prywatności."}, 400); }
    }
    const saved = await savePrivacy(policy, revision, publish, admin.id);
    return saved ? reply({policy: saved}) : reply({error: "Politykę zmieniono w innym oknie. Wczytaj aktualną wersję."}, 409);
  } catch { return reply({error: "Nie można potwierdzić zapisu polityki."}, 503); }
}

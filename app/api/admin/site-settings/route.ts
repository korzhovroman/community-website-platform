import { verifyAdministrator, supabaseRest } from "../../../supabase-server";
import { homepageReadBody, HomepageSizeError } from "../../../homepage-server";
import { sameOriginPrayerRequest } from "../../../prayer-request";
import { parseSiteSettings } from "../../../site-settings-model";
import { invalidatePublicContent } from "../../../public-cache";
export const dynamic = "force-dynamic";
const reply = (body: unknown, status = 200) => Response.json(body, { status, headers: { "cache-control": "private, no-store" } });
async function administrator(request: Request) {
  if (!/^Bearer\s+\S+$/i.test(request.headers.get("authorization") || "")) return null;
  return verifyAdministrator(request).catch(() => null);
}
export async function GET(request: Request) {
  if (!await administrator(request)) return reply({ error: "Brak uprawnień administratora." }, 403);
  try {
    const response = await supabaseRest("site_settings?id=eq.google&select=settings,revision", { signal: AbortSignal.timeout(8000) });
    if (!response.ok) throw new Error();
    const rows = await response.json();
    if (!rows.length) throw new Error();
    return reply({ item: { settings: parseSiteSettings(rows[0].settings), revision: rows[0].revision } });
  } catch { return reply({ error: "Ustawienia niedostępne. Sprawdź połączenie i migrację site_settings." }, 503); }
}
export async function PUT(request: Request) {
  if (!await administrator(request) || !sameOriginPrayerRequest(request)) return reply({ error: "Brak uprawnień lub niedozwolone źródło formularza." }, 403);
  let settings, revision;
  try {
    if (!request.headers.get("content-type")?.startsWith("application/json")) return reply({ error: "Wymagany formularz JSON." }, 415);
    const body = JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(await homepageReadBody(request, 4096)));
    if (Object.keys(body).some(key => !["settings", "revision"].includes(key))) throw new Error("Nieznane pole formularza.");
    settings = parseSiteSettings(body.settings); revision = body.revision;
    if (!Number.isSafeInteger(revision) || revision < 0 || revision >= Number.MAX_SAFE_INTEGER) throw new Error("Nieprawidłowa wersja ustawień.");
  } catch (error) { return reply({ error: error instanceof HomepageSizeError ? "Formularz przekracza 4 KB." : error instanceof Error ? error.message : "Nieprawidłowy formularz." }, error instanceof HomepageSizeError ? 413 : 400); }
  try {
    const response = await supabaseRest(`site_settings?id=eq.google&revision=eq.${revision}&select=settings,revision`, { method: "PATCH", signal: AbortSignal.timeout(8000), headers: { "content-type": "application/json", prefer: "return=representation" }, body: JSON.stringify({ settings, revision: revision + 1, updated_at: new Date().toISOString() }) });
    if (!response.ok) throw new Error();
    const rows = await response.json();
    if (!rows.length) return reply({ error: "Ustawienia zmieniły się w innym oknie. Wczytaj ponownie przed zapisem." }, 409);
    invalidatePublicContent("site-settings");
    return reply({ item: rows[0] });
  } catch { return reply({ error: "Nie potwierdzono zapisu. Wczytaj ustawienia ponownie przed kolejną próbą." }, 503); }
}

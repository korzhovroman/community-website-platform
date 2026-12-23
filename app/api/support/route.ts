import { supabaseRest, verifyNewsAuthor } from "../../supabase-server";
import { homepageJsonLimit, homepageReadBody, homepageWriteAllowed, HomepageSizeError } from "../../homepage-server";
import { assertSupportImages, getPublicSupport, getSupportEntries, getSupportEntry, sanitizeSupportDocument, supportEntry, type SupportRow } from "../../support-server";
import { emptySupportPayment, validateSupportDocument, type SupportItem } from "../../support-model";
export const dynamic = "force-dynamic";
const reply = (body: unknown, status = 200) => Response.json(body, { status, headers: { "cache-control": "private, no-store" } });
export async function GET(request: Request) {
  try {
    if (new URL(request.url).searchParams.get("scope") === "editor") {
      if (!await verifyNewsAuthor(request)) return reply({ error: "Brak uprawnień redakcyjnych." }, 403);
      return reply({ items: await getSupportEntries() });
    }
    return reply(await getPublicSupport());
  } catch { return reply({ error: "Nie udało się wczytać wsparcia. Spróbuj ponownie." }, 503); }
}
export async function PUT(request: Request) {
  const user = await verifyNewsAuthor(request).catch(() => null);
  if (!user) return reply({ error: "Brak uprawnień redakcyjnych." }, 403);
  if (!homepageWriteAllowed(request)) return reply({ error: "Niedozwolone źródło formularza." }, 403);
  let document, revision, action;
  try {
    const body = JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(await homepageReadBody(request, homepageJsonLimit)));
    document = validateSupportDocument(body.document); revision = body.revision; action = body.action;
    if (!Number.isSafeInteger(revision) || revision < 0 || !["draft", "publish", "archive", "delete"].includes(action)) throw new Error("Nieprawidłowa operacja lub wersja.");
    if (user.role !== "administrator" && (document.id === "general" || document.id === "homepage" || action !== "draft")) return reply({ error: "Ta operacja wymaga Administratora." }, 403);
    if (["archive", "delete"].includes(action) && ["general", "homepage"].includes(document.id)) throw new Error("Nie można usunąć ani archiwizować stałego bloku.");
    if (user.role === "author") {
      const current = await getSupportEntry(document.id);
      const item = document as SupportItem, before = current?.draft as SupportItem | undefined;
      if (JSON.stringify(item.payment) !== JSON.stringify(before?.payment ?? emptySupportPayment()) || item.projectStatus !== (before?.projectStatus ?? "active") || item.publishAt !== (before?.publishAt ?? "") || item.pinned !== (before?.pinned ?? false)) return reply({ error: "Rekwizyty i ustawienia publikacji zmienia wyłącznie Administrator." }, 403);
    }
    if (action === "publish" && document.id !== "homepage") {
      const item = document as SupportItem;
      if (!item.publishAt) item.publishAt = new Date().toISOString();
    }
    document = await sanitizeSupportDocument(document);
    if (document.id !== "homepage" && ["draft", "publish"].includes(action)) await assertSupportImages(document as SupportItem, action === "publish");
  } catch (error) {
    if (error instanceof HomepageSizeError) return reply({ error: "Formularz przekracza 128 KB." }, 413);
    return reply({ error: error instanceof Error ? error.message : "Sprawdź formularz." }, 400);
  }
  try {
    const response = await supabaseRest("rpc/save_support_document", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ p_document: document, p_revision: revision, p_action: action, p_actor: user.id, p_author_only: user.role === "author" }) });
    if (!response.ok) {
      const error = await response.json().catch(() => ({})) as { code?: string };
      if (error.code === "23505") return reply({ error: "Ten adres strony jest już zajęty. Zmień slug." }, 409);
      if (error.code === "P0001") return reply({ error: "Nie można wykonać operacji. Sprawdź uprawnienia i czy wybrany blok głównej jest już opublikowany i aktywny." }, 409);
      return reply({ error: "Nie udało się zapisać wsparcia." }, 503);
    }
    const row = await response.json() as SupportRow | null;
    if (!row) return reply({ error: "Wersja została zmieniona w innym oknie. Pobierz aktualną wersję." }, 409);
    return action === "delete" ? reply({ deleted: true }) : reply({ item: supportEntry(row) });
  } catch { return reply({ error: "Zapis nie został potwierdzony. Pobierz aktualną wersję przed ponowieniem." }, 503); }
}

import { configuredInstallation } from "../../locale-server";
import { sanitizeNewsBody } from "../../rich-text";
import { invalidatePublicContent } from "../../public-cache";
import { verifyAdministrator, supabaseRest } from "../../supabase-server";
import { validateHomeBlock } from "../../homepage-model";
import { assertHomepageImagesExist, getHomepageBlocks, getHomepageEntries, homepageEntry, homepageJsonLimit, homepageReadBody, HomepageSizeError, homepageWriteAllowed } from "../../homepage-server";
export const dynamic = "force-dynamic";
const reply = (body: unknown, status = 200) => Response.json(body, { status, headers: { "cache-control": "private, no-store" } });
export async function GET(request: Request) {
  try {
    if (new URL(request.url).searchParams.get("scope") === "editor") {
      if (!await verifyAdministrator(request)) return reply({ error: "Brak uprawnień administratora." }, 403);
      return reply({ items: await getHomepageEntries() });
    }
    return reply({ blocks: await getHomepageBlocks() });
  } catch { return reply({ error: "Strona główna jest chwilowo niedostępna." }, 503); }
}
export async function PUT(request: Request) {
  const administrator = await verifyAdministrator(request).catch(() => null);
  if (!administrator) return reply({ error: "Brak uprawnień administratora." }, 403);
  if (!homepageWriteAllowed(request)) return reply({ error: "Niedozwolone źródło formularza. Odśwież panel i spróbuj ponownie." }, 403);
  const { defaultLocale } = await configuredInstallation();
  let block, revision, action;
  try {
    const body = JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(await homepageReadBody(request, homepageJsonLimit)));
    block = validateHomeBlock(body.block, defaultLocale);
    if (block.id === "about") {
      for (const copy of Object.values(block.translations)) copy.body = sanitizeNewsBody(copy.body);
      block = validateHomeBlock(block, defaultLocale);
    }
    revision = body.revision; action = body.action;
    if (!Number.isSafeInteger(revision) || revision < 0 || !["draft", "publish"].includes(action)) throw new Error("Nieprawidłowa wersja lub operacja zapisu.");
  } catch (error) {
    if (error instanceof HomepageSizeError) return reply({ error: "Formularz przekracza limit 128 KB." }, 413);
    return reply({ error: error instanceof SyntaxError ? "Nieprawidłowy formularz." : error instanceof Error ? error.message : "Sprawdź formularz." }, 400);
  }
  try {
    await assertHomepageImagesExist(block);
    const response = await supabaseRest("rpc/save_homepage_block", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ p_block: block, p_revision: revision, p_publish: action === "publish", p_actor: administrator.id }) });
    if (!response.ok) return reply({ error: "Nie udało się zapisać bloku strony głównej." }, 503);
    const row = await response.json();
    if (!row) return reply({ error: "Ten blok został zmieniony w innym oknie. Wczytaj najnowszą wersję przed ponownym zapisem." }, 409);
    if (action === "publish") invalidatePublicContent("homepage");
    return reply({ item: homepageEntry(row) });
  } catch { return reply({ error: "Nie udało się zapisać bloku. Sprawdź dostępność przesłanych zdjęć i spróbuj ponownie." }, 503); }
}

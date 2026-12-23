import { supabaseRest, supabaseStorage, verifyNewsAuthor } from "../../../supabase-server";
import { supportId } from "../../../support-model";
import { getSupportEntry } from "../../../support-server";
import { homepageImageLimit, homepageWriteAllowed } from "../../../homepage-server";
import { normalizedImageFile, withImageUpload } from "../../../site-image-upload";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const reply = (body: unknown, status = 200) => Response.json(body, { status, headers: { "cache-control": "private, no-store" } });
export async function POST(request: Request) {
  const user = await verifyNewsAuthor(request).catch(() => null);
  if (!user) return reply({ error: "Brak uprawnień redakcyjnych." }, 403);
  if (!homepageWriteAllowed(request)) return reply({ error: "Niedozwolone źródło formularza." }, 403);
  return withImageUpload(request, async (form, signal) => {
    const id = form.get("id"), file = form.get("file");
    if (!supportId(id) || id === "homepage" || (id === "general" && user.role !== "administrator")) return reply({ error: "Brak dostępu do tego bloku." }, 403);
    if (!await getSupportEntry(id, signal)) return reply({ error: "Najpierw zapisz szkic projektu." }, 409);
    if (!(file instanceof File) || !file.size || file.size > homepageImageLimit) return reply({ error: "Wybierz niepusty obraz do 8 MiB." }, 413);
    if (form.get("rights") !== "true") return reply({ error: "Potwierdź prawa do zdjęcia." }, 400);
    const normalized = await normalizedImageFile(file);
    signal.throwIfAborted();
    const name = `${crypto.randomUUID()}.webp`;
    const response = await supabaseStorage(`support/${name}`, { method: "POST", signal, headers: { "content-type": "image/webp", "x-upsert": "false" }, body: new Uint8Array(normalized) });
    await response.body?.cancel().catch(() => {});
    if (!response.ok) return reply({ error: "Nie udało się przesłać zdjęcia." }, 503);
    const asset = await supabaseRest("support_assets", { method: "POST", signal, headers: { "content-type": "application/json" }, body: JSON.stringify({ file: name, document_id: id, created_by: user.id }) });
    await asset.body?.cancel().catch(() => {});
    if (!asset.ok) {
      const cleanup = await supabaseStorage(`support/${name}`, { method: "DELETE", signal: AbortSignal.timeout(10_000) });
      await cleanup.body?.cancel().catch(() => {});
      return reply({ error: "Nie udało się przypisać zdjęcia." }, 503);
    }
    return reply({ url: `/api/support/images/${name}` });
  });
}

import { supabaseStorage, verifyNewsAuthor } from "../../../supabase-server";
import { homepageWriteAllowed } from "../../../homepage-server";
import { validPrayerId } from "../../../weekly-prayer-model";
import { normalizedImageFile, withImageUpload } from "../../../site-image-upload";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const reply = (body: unknown, status = 200) => Response.json(body, { status, headers: { "cache-control": "private, no-store" } });
export async function POST(request: Request) {
  if (!await verifyNewsAuthor(request).catch(() => null)) return reply({ error: "Brak uprawnień redaktora." }, 403);
  if (!homepageWriteAllowed(request)) return reply({ error: "Niedozwolone źródło formularza." }, 403);
  return withImageUpload(request, async (form, signal) => {
    const file = form.get("file"), id = String(form.get("prayerId") ?? "");
    if (!validPrayerId(id) || !(file instanceof File) || !file.size) return reply({ error: "Wybierz obraz i modlitwę." }, 400);
    const normalized = await normalizedImageFile(file);
    signal.throwIfAborted();
    const name = `${crypto.randomUUID()}.webp`;
    const response = await supabaseStorage(`prayer-media/${id}/${name}`, { method: "POST", signal, headers: { "content-type": "image/webp", "x-upsert": "false" }, body: new Uint8Array(normalized) });
    await response.body?.cancel().catch(() => {});
    if (!response.ok) return reply({ error: "Nie udało się przesłać obrazu." }, 503);
    return reply({ url: `/api/weekly-prayers/images/${id}/${name}` });
  });
}

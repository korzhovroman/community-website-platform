import { invalidatePublicContent } from "../../../public-cache";
import { supabaseRest, supabaseStorage, verifyNewsAuthor } from "../../../supabase-server";
import { homepageWriteAllowed } from "../../../homepage-server";
import { withImageUpload, normalizedImageFile } from "../../../site-image-upload";
import { validNewsId } from "../../../news-media";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function POST(request: Request) {
  const author = await verifyNewsAuthor(request);
  if (!author) return Response.json({ error: "Brak uprawnień News Author." }, { status: 403 });
  if (!homepageWriteAllowed(request)) return Response.json({ error: "Niedozwolone źródło formularza." }, { status: 403 });
  return withImageUpload(request, async (form, signal) => {
    const file = form.get("file");
    const newsId = String(form.get("newsId") ?? "");
    const purpose = form.get("purpose") === "inline" ? "inline" : "cover";
    if (!(file instanceof File) || !validNewsId(newsId)) return Response.json({ error: "Brak pliku lub poprawnego identyfikatora aktualności." }, { status: 400 });
    const bytes = await normalizedImageFile(file);
    const name = `${purpose}-${crypto.randomUUID()}.webp`;
    const path = `news/${newsId}/${name}`;
    const response = await supabaseStorage(path, { method: "POST", signal, headers: { "content-type": "image/webp", "x-upsert": "false" }, body: new Uint8Array(bytes) });
    await response.body?.cancel().catch(() => {});
    if (!response.ok) return Response.json({ error: `Nie udało się przesłać obrazu (${response.status}).` }, { status: 502 });
    const url = `/api/news/images/${newsId}/${name}`;
    let attached = false;
    if (purpose === "cover") {
      const existingResponse = await supabaseRest(`news_items?id=eq.${encodeURIComponent(newsId)}&select=id,image_rights_confirmed&limit=1`, { signal });
      const existing = existingResponse.ok ? await existingResponse.json() as { id: string; image_rights_confirmed: boolean }[] : [];
      if (existing[0]?.image_rights_confirmed) {
        const attachResponse = await supabaseRest(`news_items?id=eq.${encodeURIComponent(newsId)}`, {
          method: "PATCH", signal, headers: { "content-type": "application/json" },
          body: JSON.stringify({ image_url: url, updated_by: author.id, updated_at: new Date().toISOString() }),
        });
        attached = attachResponse.ok;
        if (attached) invalidatePublicContent("news");
      }
    }
    return Response.json({ url, attached, purpose });
  });
}

import sharp from "sharp";
import { verifyAdministrator, supabaseStorage } from "../../supabase-server";
import { sameOriginPrayerRequest } from "../../prayer-request";
import { withImageUpload, normalizedImageFile } from "../../site-image-upload";
import { logoStoragePath } from "../../profile/server";
import { profileLogoUrl } from "../../profile/model";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const reply = (body: unknown, status = 200) => Response.json(body, { status, headers: { "cache-control": "private, no-store" } });
export async function POST(request: Request) {
  if (!sameOriginPrayerRequest(request) || !await verifyAdministrator(request).catch(() => null)) return reply({ error: "Dostęp tylko dla administratora." }, 403);
  return withImageUpload(request, async (form, signal) => {
    const file = form.get("file");
    if (!(file instanceof File) || form.getAll("file").length !== 1 || form.get("rightsConfirmed") !== "true") return reply({ error: "Wybierz logo i potwierdź prawo do użycia." }, 400);
    const normalized = await normalizedImageFile(file);
    const logo = await sharp(normalized).resize({ width: 512, height: 512, fit: "inside", withoutEnlargement: true }).webp({ quality: 85 }).timeout({ seconds: 5 }).toBuffer();
    signal.throwIfAborted();
    const logoId = crypto.randomUUID();
    const stored = await supabaseStorage(logoStoragePath(logoId), { method: "POST", headers: { "content-type": "image/webp", "x-upsert": "false" }, body: new Uint8Array(logo), signal });
    await stored.body?.cancel().catch(() => {});
    return stored.ok ? reply({ logoId, url: profileLogoUrl(logoId) }, 201) : reply({ error: "Nie udało się zapisać logo." }, 503);
  });
}

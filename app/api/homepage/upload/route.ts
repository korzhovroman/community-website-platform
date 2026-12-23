import { supabaseStorage, verifyAdministrator } from "../../../supabase-server";
import { homepageBucket, homepageImageLimit, homepageRasterExtension, homepageWriteAllowed } from "../../../homepage-server";
import { HomepageImageError, normalizeHomepageImage, readHomepageImage, withHomepageImageJob } from "../../../homepage-image-processing";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const reply = (body: unknown, status = 200) => Response.json(body, { status, headers: { "cache-control": "private, no-store" } });
export async function POST(request: Request) {
  if (!await verifyAdministrator(request).catch(() => null)) return reply({ error: "Brak uprawnień administratora." }, 403);
  if (!homepageWriteAllowed(request)) return reply({ error: "Niedozwolone źródło formularza." }, 403);
  try {
    return await withHomepageImageJob(async jobSignal => {
      const contentType = request.headers.get("content-type") ?? "";
      if (!contentType.startsWith("multipart/form-data;")) return reply({ error: "Oczekiwano formularza z plikiem." }, 400);
      if (!request.body) return reply({ error: "Wybierz niepusty plik obrazu." }, 400);
      const signal = AbortSignal.any([jobSignal, AbortSignal.timeout(10_000)]);
      const bytes = await readHomepageImage(new Response(request.body, { headers: request.headers }), signal, homepageImageLimit + 65536);
      const form = await new Response(new Uint8Array(bytes), { headers: { "content-type": contentType } }).formData();
      const file = form.get("file");
      if (!(file instanceof File) || file.size === 0) return reply({ error: "Wybierz niepusty plik obrazu." }, 400);
      if (file.size > homepageImageLimit) return reply({ error: "Obraz może mieć maksymalnie 8 MB." }, 413);
      const buffer = await file.arrayBuffer(); // File already bounded by the streamed multipart read.
      if (!homepageRasterExtension(new Uint8Array(buffer), file.type)) return reply({ error: "Nieprawidłowy obraz. Dozwolone formaty: JPG, PNG, WebP i AVIF (typ musi odpowiadać zawartości)." }, 400);
      const normalized = await normalizeHomepageImage(new Uint8Array(buffer));
      jobSignal.throwIfAborted();
      const name = `${crypto.randomUUID()}.webp`;
      const response = await supabaseStorage(`${homepageBucket}/${name}`, { method: "POST", signal: AbortSignal.any([jobSignal, AbortSignal.timeout(10_000)]), headers: { "content-type": "image/webp", "x-upsert": "false" }, body: new Uint8Array(normalized) });
      await response.body?.cancel().catch(() => {});
      if (!response.ok) return reply({ error: "Nie udało się przesłać zdjęcia." }, 503);
      return reply({ url: `/api/homepage/images/${name}` });
    }, request.signal);
  } catch (error) {
    const status = error instanceof HomepageImageError ? error.status : error instanceof Error && ["AbortError", "TimeoutError"].includes(error.name) ? 503 : 400;
    const message = status === 413
      ? error instanceof HomepageImageError && error.message.includes("40 MP") ? "Obraz może mieć maksymalnie 40 megapikseli." : "Obraz może mieć maksymalnie 8 MB."
      : status === 503 ? "Przetwarzanie obrazów jest zajęte lub chwilowo niedostępne. Spróbuj ponownie za chwilę." : "Nieprawidłowy lub uszkodzony obraz. Sprawdź plik i spróbuj ponownie.";
    return Response.json({ error: message }, { status, headers: { "cache-control": "private, no-store", ...(status === 503 ? { "retry-after": "1" } : {}) } });
  }
}

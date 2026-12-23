import "server-only";
import { homepageRasterExtension } from "./homepage-server";
import { HomepageImageError, homepageImageInputLimit, normalizeHomepageImage, readHomepageImage, withHomepageImageJob } from "./homepage-image-processing";

// Authorization and Origin checks belong to the caller, before body admission.
export async function withImageUpload(request: Request, handler: (form: FormData, signal: AbortSignal) => Promise<Response>): Promise<Response> {
  try {
    return await withHomepageImageJob(async jobSignal => {
      const contentType = request.headers.get("content-type") ?? "";
      if (!contentType.startsWith("multipart/form-data;") || !request.body) throw new HomepageImageError("Expected multipart image", 400);
      const signal = AbortSignal.any([jobSignal, AbortSignal.timeout(10_000)]);
      const bytes = await readHomepageImage(new Response(request.body, { headers: request.headers }), signal, homepageImageInputLimit + 65536);
      const form = await new Response(new Uint8Array(bytes), { headers: { "content-type": contentType } }).formData();
      signal.throwIfAborted();
      return await handler(form, signal);
    }, request.signal);
  } catch (error) {
    const status = error instanceof HomepageImageError ? error.status : error instanceof Error && ["AbortError", "TimeoutError"].includes(error.name) ? 503 : 400;
    const message = status === 413
      ? error instanceof HomepageImageError && error.message.includes("40 MP") ? "Obraz może mieć maksymalnie 40 megapikseli." : "Obraz może mieć maksymalnie 8 MiB."
      : status === 503 ? "Przetwarzanie obrazów jest zajęte lub chwilowo niedostępne. Spróbuj ponownie za chwilę." : "Nieprawidłowy lub uszkodzony obraz. Dozwolone formaty: JPG, PNG, WebP i AVIF.";
    return Response.json({ error: message }, { status, headers: { "cache-control": "private, no-store", ...(status === 503 ? { "retry-after": "1" } : {}) } });
  }
}

// Call within withImageUpload so decoding shares the site's admission gate.
export async function normalizedImageFile(file: File): Promise<Buffer> {
  if (!file.size) throw new HomepageImageError("Empty image", 400);
  if (file.size > homepageImageInputLimit) throw new HomepageImageError("Image exceeds 8 MiB", 413);
  const bytes = new Uint8Array(await file.arrayBuffer()); // File is bounded before allocation.
  if (!homepageRasterExtension(bytes, file.type)) throw new HomepageImageError("Invalid image signature or MIME", 400);
  return normalizeHomepageImage(bytes);
}

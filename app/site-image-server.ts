import "server-only";
import { supabaseStorage } from "./supabase-server";
import { HomepageImageError, homepageImageETag, homepageImageVariant, homepageImageWidth } from "./homepage-image-processing";
export const privateImageHeaders = { "cache-control": "private, no-store", "x-content-type-options": "nosniff" };
// Call only after a fresh publication/editorial access check, including cache hits.
export async function optimizedSiteImage(request: Request, storagePath: string, editorial: boolean): Promise<Response> {
  try {
    const width = homepageImageWidth(request.url);
    const bytes = await homepageImageVariant(storagePath, width, signal => supabaseStorage(storagePath, { signal }), request.signal);
    const etag = homepageImageETag(bytes);
    const headers = { ...privateImageHeaders, "cache-control": editorial ? "private, no-store" : "private, max-age=0, must-revalidate", "content-type": "image/webp", "content-disposition": "inline", etag };
    const validators = request.headers.get("if-none-match")?.split(",").map(value => value.trim());
    if (!editorial && validators?.some(value => value === "*" || value.replace(/^W\//, "") === etag)) return new Response(null, { status: 304, headers });
    return new Response(new Uint8Array(bytes), { headers });
  } catch (error) {
    const status = error instanceof HomepageImageError ? error.status : 503;
    return new Response(null, { status, headers: { ...privateImageHeaders, ...(status === 503 ? { "retry-after": "1" } : {}) } });
  }
}

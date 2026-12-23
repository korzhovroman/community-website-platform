import { findSermon, validSermonId } from "../../../../sermons-server";
import { supabaseStorage, verifyNewsAuthor } from "../../../../supabase-server";

export const dynamic = "force-dynamic";
async function audio(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await context.params;
    if (!validSermonId(id)) return new Response(null,{status:404});
    const sermon = await findSermon(id);
    if (!sermon || (sermon.status !== "Opublikowane" && !await verifyNewsAuthor(request))) return new Response(null,{status:404,headers:{"cache-control":"no-store"}});
    if (sermon.external_audio_url) return new Response(null,{status:307,headers:{location:sermon.external_audio_url,"cache-control":"private, no-store"}});
    if (!sermon.audio_path.startsWith(`${id}/`)) return new Response(null,{status:404});
    const range = request.headers.get("range");
    const response = await supabaseStorage(`sermons/${sermon.audio_path}`, { method:request.method === "HEAD" ? "HEAD" : "GET", headers:range ? { range } : {} });
    const headers = new Headers({"cache-control":"private, no-store","x-content-type-options":"nosniff","content-type":"audio/mpeg","content-disposition":`inline; filename="kazanie-${id}.mp3"`});
    for (const key of ["content-length","content-range","accept-ranges","etag"]) { const value = response.headers.get(key); if(value) headers.set(key,value); }
    return new Response(request.method === "HEAD" ? null : response.body,{ status:response.status,headers });
  } catch { return new Response(null,{status:503}); }
}
export const GET = audio;
export const HEAD = audio;

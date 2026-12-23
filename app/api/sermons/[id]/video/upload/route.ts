import { findSermon, validSermonId } from "../../../../../sermons-server";
import { verifyNewsAuthor } from "../../../../../supabase-server";
import { sermonVideoRoot } from "../../../../../sermon-video-store";
import { completeVideoUpload, ensureVideoUploadCleanup, deleteVideoUpload, saveVideoChunk, startVideoUpload, videoUploadState, VideoUploadError } from "../../../../../sermon-video-upload-server";

export const dynamic = "force-dynamic";
type Context = { params: Promise<{ id: string }> };
const reply = (value: unknown, status = 200) => Response.json(value, { status, headers: { "cache-control": "private, no-store" } });
async function boundedJson(request: Request) {
  if (!request.body) throw new VideoUploadError(400, "Brak danych pliku.");
  const reader = request.body.getReader(); const chunks: Uint8Array[] = []; let size = 0;
  try {
    for (;;) { const { value, done } = await reader.read(); if (done) break;
      size += value.byteLength; if (size > 64 * 1024) { await reader.cancel(); throw new VideoUploadError(413, "Za duże dane pliku."); } chunks.push(value);
    }
    return JSON.parse(Buffer.concat(chunks).toString("utf8")) as unknown;
  } catch (error) { if (error instanceof VideoUploadError) throw error; throw new VideoUploadError(400, "Nieprawidłowe dane pliku."); }
  finally { reader.releaseLock(); }
}
async function handle(request: Request, context: Context) {
  try {
    ensureVideoUploadCleanup();
    if (!/^Bearer \S+$/i.test(request.headers.get("authorization") ?? "")) return reply({ error: "Brak uprawnień redakcyjnych." }, 403);
    const author = await verifyNewsAuthor(request);
    if (!author) return reply({ error: "Brak uprawnień redakcyjnych." }, 403);
    const { id } = await context.params;
    if (!validSermonId(id) || !sermonVideoRoot()) return reply({ error: "Nieprawidłowe kazanie lub konfiguracja wideo." }, 400);
    if (!await findSermon(id)) return reply({ error: "Najpierw zapisz kazanie." }, 404);
    const url = new URL(request.url), fingerprint = request.headers.get("upload-fingerprint") ?? "";
    switch (request.method) {
      case "GET": return reply({ upload: await videoUploadState(id, author.id) });
      case "POST": return reply({ upload: await startVideoUpload(id, author.id, await boundedJson(request)) });
      case "PATCH": return reply({ upload: await saveVideoChunk(id, author.id, fingerprint, Number(url.searchParams.get("part") ?? "NaN"), request) });
      case "PUT": await completeVideoUpload(id, author.id, fingerprint); return reply({ status: "processing" }, 202);
      case "DELETE": await deleteVideoUpload(id, author.id); return reply({ deleted: true });
      default: return reply({}, 405);
    }
  } catch (error) {
    return error instanceof VideoUploadError ? reply({ error: error.message }, error.status) :
      reply({ error: "Przesyłanie przerwane. Zapisane części pozostają na serwerze. Wznów przesyłanie." }, 503);
  }
}
export const GET = handle;
export const POST = handle;
export const PATCH = handle;
export const PUT = handle;
export const DELETE = handle;

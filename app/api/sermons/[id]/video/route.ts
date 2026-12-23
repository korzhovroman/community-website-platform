import { join } from "node:path";
import { createReadStream, createWriteStream } from "node:fs";
import { access, link, open, statfs, unlink } from "node:fs/promises";
import { Readable, Transform } from "node:stream";
import { pipeline } from "node:stream/promises";
import { findSermon, validSermonId } from "../../../../sermons-server";
import { sermonVideoFile, sermonVideoRoot, sermonVideoStatus } from "../../../../sermon-video-store";
import { verifyNewsAuthor } from "../../../../supabase-server";
import { VIDEO_MAX_BYTES } from "../../../../sermon-model";

export const dynamic = "force-dynamic";
type Params = { params: Promise<{id:string}> };
const headers = { "cache-control": "private, no-store" };
const reply = (body: unknown, status = 200) => Response.json(body, { status, headers });

export async function POST(request: Request, { params }: Params) {
  if (!/^Bearer \S+$/i.test(request.headers.get("authorization") ?? "") || !await verifyNewsAuthor(request))
    return reply({ error: "Brak uprawnień redakcyjnych." }, 403);
  const { id } = await params;
  const pending = sermonVideoFile(id, "pending");
  if (!pending || !request.body || !/^video\/mp4(?:;|$)/i.test(request.headers.get("content-type") ?? ""))
    return reply({ error: "Wybierz zapisane kazanie i plik MP4. Sprawdź konfigurację wideo." }, 400);
  const declared = Number(request.headers.get("content-length"));
  if (declared > VIDEO_MAX_BYTES) return reply({ error: "Limit pliku to 2 GiB." }, 413);
  const temporary = pending + "." + crypto.randomUUID() + ".upload";
  let bytes = 0;
  try {
    if (!await findSermon(id)) return reply({ error: "Najpierw zapisz kazanie." }, 404);
    if (await access(join(sermonVideoRoot(), ".uploads", id, "manifest.json")).then(() => true, () => false))
      return reply({ error: "Trwa przesyłanie w częściach. Wznów je w redakcji." }, 409);
    if (["ready", "processing"].includes(sermonVideoStatus(id)))
      return reply({ error: "Kazanie ma już wideo lub trwa jego przetwarzanie." }, 409);
    const disk = await statfs(sermonVideoRoot());
    if (disk.bavail * disk.bsize < (declared || VIDEO_MAX_BYTES) + 2 * VIDEO_MAX_BYTES)
      return reply({ error: "Za mało wolnego miejsca na przetwarzanie wideo." }, 507);
    const limiter = new Transform({ transform(chunk: Buffer, _, done) {
      bytes += chunk.length;
      if (bytes > VIDEO_MAX_BYTES) done(new Error("size"));
      else done(null, chunk);
    } });
    await pipeline(Readable.fromWeb(request.body as import("node:stream/web").ReadableStream), limiter,
      createWriteStream(temporary, { flags: "wx", mode: 0o600 }), { signal: request.signal });
    if (!bytes || (declared && declared !== bytes)) return reply({ error: "Niepełny plik MP4." }, 400);
    if (sermonVideoStatus(id) === "ready") return reply({ error: "Kazanie ma już wideo." }, 409);
    await link(temporary, pending);
    return reply({ status: "processing" }, 202);
  } catch (error) {
    if (bytes > VIDEO_MAX_BYTES) return reply({ error: "Limit pliku to 2 GiB." }, 413);
    if ((error as NodeJS.ErrnoException).code === "EEXIST") return reply({ error: "Trwa przetwarzanie wideo." }, 409);
    return reply({ error: "Przesyłanie nie powiodło się. Spróbuj ponownie." }, 502);
  } finally { await unlink(temporary).catch(() => {}); }
}

async function serve(request: Request, { params }: Params, head: boolean) {
  const { id } = await params;
  if (!validSermonId(id) || !sermonVideoRoot()) return reply({}, 404);
  const statusRequest = new URL(request.url).searchParams.has("status");
  const row = await findSermon(id).catch(() => null);
  if (!row || ((statusRequest || row.status !== "Opublikowane") && !await verifyNewsAuthor(request)))
    return reply({}, 404);
  if (statusRequest) return reply({ status: sermonVideoStatus(id) });
  const file = sermonVideoFile(id, "mp4");
  if (!file) return reply({}, 404);
  const handle = await open(file, "r").catch(() => null);
  if (!handle) return reply({}, 404);
  const size = (await handle.stat()).size;
  const range = request.headers.get("range");
  let start = 0, end = size - 1;
  if (range) {
    const parts = /^bytes=(\d*)-(\d*)$/.exec(range);
    if (parts && (parts[1] || parts[2])) {
      start = parts[1] ? Number(parts[1]) : Math.max(0, size - Number(parts[2]));
      if (parts[1] && parts[2]) end = Math.min(end, Number(parts[2]));
    }
    if (!parts || (!parts[1] && !parts[2]) || start > end) {
      await handle.close();
      return new Response(null, { status: 416, headers: { ...headers, "content-range": `bytes */${size}` } });
    }
  }
  let body: ReadableStream | null = null;
  if (head) await handle.close();
  else body = Readable.toWeb(createReadStream(file, { fd: handle, start, end })) as ReadableStream;
  return new Response(body, { status: range ? 206 : 200, headers: {
    ...headers, "content-type": "video/mp4", "accept-ranges": "bytes", "x-content-type-options": "nosniff",
    "content-length": String(end - start + 1), ...(range ? {"content-range": `bytes ${start}-${end}/${size}`} : {}),
  } });
}

export const GET = (request: Request, params: Params) => serve(request, params, false);
export const HEAD = (request: Request, params: Params) => serve(request, params, true);

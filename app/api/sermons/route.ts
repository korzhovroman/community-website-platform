import {isInstallationLocale} from "../../installation-model";
import { getPublicSermons } from "../../public-content-server";
import { invalidatePublicContent } from "../../public-cache";
import { supabaseRest, verifyNewsAuthor, supabaseStorage } from "../../supabase-server";
import { findSermon, getSermons, sermonDto, validSermonId } from "../../sermons-server";
import type { Sermon } from "../../sermon-model";
import { isBibleBook } from "../../bible-books";
import { sermonVideoStatus } from "../../sermon-video-store";

export const dynamic = "force-dynamic";
const headers = { "cache-control": "private, no-store" };
const reply = (body: unknown, status = 200) => Response.json(body, { status, headers });
export async function GET(request: Request) {
  try {
    const editor = new URL(request.url).searchParams.get("scope") === "editor";
    if (editor && !await verifyNewsAuthor(request)) return reply({ error: "Brak uprawnień redakcyjnych." }, 403);
    return reply({ items: await (editor ? getSermons(true) : getPublicSermons()) });
  } catch { return reply({ error: "Nie udało się pobrać kazań." }, 503); }
}
export async function PUT(request: Request) {
  try {
    const author = await verifyNewsAuthor(request);
    if (!author) return reply({ error: "Brak uprawnień redakcyjnych." }, 403);
    const item = await request.json() as Sermon;
    if (!validSermonId(item.id) || typeof item.title !== "string" || !item.title.trim() || item.title.length > 200) return reply({ error: "Podaj tytuł kazania (do 200 znaków)." }, 400);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(item.date) || !Number.isFinite(Date.parse(item.date)) || new Date(item.date).toISOString().slice(0,10) !== item.date || !isInstallationLocale(item.language) || !["Szkic","Opublikowane","Archiwalne"].includes(item.status)) return reply({ error: "Sprawdź datę, język i status." }, 400);
    const text = (value: unknown, max: number) => typeof value === "string" ? value.trim().slice(0,max) : "";
    const external = text(item.externalAudioUrl, 2000);
    if (external) { const url = new URL(external); if (url.protocol !== "https:" || url.username || url.password || !/\.mp3$/i.test(url.pathname)) return reply({ error: "Podaj bezpośredni link HTTPS do pliku MP3." }, 400); }
    const existing = await findSermon(item.id);
    const bibleBook = item.bibleBook === undefined ? existing?.bible_book ?? "" : typeof item.bibleBook === "string" ? item.bibleBook.trim() : null;
    if (bibleBook === null || (bibleBook !== "" && !isBibleBook(bibleBook))) return reply({ error: "Wybierz księgę Biblii z listy." }, 400);
    if (item.status === "Opublikowane" && (!text(item.preacher,150) || (!external && !existing?.audio_path && sermonVideoStatus(item.id) !== "ready"))) return reply({ error: "Przed publikacją podaj kaznodzieję i dodaj audio lub gotowe wideo." }, 400);
    const row = { id: item.id, title: item.title.trim(), preacher: text(item.preacher,150), preached_on: item.date, bible_reference: text(item.bibleReference,300), series: text(item.series,200), topic: text(item.topic === undefined ? existing?.topic : item.topic,200), bible_book: bibleBook, description: text(item.description,10000), language: item.language, status: item.status, external_audio_url: external, audio_path: existing?.audio_path ?? "", created_by: existing?.created_by ?? author.id, updated_by: author.id, updated_at: new Date().toISOString() };
    const videoReady = sermonVideoStatus(item.id) === "ready";
    const response = await supabaseRest("sermons?on_conflict=id", { method:"POST", headers:{ "content-type":"application/json", prefer:"resolution=merge-duplicates" }, body:JSON.stringify({ ...row, ...(videoReady ? { has_ready_video: true } : {}) }) });
    if (!response.ok) return reply({ error: "Nie udało się zapisać kazania." }, 502);
    invalidatePublicContent("sermons");
    return reply({ item: sermonDto(row) });
  } catch { return reply({ error: "Nieprawidłowe dane lub błąd zapisu kazania." }, 400); }
}
export async function DELETE(request: Request) {
  try {
    if (!await verifyNewsAuthor(request)) return reply({ error: "Brak uprawnień redakcyjnych." }, 403);
    const { id } = await request.json() as { id?: string };
    if (!validSermonId(id)) return reply({ error: "Nieprawidłowy identyfikator." }, 400);
    const existing = await findSermon(id);
    const response = await supabaseRest(`sermons?id=eq.${id}`, { method:"DELETE" });
    if (!response.ok) return reply({ error: "Nie udało się usunąć kazania." }, 502);
    invalidatePublicContent("sermons");
    if (existing?.audio_path.startsWith(`${id}/`)) await supabaseStorage(`sermons/${existing.audio_path}`, { method:"DELETE" });
    return reply({ deleted:true });
  } catch { return reply({ error:"Nie udało się usunąć kazania." }, 503); }
}

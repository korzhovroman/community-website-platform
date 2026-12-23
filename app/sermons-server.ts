import "server-only";
import type { Sermon } from "./sermon-model";
import { supabaseRest } from "./supabase-server";
import { sermonVideoStatus } from "./sermon-video-store";

export type StoredSermon = { id: string; title: string; preacher: string; preached_on: string; bible_reference: string; series: string; topic: string; bible_book: string; description: string; language: Sermon["language"]; status: Sermon["status"]; external_audio_url: string; audio_path: string; created_by: string | null };
export const validSermonId = (value: unknown): value is string => typeof value === "string" && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);
export function sermonDto(row: StoredSermon): Sermon {
  return { id: row.id, title: row.title, preacher: row.preacher, date: row.preached_on, bibleReference: row.bible_reference, series: row.series, topic: row.topic ?? "", bibleBook: row.bible_book ?? "", description: row.description, language: row.language, status: row.status, audioUrl: row.audio_path || row.external_audio_url ? `/api/sermons/${row.id}/audio` : "", externalAudioUrl: row.external_audio_url, hasUploadedAudio: Boolean(row.audio_path), ...(sermonVideoStatus(row.id) === "ready" ? { videoUrl: `/api/sermons/${row.id}/video` } : {}) };
}
export async function getSermons(editor = false): Promise<Sermon[]> {
  const response = await supabaseRest(`sermons?select=*&order=preached_on.desc,created_at.desc&limit=1000${editor ? "" : "&status=eq.Opublikowane"}`);
  if (!response.ok) throw new Error("Nie udało się pobrać kazań.");
  return (await response.json() as StoredSermon[]).map(sermonDto);
}
export async function findSermon(id: string) {
  const response = await supabaseRest(`sermons?id=eq.${id}&select=*&limit=1`);
  if (!response.ok) throw new Error("Nie udało się odczytać kazania.");
  return (await response.json() as StoredSermon[])[0] ?? null;
}

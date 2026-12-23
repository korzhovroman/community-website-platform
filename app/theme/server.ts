import {getPublishedDesign} from "../design/server";
import "server-only";
import { supabaseRest } from "../supabase-server";
import { defaultTheme, parseTheme, type Theme } from "./model";

export type ThemeEntry = { draft: Theme; published: Theme | null; revision: number; publishedAt: string | null };
export function themeEntry(row: unknown): ThemeEntry {
  if(!row || typeof row !== "object" || Array.isArray(row)) throw Error("Nieprawidłowy dokument wyglądu.");
  const x = row as Record<string,unknown>;
  if(typeof x.revision!=="number"||!Number.isSafeInteger(x.revision)||x.revision<1||(x.published_at!==null&&typeof x.published_at!=="string")) throw Error("Nieprawidłowa wersja wyglądu.");
  return {draft:parseTheme(x.draft),published:x.published===null?null:parseTheme(x.published),revision:x.revision,publishedAt:x.published_at as string|null};
}
const timeout = () => AbortSignal.timeout(2500);
export async function getPublicTheme(): Promise<Theme|null> {
 try {
  const design=await getPublishedDesign();if(design)return design.theme;
  const result=await supabaseRest("church_site_theme?select=published&id=eq.site&limit=1",{signal:timeout()});
  if(!result.ok)return null;
  const rows=await result.json();return rows[0]?.published?parseTheme(rows[0].published):null;
 }catch{return null;}
}
export async function getThemeEntry(): Promise<ThemeEntry> {
  const result = await supabaseRest("church_site_theme?select=draft,published,revision,published_at&id=eq.site&limit=1",{signal:timeout()});
  if (!result.ok) throw Error("Wygląd jest chwilowo niedostępny.");
  const rows = await result.json();
  if (!Array.isArray(rows)) throw Error("Nieprawidłowa odpowiedź bazy.");
  return rows.length ? themeEntry(rows[0]) : {draft:defaultTheme,published:null,revision:0,publishedAt:null};
}
export async function saveTheme(theme: Theme, revision: number, publish: boolean, actor: string): Promise<ThemeEntry | null> {
  const result = await supabaseRest("rpc/save_church_site_theme", {
    method:"POST", headers:{"content-type":"application/json"}, signal:timeout(),
    body:JSON.stringify({p_theme:theme,p_revision:revision,p_publish:publish,p_actor:actor}),
  });
  if (!result.ok) throw Error("Nie udało się zapisać ustawień.");
  const saved = await result.json();
  return saved===null ? null : themeEntry(saved);
}

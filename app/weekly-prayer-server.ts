import "server-only";
import { supabaseRest } from "./supabase-server";
import { prayerLocales, warsawToday, type WeeklyPrayer } from "./weekly-prayer-model";

export type StoredWeeklyPrayer = {
  id: string; starts_on: string; ends_on: string; status: WeeklyPrayer["status"];
  translations: WeeklyPrayer["translations"]; image_url?: string; image_alt?: string; image_position?: "left" | "right"; created_by: string | null;
};
export function weeklyPrayerDto(row: StoredWeeklyPrayer): WeeklyPrayer {
  return { id: row.id, startsOn: row.starts_on, endsOn: row.ends_on, status: row.status, translations: Object.fromEntries(prayerLocales.map(locale => [locale, row.translations[locale] ?? { title: "", body: "", bibleReference: "" }])) as WeeklyPrayer["translations"], imageUrl: row.image_url ?? "", imageAlt: row.image_alt ?? "", imagePosition: row.image_position ?? "left" };
}
export async function getWeeklyPrayers(editor = false): Promise<WeeklyPrayer[]> {
  const today = warsawToday();
  const filter = editor ? "&limit=500" : `&status=eq.Opublikowane&starts_on=lte.${today}&ends_on=gte.${today}&limit=1`;
  const response = await supabaseRest(`weekly_prayers?select=id,starts_on,ends_on,status,translations,image_url,image_alt,image_position&order=starts_on.desc,created_at.desc${filter}`);
  if (!response.ok) throw new Error("Nie udało się pobrać modlitwy.");
  return (await response.json() as StoredWeeklyPrayer[]).map(weeklyPrayerDto);
}
export async function findWeeklyPrayer(id: string): Promise<StoredWeeklyPrayer | null> {
  const response = await supabaseRest(`weekly_prayers?id=eq.${id}&select=*&limit=1`);
  if (!response.ok) throw new Error("Nie udało się odczytać modlitwy.");
  return (await response.json() as StoredWeeklyPrayer[])[0] ?? null;
}

// Uncached: participation changes must be visible immediately after a click.
export async function getPublicPrayerCount(id: string): Promise<number | null> {
  const response = await supabaseRest("rpc/public_weekly_prayer_count", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ p_id: id }) });
  if (!response.ok) throw new Error("Nie udało się odczytać licznika modlitwy.");
  const value: unknown = await response.json();
  if (value === null) return null;
  if (typeof value !== "number" || !Number.isSafeInteger(value) || value < 0) throw new Error("Nieprawidłowy licznik modlitwy.");
  return value;
}

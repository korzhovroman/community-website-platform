import { contentCopy } from "./content-locale";
export type PrayerLocale = "PL" | "UA" | "EN" | "DE" | "ES";
export const prayerLocales: PrayerLocale[] = ["PL", "UA", "EN", "DE", "ES"];
export type PrayerTranslation = { title: string; body: string; bibleReference: string };
export type WeeklyPrayer = { defaultLocale?: PrayerLocale;
  id: string; startsOn: string; endsOn: string; status: "Szkic" | "Opublikowane" | "Archiwalne";
  translations: Record<PrayerLocale, PrayerTranslation>;
  imageUrl?: string; imageAlt?: string; imagePosition?: "left" | "right";
};
export const validPrayerId = (value: unknown): value is string => typeof value === "string" && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);
export const warsawToday = (now = new Date()) => new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Warsaw" }).format(now);
export const validPrayerDate = (value: unknown): value is string => typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value) && Number.isFinite(Date.parse(value)) && new Date(value).toISOString().slice(0, 10) === value;
export function currentPrayerWeek(now = new Date()) {
  const date = new Date(warsawToday(now) + "T12:00:00Z");
  date.setUTCDate(date.getUTCDate() - (date.getUTCDay() + 6) % 7);
  const startsOn = date.toISOString().slice(0, 10);
  date.setUTCDate(date.getUTCDate() + 6);
  return { startsOn, endsOn: date.toISOString().slice(0, 10) };
}
export function emptyWeeklyPrayer(): WeeklyPrayer {
  return { id: crypto.randomUUID(), ...currentPrayerWeek(), status: "Szkic", imageUrl: "", imageAlt: "", imagePosition: "left", translations: {
    PL: { title: "Nowa modlitwa tygodnia", body: "", bibleReference: "" },
    UA: { title: "", body: "", bibleReference: "" }, EN: { title: "", body: "", bibleReference: "" }, DE: { title: "", body: "", bibleReference: "" }, ES: { title: "", body: "", bibleReference: "" },
  } };
}
export function prayerIsCurrent(item: WeeklyPrayer, today = warsawToday()) {
  return item.status === "Opublikowane" && item.startsOn <= today && item.endsOn >= today;
}
export function prayerCopy(item: WeeklyPrayer, locale: PrayerLocale) {
  return contentCopy(item, locale);
}
export function validateWeeklyPrayer(value: unknown, requiredLocale?: PrayerLocale): WeeklyPrayer {
  if (!value || typeof value !== "object") throw new Error("Nieprawidłowe dane modlitwy.");
  const item = value as WeeklyPrayer;
  if (!validPrayerId(item.id)) throw new Error("Nieprawidłowy identyfikator modlitwy.");
  if (!["Szkic", "Opublikowane", "Archiwalne"].includes(item.status)) throw new Error("Wybierz prawidłowy status.");
  if (!validPrayerDate(item.startsOn) || !validPrayerDate(item.endsOn) || item.endsOn < item.startsOn) throw new Error("Podaj poprawny okres publikacji. Koniec nie może poprzedzać początku.");
  const translations = {} as WeeklyPrayer["translations"];
  for (const locale of prayerLocales) {
    const source = item.translations?.[locale];
    const text = (key: keyof PrayerTranslation, max: number) => {
      const content = source?.[key] ?? "";
      if (typeof content !== "string" || content.length > max) throw new Error(`${locale}: pole ${key} przekracza limit lub ma nieprawidłowy format.`);
      return content.trim();
    };
    translations[locale] = { title: text("title", 200), body: text("body", 12000), bibleReference: text("bibleReference", 300) };
    if (translations[locale].body.replace(/<[^>]*>/g, "").length > 3000) throw new Error(`${locale}: treść modlitwy przekracza 3000 znaków.`);
    if (!translations[locale].title && (locale === requiredLocale || translations[locale].body || translations[locale].bibleReference)) throw new Error(`${locale}: uzupełnij tytuł lub temat modlitwy.`);
  }
  if (!prayerLocales.some(locale => translations[locale].title)) throw new Error("Uzupełnij tytuł modlitwy.");
  const imageUrl = item.imageUrl ?? "", imageAlt = item.imageAlt ?? "", imagePosition = item.imagePosition ?? "left";
  if (typeof imageUrl !== "string" || imageUrl && !prayerImagePath(item.id, imageUrl)) throw new Error("Prześlij obraz w edytorze tej modlitwy.");
  if (typeof imageAlt !== "string" || imageAlt.length > 500) throw new Error("Opis obrazu może mieć maksymalnie 500 znaków.");
  if (!["left", "right"].includes(imagePosition)) throw new Error("Wybierz położenie obrazu: lewa lub prawa strona.");
  return { imageUrl, imageAlt: imageAlt.trim(), imagePosition, id: item.id, startsOn: item.startsOn, endsOn: item.endsOn, status: item.status, translations };
}

export const PRAYER_MARKS_KEY = "church.weekly-prayers.v1";
export function prayerMarks(value: unknown): string[] {
  return Array.isArray(value) ? [...new Set(value.filter(validPrayerId))].slice(-52) : [];
}

export function prayerImagePath(id: string, url: string): string | null {
  const prefix = `/api/weekly-prayers/images/${id}/`;
  const file = url.slice(prefix.length);
  return validPrayerId(id) && url.startsWith(prefix) && /^[0-9a-f-]{36}\.webp$/i.test(file) && validPrayerId(file.slice(0, -5)) ? `${id}/${file}` : null;
}
export function prayerImagePaths(item: WeeklyPrayer): string[] {
  const urls = [item.imageUrl ?? "", ...Object.values(item.translations).flatMap(copy => [...copy.body.matchAll(/<img\b[^>]*\bsrc=["']([^"']+)["']/gi)].map(match => match[1]))];
  return [...new Set(urls.map(url => prayerImagePath(item.id, url)).filter((path): path is string => !!path))];
}

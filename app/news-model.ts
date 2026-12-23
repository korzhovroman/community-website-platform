export type Locale = "PL" | "UA" | "EN" | "DE" | "ES";
export type NewsStatus = "Opublikowane" | "Zaplanowane" | "Szkic" | "Archiwalne";
export type TranslationStatus = "gotowe" | "robocze" | "brak";

export type NewsTranslation = {
  title: string;
  excerpt: string;
  body: string;
  imageAlt: string;
  status: TranslationStatus;
};

export type NewsItem = { defaultLocale?: Locale;
  id: string;
  slug: string;
  category: string;
  date: string;
  status: NewsStatus;
  audience: "publiczne" | "zalogowani" | "członkowie";
  featured: boolean;
  urgent: boolean;
  publishAt: string;
  unpublishAt: string;
  pinnedUntil: string;
  urgentUntil: string;
  archived: boolean;
  imageUrl: string;
  imageCredit: string;
  imageRightsConfirmed: boolean;
  translations: Record<Locale, NewsTranslation>;
};

export const locales: Locale[] = ["PL", "UA", "EN", "DE", "ES"];

export const emptyTranslation = (): NewsTranslation => ({
  title: "",
  excerpt: "",
  body: "",
  imageAlt: "",
  status: "brak",
});

// Public content must come from the server-side filtered API. Keeping demo or
// private articles here would embed their contents in the browser bundle.
export const initialNews: NewsItem[] = [];

export function mergeNews(stored: NewsItem[]): NewsItem[] {
  const storedById = new Map(stored.map((item) => [item.id, item]));
  return [
    ...initialNews.map((item) => storedById.get(item.id) ?? item),
    ...stored.filter((item) => !initialNews.some((seed) => seed.id === item.id)),
  ];
}

import type { Locale, NewsItem, NewsStatus, TranslationStatus } from "./news-model";
import { sanitizeNewsBody } from "./rich-text";
const locales: Locale[] = ["PL", "UA", "EN", "DE", "ES"];
type StoredTranslation = { locale: Locale; title: string; excerpt: string; body: string; image_alt: string; translation_status: TranslationStatus };
export type StoredItem = {
  id: string; slug: string; category: string; date_label: string; status: NewsStatus; audience: NewsItem["audience"];
  featured: boolean; urgent: boolean; publish_at: string | null; unpublish_at: string | null; pinned_until: string | null;
  urgent_until: string | null; archived: boolean; image_url: string; image_credit: string; image_rights_confirmed: boolean;
  created_at: string; updated_at: string; news_translations?: StoredTranslation[];
};
export function mapItem(row: StoredItem): NewsItem {
  const now = Date.now();
  const publishAt = row.publish_at ? new Date(row.publish_at).getTime() : 0;
  const unpublishAt = row.unpublish_at ? new Date(row.unpublish_at).getTime() : 0;
  const effectiveStatus: NewsStatus = row.archived || (unpublishAt > 0 && unpublishAt <= now)
    ? "Archiwalne"
    : publishAt > now ? "Zaplanowane" : row.status;
  return {
    id: row.id, slug: row.slug, category: row.category, date: row.date_label, status: effectiveStatus,
    audience: row.audience, featured: row.featured, urgent: row.urgent && (!row.urgent_until || new Date(row.urgent_until).getTime() > now), publishAt: row.publish_at ?? "",
    unpublishAt: row.unpublish_at ?? "", pinnedUntil: row.pinned_until && new Date(row.pinned_until).getTime() > now ? row.pinned_until : "", urgentUntil: row.urgent_until ?? "",
    archived: row.archived, imageUrl: row.image_url, imageCredit: row.image_credit,
    imageRightsConfirmed: row.image_rights_confirmed,
    translations: Object.fromEntries(locales.map(locale => {
      const value = row.news_translations?.find(entry => entry.locale === locale);
      return [locale, value ? { title: value.title, excerpt: value.excerpt, body: value.body ? sanitizeNewsBody(value.body) : "", imageAlt: value.image_alt, status: value.translation_status } : { title: "", excerpt: "", body: "", imageAlt: "", status: "brak" }];
    })) as NewsItem["translations"],
  };
}

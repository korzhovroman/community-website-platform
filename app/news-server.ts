import { configuredInstallation } from "./locale-server";
import { siteImageSource } from "./site-image-source";
import { responsiveBodyImages } from "./site-image";
import "server-only";
import { cache } from "react";
import type { NewsItem } from "./news-model";
import { sanitizeNewsBody } from "./rich-text";
import { publicRows } from "./public-cache";

type StoredTranslation = { locale: "PL" | "UA" | "EN" | "DE" | "ES"; title: string; excerpt: string; body: string; image_alt: string };
type StoredNews = {
  id: string; slug: string; category: string; date_label: string; status: string; audience: string; archived: boolean;
  publish_at: string | null; unpublish_at: string | null; image_url: string; image_credit: string;
  news_translations?: StoredTranslation[];
};

export const getPublicNews = cache(async (slug: string) => {
  try {
    const rows = await publicRows<StoredNews>("news", `news_items?slug=eq.${encodeURIComponent(slug)}&status=eq.Opublikowane&audience=eq.publiczne&archived=eq.false&select=*,news_translations(locale,title,excerpt,body,image_alt)&limit=1`);
    const row = rows[0];
    const now = Date.now();
    if (!row || (row.publish_at && new Date(row.publish_at).getTime() > now) || (row.unpublish_at && new Date(row.unpublish_at).getTime() <= now)) return null;
    const translations = Object.fromEntries((["PL", "UA", "EN", "DE", "ES"] as const).map(locale => {
      const value = row.news_translations?.find(item => item.locale === locale);
      return [locale, { title: value?.title ?? "", excerpt: value?.excerpt ?? "", body: responsiveBodyImages(sanitizeNewsBody(value?.body ?? ""), "(max-width: 720px) calc(100vw - 40px), (max-width: 1023px) 680px, 740px"), imageAlt: value?.image_alt ?? "", status: value?.title ? "gotowe" : "brak" }];
    })) as NewsItem["translations"];
    return { defaultLocale: (await configuredInstallation()).defaultLocale, id: row.id, slug: row.slug, category: row.category, date: row.date_label, status: "Opublikowane", audience: "publiczne", featured: false, urgent: false, publishAt: row.publish_at ?? "", unpublishAt: row.unpublish_at ?? "", pinnedUntil: "", urgentUntil: "", archived: false, imageUrl: siteImageSource(row.image_url), imageCredit: row.image_credit, imageRightsConfirmed: true, translations } as NewsItem;
  } catch { return null; }
});

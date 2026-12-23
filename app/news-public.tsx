"use client";
import {languageNames} from "./installation-model";
import {localeTag} from "./i18n";
import { resolveContentCopy } from "./content-locale";

import { useEffect, useState } from "react";
import { HomepageResponsiveImage } from "./homepage-responsive-image";
import Link from "./localized-link";
import { ArrowRight } from "lucide-react";
import { type NewsItem } from "./news-model";
import { useLocale } from "./locale-provider";
import { formatNewsDate } from "./i18n";
import { PublicFooter, PublicHeader } from "./public-layout";
import { GlassMaterial } from "./public-glass";

export function NewsListPage({ initialItems }: { initialItems?: NewsItem[] } = {}) {
  const { locale, setLocale, t } = useLocale();
  const [loadedItems, setItems] = useState<NewsItem[]>(initialItems ?? []);
  const [loading, setLoading] = useState(initialItems === undefined), [error, setError] = useState(false), [retry, setRetry] = useState(0);
  const items = initialItems !== undefined && retry === 0 ? initialItems : loadedItems;
  useEffect(() => {
    if (initialItems !== undefined && retry === 0) return;
    const controller = new AbortController();
    void fetch("/api/news", { cache: "no-store", signal: controller.signal }).then(async response => {
      if (!response.ok) throw new Error("unavailable");
      const result = await response.json() as { items: NewsItem[] };
      if (!controller.signal.aborted) { setItems(result.items); setError(false); setLoading(false); }
    }).catch(() => { if (!controller.signal.aborted) { setError(true); setLoading(false); } });
    return () => controller.abort();
  }, [retry, initialItems]);
  // The API enforces audience/publication on the server, including scheduled visibility.
  const visible = items.filter(item => item.status === "Opublikowane" && item.audience === "publiczne" && !item.archived);
  return <div className="article-shell"><a className="skip-link" href="#news-main">{t("Przejdź do treści")}</a><PublicHeader locale={locale} onLocale={setLocale}/>
    <main id="news-main" className="events-page news-list-page">
      <header><p className="eyebrow">{t("Życie naszej wspólnoty")}</p><h1>{t("Aktualności")}</h1><p>{t("Wiadomości, zaproszenia i ważne informacje z życia zboru.")}</p></header>
      {loading ? <p role="status">{t("Wczytywanie aktualności…")}</p> : error ? <div role="alert"><p>{t("Nie udało się pobrać aktualności.")}</p><button className="button button-secondary" onClick={() => { setLoading(true); setRetry(value => value + 1); }}>{t("Spróbuj ponownie")}</button></div> : !visible.length ? <p>{t("Nie ma obecnie opublikowanych aktualności. Zajrzyj ponownie wkrótce.")}</p> : <div className="news-grid news-list-grid">{visible.map(item => {
        const {copy,locale:actual,fallback}=resolveContentCopy(item,locale);
        return <article key={item.id} className="public-glass news-card">
          <GlassMaterial />
          {item.imageUrl && <HomepageResponsiveImage src={item.imageUrl} alt={copy.imageAlt} width={900} height={506} sizes="(max-width: 700px) calc(100vw - 90px), (max-width: 1100px) calc((100vw - 238px) / 3), 304px" className="news-cover"/>}
          <span>{item.urgent ? `${t("Ważne")} · ` : ""}{t(item.category)}</span><h2 lang={localeTag(actual)}><Link href={`/aktualnosci/${item.slug}`}>{copy.title}</Link></h2><p lang={localeTag(actual)}>{copy.excerpt}</p><time dateTime={item.publishAt || undefined}>{formatNewsDate(item, locale)}</time>
          <Link href={`/aktualnosci/${item.slug}`} aria-label={`${t("Czytaj")}: ${copy.title}`}>{t("Czytaj")} <ArrowRight aria-hidden="true" size={16}/></Link>
          {fallback && <small className="translation-fallback">{t("Język materiału")}: {languageNames[actual]}</small>}
        </article>;
      })}</div>}
    </main><PublicFooter/></div>;
}

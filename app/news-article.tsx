"use client";
import {languageNames} from "./installation-model";
import {resolveArticleCopy} from "./content-locale";
import { HomepageResponsiveImage } from "./homepage-responsive-image";
import Link from "./localized-link";
import { ArrowLeft } from "lucide-react";
import type { NewsItem } from "./news-model";
import { PublicFooter, PublicHeader } from "./public-layout";
import { useLocale } from "./locale-provider";
import { localeTag, formatNewsDate } from "./i18n";

export function NewsArticle({ item }: { item: NewsItem }) {
  const { locale, t } = useLocale();
  const {copy,locale:actual,fallback}=resolveArticleCopy(item,locale);
  return <div className="article-shell"><PublicHeader/><main className="article-page">
    <Link className="article-back" href="/aktualnosci"><ArrowLeft/>{t("Wróć do aktualności")}</Link>
    {fallback && <p className="translation-fallback" role="status">{t("Język materiału")}: {languageNames[actual]}</p>}
    <article lang={fallback ? localeTag(actual) : undefined}>
      <header><p className="eyebrow">{t(item.category)}</p><h1>{copy.title}</h1><p className="article-lead">{copy.excerpt}</p><time dateTime={item.publishAt || undefined}>{formatNewsDate(item, locale)}</time></header>
      {item.imageUrl && <figure><HomepageResponsiveImage src={item.imageUrl} alt={copy.imageAlt} width={1280} height={720} sizes="(max-width: 860px) calc(100vw - 40px), 820px" priority/>{item.imageCredit && <figcaption>{t("Fot.")} {item.imageCredit}</figcaption>}</figure>}
      <div className="article-body" dangerouslySetInnerHTML={{ __html: copy.body }}/>
    </article>
  </main><PublicFooter/></div>;
}

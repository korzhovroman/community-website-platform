import { contentCopy } from "./content-locale";
import { Suspense } from "react";
import { HomepageResponsiveImage } from "./homepage-responsive-image";
import { ArrowRight } from "lucide-react";
import Link from "./localized-link";
import { HomepageBlock } from "./homepage-block";
import { homeBlockVisible, homePartVisible, type HomeBlock } from "./homepage-model";
import { SermonLibrary } from "./sermon-library";
import { HomepagePrayer } from "./homepage-prayer";
import { SupportHomepageBlock } from "./support-public";
import { getHomepageSupport } from "./support-server";
import { getPublicPrayerCount } from "./weekly-prayer-server";
import { getCurrentPrayer, getPublicNewsList, getPublicSermons } from "./public-content-server";
import { formatNewsDate, translate } from "./i18n";
import type { Locale } from "./news-model";

function SectionLoading({ locale }: { locale: Locale }) {
  return <div className="public-section-loading" role="status" aria-busy="true"><span>{translate("Wczytywanie…", locale)}</span></div>;
}
function SectionError({ locale }: { locale: Locale }) {
  return <p role="status">{translate("Ta sekcja jest chwilowo niedostępna.",locale)}</p>;
}
async function Announcement({ locale }: { locale: Locale }) {
  const news = await getPublicNewsList().catch(() => []);
  const urgent = news.find(item => item.urgent);
  return urgent ? <Link className="urgent-banner" href={`/aktualnosci/${urgent.slug}`}>{contentCopy(urgent, locale).title}<ArrowRight aria-hidden="true" /></Link> : null;
}
async function HomeSermons({ block, locale }: { block: HomeBlock; locale: Locale }) {
  if (!homePartVisible(block, "featured") && !homePartVisible(block, "list")) return <HomepageBlock block={block} locale={locale}/>;
  const items = await getPublicSermons(3).catch(() => null);
  return items ? <SermonLibrary compact homepageBlock={block} initialItems={items}/> : <section className="sermon-section"><SectionError locale={locale}/></section>;
}
async function HomePrayer({ locale, block }: { locale: Locale; block: HomeBlock }) {
  const item = await getCurrentPrayer().catch(() => undefined);
  if (item === null) return null;
  const count = item ? await getPublicPrayerCount(item.id).catch(() => null) : null;
  return <HomepageBlock block={block} locale={locale}><HomepagePrayer key={item ? JSON.stringify(item) : "empty"} locale={locale} initialItem={item} initialCount={count} showHeading={false}/></HomepageBlock>;
}
async function HomeNews({ locale }: { locale: Locale }) {
  const news = await getPublicNewsList().catch(() => null);
  if (!news) return <SectionError locale={locale}/>;
  const featured = news.filter(item => item.featured).sort((a, b) => Number(Boolean(b.pinnedUntil)) - Number(Boolean(a.pinnedUntil))).slice(0, 3);
  return <div className="news-grid">{featured.map((item, index) => {
    const copy = contentCopy(item, locale);
    return <article key={item.id} className={index === 0 ? "featured-news" : ""}>{item.imageUrl && <HomepageResponsiveImage src={item.imageUrl} alt={copy.imageAlt} width={900} height={506} sizes={index > 0 ? "(max-width: 700px) calc(100vw - 40px), (max-width: 1400px) calc(30vw - 60px), 360px" : "(max-width: 700px) calc(100vw - 40px), (max-width: 1400px) calc(30vw - 30px), 390px"} className="news-cover"/>}<span>{item.urgent ? `${translate("Ważne", locale)} · ` : ""}{translate(item.category, locale)}</span><h3>{copy.title}</h3><p>{copy.excerpt}</p><time dateTime={item.publishAt || undefined}>{formatNewsDate(item, locale)}</time><Link href={`/aktualnosci/${item.slug}`} aria-label={`${translate("Czytaj", locale)}: ${copy.title}`}>{translate("Czytaj", locale)} <ArrowRight aria-hidden="true" size={16}/></Link>{!item.translations[locale].title && locale !== (item.defaultLocale ?? "PL") && <small className="translation-fallback">{translate("Treść dostępna w języku domyślnym", locale)}</small>}</article>;
  })}</div>;
}
async function HomeSupport({ locale }: { locale: Locale }) {
  const item = await getHomepageSupport().catch(() => null);
  return item ? <SupportHomepageBlock item={item} locale={locale}/> : null;
}

// Content streams only mount when PublicHomepage's editorial switches allow them.
export function homepageSections(blocks: HomeBlock[], locale: Locale) {
  const sermons = blocks.find(block => block.id === "sermons")!;
  const news = blocks.find(block => block.id === "news")!;
  const prayer = blocks.find(block => block.id === "prayer")!;
  return {
    announcement: homePartVisible(news, "announcement") && <Suspense fallback={null}><Announcement locale={locale}/></Suspense>,
    sermons: homeBlockVisible(sermons) && <Suspense fallback={<section className="sermon-section"><SectionLoading locale={locale}/></section>}><HomeSermons block={sermons} locale={locale}/></Suspense>,
    prayer: homeBlockVisible(prayer) && <Suspense fallback={<SectionLoading locale={locale}/>}><HomePrayer locale={locale} block={prayer}/></Suspense>,
    news: homePartVisible(news, "list") && <Suspense fallback={<SectionLoading locale={locale}/>}><HomeNews locale={locale}/></Suspense>,
    support: <Suspense fallback={null}><HomeSupport locale={locale}/></Suspense>,
  };
}

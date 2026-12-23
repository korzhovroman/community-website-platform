import {getPublishedPage,getPublishedHomePage} from "./site-pages/server";
import { getPublicProfile } from "./profile/server";
import { configuredInstallation } from "./locale-server";
import { resolveArticleCopy } from "./content-locale";
import "server-only";
import {getPublishedPrivacy} from "./privacy/server";
import {resolvePrivacy,privacyPath} from "./privacy/model";
import { getArchivedSermonMetadata } from "./archived-sermon-metadata";
import type { Metadata } from "next";
import type { Locale } from "./news-model";
import { metadataCopy, socialImageVersion } from "./metadata-copy";
import { languageAlternates, siteOrigin } from "./locale-server";
import { localeTag, translate } from "./i18n";
import { homeBlockVisible, homeText } from "./homepage-model";
import { isGatheringId } from "./gathering-data";
import { getCachedHomepage, getPublicEvents } from "./public-content-server";
import { getPublicNews } from "./news-server";
import { getPublicSupport } from "./support-server";
import { supportCopy } from "./support-model";
import { eventCopy } from "./event-model";
import { siteImageSource } from "./site-image-source";

type Details = { title?: string; description?: string; image?: string; imageAlt?: string; article?: boolean };
const ogLocales = { PL: "pl_PL", UA: "uk_UA", EN: "en_GB", DE: "de_DE", ES: "es_ES" };

export async function buildPageMetadata(path: string, locale: Locale, details: Details = {}): Promise<Metadata> {
  const origin = siteOrigin();
  const section = "/" + path.split("/").filter(Boolean)[0];
  const copy = metadataCopy[path]?.[locale] ?? metadataCopy[section]?.[locale] ?? metadataCopy["/"][locale];
  const profile = await getPublicProfile();
  const name = profile?.name ?? (await configuredInstallation()).siteName;
  const title = path === "/" ? profile?.seoTitle || details.title?.trim() || profile?.name || name : details.title?.trim() || copy.title;
  const description = ((path === "/" ? profile?.seoDescription : "") || details.description?.trim() || copy.description).replace(/\s+/g, " ");
  const alternates = await languageAlternates(path, locale);
  const imagePath = `/share-image/${localeTag(locale)}?page=${encodeURIComponent(metadataCopy[path] ? path : section)}&v=${socialImageVersion}`;
  const image = details.image ? { url: new URL(siteImageSource(details.image), origin).href, alt: details.imageAlt || title } : { url: origin + imagePath, width: 1200, height: 630, alt: `${title} — ${metadataCopy["/"][locale].title}` };
  return {
    title, description, alternates,
    openGraph: { type: details.article ? "article" : "website", title, description, url: alternates.canonical, siteName: name, locale: ogLocales[locale], alternateLocale: Object.values(ogLocales).filter(value => value !== ogLocales[locale]), images: [image] },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}

export function unavailablePageMetadata(locale: Locale): Metadata {
  return { title: translate("Nie znaleziono strony", locale), robots: { index: false, follow: false }, alternates: { canonical: null, languages: {} }, openGraph: null, twitter: null };
}

export async function getPageMetadata(path: string, locale: Locale): Promise<Metadata> {
  if (path === privacyPath) {
    const policy = await getPublishedPrivacy().catch(() => null);
    const settings = await configuredInstallation();
    const resolved = policy ? resolvePrivacy(policy,locale,settings.defaultLocale) : null;
    return buildPageMetadata(path,locale,resolved ? {title:resolved.copy.title} : {});
  }
  if (path === "/umow-spotkanie") return { title: translate("Umów spotkanie", locale), description: translate("Prywatna rezerwacja rozmowy z pastorem lub członkiem rady zboru.", locale), alternates: await languageAlternates(path, locale), robots: { index: false, follow: false, nocache: true }, openGraph: null, twitter: null };
  if(path==="/"){const home=await getPublishedHomePage(locale);if(home)return buildPageMetadata(path,locale,{title:home.title,description:home.description});}
  const segments = path.split("/").filter(Boolean);
  if (segments.length === 2 && segments[0] === "kazania") return await getArchivedSermonMetadata(segments[1], locale) ?? unavailablePageMetadata(locale);
  if(segments.length===2&&segments[0]==="strona"){
   const page=await getPublishedPage(segments[1],locale);return page?buildPageMetadata(path,locale,{title:page.title,description:page.description}):unavailablePageMetadata(locale);
  }
  const gathering = segments[0] === "wydarzenia" && segments.length === 2 && isGatheringId(segments[1]);
  if (path === "/o-nas" || path === "/kontakt" || path === "/aktualnosci" || gathering) {
    const id = gathering ? segments[1] : path === "/o-nas" ? "about" : path === "/kontakt" ? "contact" : "social-news";
    const block = (await getCachedHomepage()).find(item => item.id === id);
    if (!block || !homeBlockVisible(block)) return unavailablePageMetadata(locale);
    const title = id === "social-news" ? metadataCopy[path][locale].title : homeText(block, locale, "title");
    return buildPageMetadata(path, locale, { title, ...(gathering ? { description: homeText(block, locale, "summary") || `${title} — ${metadataCopy["/wydarzenia"][locale].description}` } : {}) });
  }
  if (segments.length === 2 && segments[0] === "aktualnosci") {
    const item = await getPublicNews(decodeURIComponent(segments[1]));
    if (!item) return unavailablePageMetadata(locale);
    const {copy}=resolveArticleCopy(item,locale);
    return buildPageMetadata(path, locale, { title: copy.title, description: copy.excerpt || `${copy.title} — ${metadataCopy["/aktualnosci"][locale].description}`, image: item.imageUrl, imageAlt: copy.imageAlt, article: true });
  }
  if (segments.length === 2 && segments[0] === "wesprzyj-nas") {
    const item = (await getPublicSupport().catch(() => null))?.projects.find(project => project.slug === decodeURIComponent(segments[1]));
    if (!item) return unavailablePageMetadata(locale);
    const { copy } = supportCopy(item, locale);
    return buildPageMetadata(path, locale, { title: copy.title, description: copy.excerpt || `${copy.title} — ${metadataCopy["/wesprzyj-nas"][locale].description}`, image: item.imageUrl, imageAlt: copy.imageAlt });
  }
  if (segments.length === 2 && segments[0] === "wydarzenia") {
    const item = (await getPublicEvents()).find(event => event.slug === decodeURIComponent(segments[1]));
    if (!item) return unavailablePageMetadata(locale);
    const copy = eventCopy(item, locale);
    return buildPageMetadata(path, locale, { title: copy.title, description: copy.summary || `${copy.title} — ${metadataCopy["/wydarzenia"][locale].description}`, image: item.imageUrl, imageAlt: copy.imageAlt });
  }
  return metadataCopy[path] ? buildPageMetadata(path, locale) : unavailablePageMetadata(locale);
}

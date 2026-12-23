import {listPublishedPages} from "./site-pages/server";
import type { MetadataRoute } from "next";
import { getCachedHomepage, getPublicEvents, getPublicNewsList } from "./public-content-server";
import { getPublicSupport } from "./support-server";
import { homeBlockVisible } from "./homepage-model";
import { isGatheringId } from "./gathering-data";
import { localizedHref } from "./locale-routing";
import { localeTag } from "./i18n";
import { configuredInstallation, siteOrigin } from "./locale-server";
import { archivedSermons } from "./archived-sermon-data";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [blocks, news, events, support] = await Promise.all([getCachedHomepage(), getPublicNewsList(), getPublicEvents(), getPublicSupport()]);
  const paths = new Set(["/", "/wydarzenia", "/kazania", "/polityka-prywatnosci", "/wesprzyj-nas"]);
  for(const page of await listPublishedPages())paths.add(`/strona/${page.slug}`);
  for (const item of archivedSermons) paths.add(`/kazania/${item.slug}`);
  for (const [id, path] of [["about", "/o-nas"], ["contact", "/kontakt"], ["social-news", "/aktualnosci"]]) {
    const block = blocks.find(item => item.id === id);
    if (block && homeBlockVisible(block)) paths.add(path);
  }
  for (const block of blocks) if (isGatheringId(block.id) && homeBlockVisible(block)) paths.add(`/wydarzenia/${block.id}`);
  for (const item of news) paths.add(`/aktualnosci/${encodeURIComponent(item.slug)}`);
  for (const item of events) if (!isGatheringId(item.slug)) paths.add(`/wydarzenia/${encodeURIComponent(item.slug)}`);
  for (const item of support.projects) if (item.slug) paths.add(`/wesprzyj-nas/${encodeURIComponent(item.slug)}`);
  const origin = siteOrigin();
  const settings = await configuredInstallation();
  return [...paths].flatMap(path => {
    const languages = Object.fromEntries(settings.siteLanguages.map(locale => [localeTag(locale), origin + localizedHref(path, locale)]));
    return Object.values(languages).map(url => ({ url, alternates: { languages: { ...languages, "x-default": origin + localizedHref(path, settings.defaultLocale) } } }));
  });
}

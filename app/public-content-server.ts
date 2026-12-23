import { getPublicProfile } from "./profile/server";
import { profilePublicBlock } from "./profile/public-block";
import { configuredInstallation } from "./locale-server";
import { siteImageSource } from "./site-image-source";
import { responsiveBodyImages } from "./site-image";
import "server-only";
import { isGatheringId } from "./gathering-data";
import { cache } from "react";
import { defaultHomeBlock, defaultHomeBlocks, homeDefinitions, homeBlockVisible, homePartVisible, validateHomeBlock, type HomeBlock } from "./homepage-model";
import { mapItem, type StoredItem } from "./news-data";
import { mapEvent, type StoredEvent } from "./event-data";
import { expandEventOccurrences, eventIsUpcoming } from "./event-model";
import { sermonDto, type StoredSermon } from "./sermons-server";
import { weeklyPrayerDto, type StoredWeeklyPrayer } from "./weekly-prayer-server";
import { warsawToday } from "./weekly-prayer-model";
import { publicRows } from "./public-cache";

export const getCachedHomepage = cache(async () => {
  const { defaultLocale } = await configuredInstallation();
  const rows = await publicRows<{ id: HomeBlock["id"]; published: HomeBlock }>("homepage", "homepage_blocks?select=id,published&published=not.is.null");
  return [...defaultHomeBlocks(), ...rows.filter(row => isGatheringId(row.id) && !homeDefinitions.some(item => item.id === row.id)).map(row => validateHomeBlock(row.published))].map(block => {
    const stored = rows.find(row => row.id === block.id)?.published;
    return { ...(stored ? validateHomeBlock(stored) : block), defaultLocale };
  });
});

export const getPublicFooter = cache(async () => {
  const { defaultLocale } = await configuredInstallation();
  const [settings] = await publicRows<{ id: string; enabled: boolean | null; parts: HomeBlock["parts"] | null }>("homepage", "homepage_blocks?id=eq.footer&select=id,enabled:published->enabled,parts:published->parts&published=not.is.null");
  const original = defaultHomeBlocks().find(block => block.id === "footer")!;
  const configured = settings ? validateHomeBlock({ ...original, enabled: settings.enabled ?? true, parts: settings.parts ?? {} }) : original;
  if (!homeBlockVisible(configured)) return null;
  if (!settings) return { ...configured, defaultLocale };
  const rows = await publicRows<{ id: string; published: HomeBlock }>("homepage", "homepage_blocks?id=eq.footer&select=id,published&published=not.is.null");
  const stored = rows.find(row => row.id === "footer")?.published;
  const block = stored ? validateHomeBlock(stored) : configured;
  return homeBlockVisible(block) ? { ...block, defaultLocale } : null;
});

// Read switches first: disabled block content never crosses the database boundary.
export const getHomepageForRender = cache(async () => {
  const { defaultLocale } = await configuredInstallation();
  const profile = await getPublicProfile();
  const settings = await publicRows<{ id: HomeBlock["id"]; enabled: boolean | null; parts: HomeBlock["parts"] | null }>("homepage", "homepage_blocks?select=id,enabled:published->enabled,parts:published->parts&published=not.is.null");
  const defaults = [...defaultHomeBlocks(), ...settings.filter(row => isGatheringId(row.id) && !homeDefinitions.some(item => item.id === row.id)).map(row => defaultHomeBlock(row.id))].map(block => {
    const stored = settings.find(row => row.id === block.id);
    return stored ? validateHomeBlock({ ...block, enabled: stored.enabled ?? true, parts: stored.parts ?? {} }) : block;
  });
  const events = defaults.find(block => block.id === "events")!;
  const active = defaults.filter(block => !["contact", "footer", "about", "social-news"].includes(block.id) && homeBlockVisible(block) && (!isGatheringId(block.id) || homePartVisible(events, "list")));
  const ids = new Set(active.map(block => block.id));
  const rows = ids.size ? await publicRows<{ id: HomeBlock["id"]; published: HomeBlock }>("homepage", `homepage_blocks?select=id,published&published=not.is.null&id=in.(${[...ids].join(",")})`) : [];
  return defaults.map(block => {
    if (!ids.has(block.id)) return { ...block, enabled: false };
    const stored = rows.find(row => row.id === block.id)?.published;
    return profilePublicBlock({ ...(stored ? validateHomeBlock(stored) : block), defaultLocale }, profile);
  });
});

// Evaluate time-based visibility AFTER reading the cached snapshot. A warm
// cache must never extend publish/unpublish, urgent or pinned deadlines.
export const getPublicNewsList = cache(async () => {
  const { defaultLocale } = await configuredInstallation();
  const rows = await publicRows<StoredItem>("news", "news_items?select=id,slug,category,date_label,status,audience,featured,urgent,publish_at,unpublish_at,pinned_until,urgent_until,archived,image_url,image_credit,image_rights_confirmed,news_translations(locale,title,excerpt,image_alt,translation_status)&status=eq.Opublikowane&audience=eq.publiczne&archived=eq.false&order=updated_at.desc");
  const now = Date.now();
  return rows.map(mapItem).map(item => ({ ...item, defaultLocale, imageUrl: siteImageSource(item.imageUrl) })).filter(item => item.status === "Opublikowane" && (!item.publishAt || Date.parse(item.publishAt) <= now) && (!item.unpublishAt || Date.parse(item.unpublishAt) > now));
});

export const getPublicEvents = cache(async () => {
  const { defaultLocale } = await configuredInstallation();
  const rows = await publicRows<StoredEvent>("events", "event_items?select=*,event_translations(locale,title,summary,description,image_alt,translation_status)&status=eq.Opublikowane&audience=eq.publiczne&archived=eq.false&order=starts_at.asc");
  return rows.flatMap(row => {
    const item = { ...mapEvent(row), defaultLocale };
    for (const copy of Object.values(item.translations)) copy.description = responsiveBodyImages(copy.description, "(max-width: 730px) calc(100vw - 40px), (max-width: 1023px) 690px, 740px");
    return expandEventOccurrences(item);
  }).sort((a, b) => Date.parse(a.startsAt) - Date.parse(b.startsAt));
});
export async function getHomepageEvents() {
  const now = Date.now();
  return (await getPublicEvents()).filter(item => item.featured && eventIsUpcoming(item, now)).slice(0, 3);
}

export async function getPublicSermons(limit = 1000) {
  const count = Math.min(1000, Math.max(1, Math.trunc(limit)));
  const rows = await publicRows<StoredSermon>("sermons", `sermons?select=*&status=eq.Opublikowane&order=preached_on.desc,created_at.desc&limit=${count}`);
  return rows.map(sermonDto);
}

export async function getCurrentPrayer() {
  // The date is part of the key: a long-lived process cannot reuse yesterday's
  // prayer after midnight in Warsaw, including daylight saving transitions.
  const today = warsawToday();
  const rows = await publicRows<StoredWeeklyPrayer>("weekly-prayers", `weekly_prayers?select=id,starts_on,ends_on,status,translations,image_url,image_alt,image_position&status=eq.Opublikowane&starts_on=lte.${today}&ends_on=gte.${today}&order=starts_on.desc,created_at.desc&limit=1`);
  return rows[0] ? { ...weeklyPrayerDto(rows[0]), defaultLocale: (await configuredInstallation()).defaultLocale } : null;
}

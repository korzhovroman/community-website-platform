import {CustomPage} from "../../site-pages/public";
import { isGatheringId } from "../../gathering-data";
import { AboutPage } from "../../about-public";
import { SocialNewsPage } from "../../social-news-public";
import { homeBlockVisible } from "../../homepage-model";
import { ContactPage } from "../../contact-public";
import { gatherings, GatheringDetail } from "../../gatherings";
import { LegalPage } from "../../legal-public";
import { getPublicSupport } from "../../support-server";
import { SupportPage } from "../../support-public";
import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import Home from "../../page";
import { NewsArticle } from "../../news-article";
import { getPublicNews } from "../../news-server";
import { EventsPage, EventDetailPage } from "../../events-lazy";
import { PublicHeader, PublicFooter } from "../../public-layout";
import { SermonLibrary } from "../../sermon-library";
import { getPublicSermons, getPublicEvents, getCachedHomepage } from "../../public-content-server";
import AppointmentPage from "../../appointment-lazy";
import { configuredInstallation } from "../../locale-server";
import { pathLocale } from "../../locale-routing";
import { getPageMetadata } from "../../page-metadata";
import { translate } from "../../i18n";
import { linkedSermonPreacher, linkedSermonSeries } from "../../sermon-link";
import { ArchivedSermonPage } from "../../archived-sermon-public";
import { findArchivedSermon } from "../../archived-sermon-data";

type Props = { params: Promise<{ lang: string; path?: string[] }>; searchParams: Promise<{ status?: string; page?: string; sermon?: string | string[]; preacher?: string | string[]; series?: string | string[] }> };
export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, path = [] } = await params;
  const locale = pathLocale("/" + lang);
  if (!locale) return {};
  const route = "/" + path.map(encodeURIComponent).join("/");
  return getPageMetadata(route, locale);
}

export default async function LocalizedPage({ params, searchParams }: Props) {
  const { lang, path = [] } = await params;
  const locale = pathLocale("/" + lang);
  if (!locale || !(await configuredInstallation()).siteLanguages.includes(locale)) notFound();
  const route = path.join("/");
  if (path[0] === "redakcja") redirect("/redakcja");
  if (!route) return <Home/>;
  if(path[0]==="strona"&&path.length===2)return <CustomPage slug={path[1]}/>;
  if (route === "polityka-prywatnosci") return <LegalPage kind="privacy" locale={locale}/>;
  if (route === "kontakt/wesprzyj-nas") redirect(`/${lang}/wesprzyj-nas`);
  if (path[0] === "wesprzyj-nas" && path.length <= 2) {
    const data = await getPublicSupport().catch(() => null);
    if (path.length === 2) {
      if (!data) return <SupportPage general={null} projects={[]} unavailable locale={locale}/>;
      const item = data.projects.find(project => project.slug === path[1]);
      if (!item) notFound();
      return <SupportPage {...data} item={item} locale={locale}/>;
    }
    const query = await searchParams;
    return <SupportPage general={data?.general ?? null} projects={data?.projects ?? []} unavailable={!data} locale={locale} status={query.status} page={Number(query.page || 1)}/>;
  }
  if (route === "kontakt") {
    const block = (await getCachedHomepage()).find(item => item.id === "contact")!;
    if (!homeBlockVisible(block)) notFound();
    return <ContactPage block={block} locale={locale}/>;
  }
  if (path[0] === "wydarzenia" && path.length === 2) {
    const gathering = gatherings.find(item => item.slug === path[1]);
    if (gathering || isGatheringId(path[1])) {
      const block = (await getCachedHomepage()).find(item => item.id === path[1]);
      if (!block || !homeBlockVisible(block)) notFound();
      return <GatheringDetail item={gathering} block={block} locale={locale}/>;
    }
  }
  if (route === "o-nas" || route === "aktualnosci") {
    const blocks = await getCachedHomepage();
    const block = blocks.find(item => item.id === (route === "o-nas" ? "about" : "social-news"))!;
    if (!homeBlockVisible(block)) notFound();
    return route === "o-nas" ? <AboutPage block={block} locale={locale}/> : <SocialNewsPage block={block} locale={locale} fallback={blocks.find(item => item.id === "footer")}/>;
  }
  if (route === "wydarzenia") return <EventsPage initialItems={await getPublicEvents().catch(() => undefined)}/>;
  if (route === "umow-spotkanie") return <AppointmentPage/>;
  if (route === "kazania") {
    const items = await getPublicSermons().catch(() => null);
    const query = await searchParams;
    const selected = items?.find(item => item.id === query.sermon);
    const preacher = linkedSermonPreacher(items, query.preacher);
    const series = linkedSermonSeries(items, query.series);
    return <div className="site-shell"><PublicHeader/><main>{items ? <SermonLibrary initialItems={items} initialSelectedId={selected?.id} initialPreacher={preacher} initialSeries={series}/> : <div className="sermon-section"><h1>{translate("Kazania", locale)}</h1><p role="alert">{translate("Nie udało się pobrać kazań. Odśwież stronę.", locale)}</p></div>}</main><PublicFooter/></div>;
  }
  if (path[0] === "kazania" && path.length === 2) {
    const item = findArchivedSermon(path[1]);
    if (!item) notFound();
    return <ArchivedSermonPage item={item} locale={locale}/>;
  }
  if (path[0] === "aktualnosci" && path.length === 2) {
    const item = await getPublicNews(path[1]);
    if (!item) notFound();
    return <NewsArticle item={item}/>;
  }
  if (path[0] === "wydarzenia" && path.length === 2) return <EventDetailPage slug={path[1]} initialItems={await getPublicEvents().catch(() => undefined)}/>;
  notFound();
}

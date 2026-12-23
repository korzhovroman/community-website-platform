import { isGatheringId } from "../../gathering-data";
import { notFound } from "next/navigation";
import { getCachedHomepage } from "../../public-content-server";
import { homeBlockVisible } from "../../homepage-model";
import { gatherings, GatheringDetail } from "../../gatherings";
import { serverLocale } from "../../locale-server";
import { getPublicEvents } from "../../public-content-server";
import { EventDetailPage } from "../../events-public";
import { getPageMetadata } from "../../page-metadata";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return getPageMetadata(`/wydarzenia/${encodeURIComponent(slug)}`, await serverLocale());
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const gathering = gatherings.find(item => item.slug === slug);
  if (gathering || isGatheringId(slug)) {
    const block = (await getCachedHomepage()).find(item => item.id === slug);
    if (!block || !homeBlockVisible(block)) notFound();
    return <GatheringDetail item={gathering} block={block} locale={await serverLocale()}/>;
  }
  return <EventDetailPage slug={slug} initialItems={await getPublicEvents().catch(() => undefined)}/>;
}

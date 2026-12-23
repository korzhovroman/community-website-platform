import { ContactChannels } from "./contact-channels";
import { HomepageResponsiveImage } from "./homepage-responsive-image";
import { ArrowLeft } from "lucide-react";
import Link from "./localized-link";
import { PublicFooter, PublicHeader } from "./public-layout";
import { translate } from "./i18n";
import { defaultHomeBlock, homeBlockVisible, homeImage, homePartVisible, homeText, type HomeBlock } from "./homepage-model";
import { gatheringSeeds, gallerySlots, isGatheringId } from "./gathering-data";
import type { Locale } from "./news-model";

export const gatherings = gatheringSeeds;

function GatheringPhoto({ block, slot, locale, cover = false }: { block: HomeBlock; slot: string; locale: Locale; cover?: boolean }) {
  const image = homeImage(block, slot, locale);
  const alt = homeText(block, locale, `${slot}Alt`);
  const sizes = cover ? "(max-width: 700px) calc(100vw - 40px), (max-width: 1100px) calc((90vw - 24px) / 2), (max-width: 1400px) calc((90vw - 48px) / 3), 404px" : "(max-width: 700px) calc(100vw - 40px), (max-width: 860px) calc((100vw - 60px) / 2), 400px";
  return <><HomepageResponsiveImage src={image.url} alt={alt} width={960} height={640} sizes={sizes}/>{image.credit && <small className="gathering-credit">{image.credit}</small>}</>;
}

export function GatheringsGrid({ locale, blocks }: { locale: Locale; blocks?: HomeBlock[] }) {
  return <div className="gatherings-grid">{[...gatherings.map(item => blocks?.find(block => block.id === item.slug) ?? defaultHomeBlock(item.slug)), ...(blocks ?? []).filter(block => isGatheringId(block.id) && !gatherings.some(item => item.slug === block.id))].map(block => {
    if (!homeBlockVisible(block)) return null;
    return <Link key={block.id} className="gathering-card" aria-label={homeText(block, locale, "title")} aria-description={homePartVisible(block, "description") ? homeText(block, locale, "summary") : undefined} href={`/wydarzenia/${block.id}`}>
      {homePartVisible(block, "photo1") && <div className="gathering-card-cover"><GatheringPhoto block={block} slot="photo1" locale={locale} cover/></div>}
      <div className="gathering-card-content">{homePartVisible(block, "heading") && <h3>{homeText(block, locale, "title")}</h3>}</div>
    </Link>;
  })}</div>;
}

export function GatheringContent({ block, locale }: { block: HomeBlock; locale: Locale }) {
  const seen = new Set([homeImage(block, "photo1", locale).url]);
  const photos = gallerySlots.slice(1).filter(slot => {
    if (!homePartVisible(block, slot)) return false;
    const { url } = homeImage(block, slot, locale);
    if (seen.has(url)) return false;
    seen.add(url);
    return true;
  });
  return <article className="gathering-content">
    {homePartVisible(block, "heading") && <><p className="eyebrow">{translate("Wydarzenia", locale)}</p><h1>{homeText(block, locale, "title")}</h1></>}
    {homePartVisible(block, "description") && <><p className="event-lead home-lines">{homeText(block, locale, "summary")}</p><div className="article-body home-lines">{homeText(block, locale, "description")}</div></>}
    <ContactChannels block={block} locale={locale}/>
    {photos.length > 0 && <div className="gathering-gallery">{photos.map(slot => <figure key={slot}><a href={homeImage(block, slot, locale).url} target="_blank" rel="noreferrer" aria-label={homeText(block, locale, `${slot}Alt`)}><GatheringPhoto block={block} slot={slot} locale={locale}/></a></figure>)}</div>}
  </article>;
}

export function GatheringDetail({ item, locale, block = defaultHomeBlock(item!.slug) }: { item?: typeof gatherings[number]; locale: Locale; block?: HomeBlock }) {
  return <div className="site-shell"><PublicHeader/><main className="event-detail gathering-detail">
    <Link className="article-back" href="/#events"><ArrowLeft/>{translate("Wydarzenia", locale)}</Link>
    <GatheringContent block={block} locale={locale}/>
  </main><PublicFooter/></div>;
}

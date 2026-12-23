import { homePartVisible, homeText, type HomeBlock } from "./homepage-model";
import type { Locale } from "./news-model";
import { responsiveBodyImages } from "./site-image";
import { sanitizeNewsBody } from "./rich-text";
import { PublicHeader, PublicFooter } from "./public-layout";

export function AboutContent({ block, locale }: { block: HomeBlock; locale: Locale }) {
  if (!homePartVisible(block, "content")) return null;
  return <article className="about-content"><h1>{homeText(block, locale, "title")}</h1><div className="article-body" dangerouslySetInnerHTML={{ __html: responsiveBodyImages(sanitizeNewsBody(homeText(block, locale, "body")), "(max-width: 600px) calc(100vw - 40px), (max-width: 728px) calc(100vw - 48px), (max-width: 1023px) 680px, 740px") }}/></article>;
}
export function AboutPage({ block, locale }: { block: HomeBlock; locale: Locale }) {
  return <div className="site-shell"><PublicHeader/><main className="editorial-page"><AboutContent block={block} locale={locale}/></main><PublicFooter/></div>;
}

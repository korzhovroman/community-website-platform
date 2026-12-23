import { homeText } from "./homepage-copy";
import { homePartVisible } from "./homepage-visibility";
import type { HomeBlock } from "./homepage-model";
import type { Locale } from "./news-model";
export function HomeSermonHeading({ block, locale, title }: { block: HomeBlock; locale: Locale; title?: string }) {
  if (!homePartVisible(block, "heading") && !homePartVisible(block, "quote")) return null;
  return <div className="section-heading-row">{homePartVisible(block, "heading") && <div><p className="eyebrow">{homeText(block, locale, "eyebrow")}</p><h2>{title || homeText(block, locale, "emptyTitle")}</h2></div>}{homePartVisible(block, "quote") && <blockquote>{homeText(block, locale, "quote")}</blockquote>}</div>;
}

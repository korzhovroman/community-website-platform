import { homePartVisible, homeText, type HomeBlock } from "./homepage-model";
import type { Locale } from "./news-model";
import { SocialIcon } from "./social-icon";
import { PublicHeader, PublicFooter } from "./public-layout";

const profiles = [{ name: "facebook", label: "Facebook" }, { name: "instagram", label: "Instagram" }, { name: "youtube", label: "YouTube" }] as const;
export function SocialNewsContent({ block, locale, fallback }: { block: HomeBlock; locale: Locale; fallback?: HomeBlock }) {
  if (!homePartVisible(block, "content")) return null;
  return <section className="social-news-content"><h1>{homeText(block, locale, "title")}</h1><div className="social-news-links">{profiles.map(profile => {
    const href = homeText(block, locale, `${profile.name}Url`) || (fallback ? homeText(fallback, locale, `${profile.name}Url`) : "");
    const content = <><SocialIcon name={profile.name}/><span>{profile.label}</span></>;
    return href ? <a key={profile.name} href={href} target="_blank" rel="noopener noreferrer">{content}</a> : <span key={profile.name} className="social-news-unavailable" aria-disabled="true">{content}</span>;
  })}</div></section>;
}
export function SocialNewsPage(props: Parameters<typeof SocialNewsContent>[0]) {
  return <div className="site-shell"><PublicHeader/><main className="editorial-page"><SocialNewsContent {...props}/></main><PublicFooter/></div>;
}

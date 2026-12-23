import { homeBlockVisible, homePartVisible, homeText, type HomeBlock } from "./homepage-model";
import { localizedHref } from "./locale-routing";
import { siteOrigin } from "./locale-server";
import { profileLogoUrl, type CommunityProfile } from "./profile/model";
import type { Locale } from "./news-model";
export function churchSchema(footer: HomeBlock | null, locale: Locale, origin = siteOrigin(), profile: CommunityProfile | null = null) {
  const visible = footer && homeBlockVisible(footer) ? footer : null;
  const text = (key: string) => visible ? homeText(visible, locale, key).replace(/\s+/g, " ").trim() : "";
  const name = profile?.name ?? (visible && homePartVisible(visible, "brand") ? text("brandTitle") : "Community");
  const contact = profile ? { telephone: profile.phone, email: profile.email } : visible && homePartVisible(visible, "contact") ? { telephone: text("phone"), email: text("email") } : {};
  const address = profile ? profile.address : visible && homePartVisible(visible, "visit") ? text("address") : "";
  const logo = profileLogoUrl(profile?.logoId);
  const churchId = `${origin}/#church`;
  return { "@context": "https://schema.org", "@graph": [
    { "@type": "Church", "@id": churchId, name, url: origin + localizedHref("/", locale), ...(address ? { address: { "@type": "PostalAddress", streetAddress: address } } : {}), ...(logo ? { logo: origin + logo } : {}), ...(profile?.socialLinks.length ? { sameAs: profile.socialLinks.map(link => link.url) } : {}) },
    { "@type": "Organization", "@id": `${origin}/#organization`, name, url: origin + localizedHref("/", locale), location: { "@id": churchId }, ...Object.fromEntries(Object.entries(contact).filter(([, value]) => value)) },
  ] };
}
export function ChurchSchema({ footer, locale, profile = null }: { footer: HomeBlock | null; locale: Locale; profile?: CommunityProfile | null }) {
  const json = JSON.stringify(churchSchema(footer, locale, siteOrigin(), profile)).replace(/[<>&\u2028\u2029]/g, character => `\\u${character.charCodeAt(0).toString(16).padStart(4, "0")}`);
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }}/>;
}

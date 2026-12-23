import { SocialIcon } from "./social-icon";
import { MessengerIcon } from "./messenger-icon";
import { ExternalLink, Mail, MapPin, Phone } from "lucide-react";
import { contactChannels, contactHref, socialContactChannels } from "./contact-channels-model";
import { homeText } from "./homepage-copy";
import { homePartVisible } from "./homepage-visibility";
import { translate } from "./i18n";
import type { HomeBlock } from "./homepage-model";
import type { Locale } from "./news-model";

export function ContactChannels({ block, locale, socialOnly = false }: { block: HomeBlock; locale: Locale; socialOnly?: boolean }) {
  if (!homePartVisible(block, socialOnly ? "socials" : "contact")) return null;
  const links = (socialOnly ? socialContactChannels : contactChannels).flatMap(channel => {
    const value = homeText(block, locale, channel.field);
    const href = contactHref(channel, value);
    return href && homePartVisible(block, `contact-${channel.key}`) ? [{ channel, value, href }] : [];
  });
  if (!links.length) return null;
  return <section className="direct-contact" aria-label={homeText(block, locale, socialOnly ? "socialTitle" : "contactLabel")}>
    <h2>{homeText(block, locale, socialOnly ? "socialTitle" : "contactLabel")}</h2>
    {!socialOnly && homeText(block, locale, "contactName") && <p className="contact-person">{homeText(block, locale, "contactName")}</p>}
    <div className="contact-channels">{links.map(({ channel, value, href }) => {
      const Icon = channel.kind === "phone" ? Phone : channel.kind === "email" ? Mail : channel.kind === "address" ? MapPin : ExternalLink;
      const external = href.startsWith("https://");
      return <a key={channel.key} className="contact-channel" href={href} target={external ? "_blank" : undefined} rel={external ? "noreferrer" : undefined}>{channel.key === "whatsapp" || channel.key === "telegram" ? <MessengerIcon name={channel.key}/> : channel.key === "facebook" || channel.key === "instagram" || channel.key === "youtube" ? <SocialIcon name={channel.key}/> : <Icon size={20}/>}<span><strong>{translate(channel.label, locale)}</strong><small className="home-lines">{value}</small></span></a>;
    })}</div>
  </section>;
}

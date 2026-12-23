"use client";
/* eslint-disable @next/next/no-img-element -- profile logo route checks live publication before serving */
import {useSiteDesign} from "./design/context";
import {DesignFooter} from "./design/footer";
import { useCommunityProfile } from "./profile/context";
import { ProfileSocials } from "./profile/socials";
import { profileLogoUrl } from "./profile/model";
import { SocialIcon } from "./social-icon";
import { createContext, useContext } from "react";
import { HomepageResponsiveImage } from "./homepage-responsive-image";
import { MessengerIcon } from "./messenger-icon";
import { contactChannels, contactHref } from "./contact-channels-model";
import Link from "./localized-link";
import { useLocale } from "./locale-provider";
import { defaultFooterBlock, footerDefinition, footerLinkAllowed } from "./footer-model";
import { homeBlockVisible, homePartVisible } from "./homepage-visibility";
import { homeText, twoLineText } from "./homepage-copy";
import { resolveHomeImage } from "./homepage-image";
import type { HomeBlock } from "./homepage-model";

const FooterContext = createContext<HomeBlock | null | undefined>(undefined);
export function FooterProvider({ block, children }: { block: HomeBlock | null; children: React.ReactNode }) {
  return <FooterContext.Provider value={block}>{children}</FooterContext.Provider>;
}
export function FooterSocials({ block = defaultFooterBlock() }: { block?: HomeBlock } = {}) {
  const { locale, t } = useLocale();
  const icons = [
    { name: "WhatsApp", key: "contactWhatsapp", graphic: null },
    { name: "Telegram", key: "contactTelegram", graphic: null },
    { name: "Facebook", key: "facebookUrl", graphic: <SocialIcon name="facebook"/> },
    { name: "Instagram", key: "instagramUrl", graphic: <SocialIcon name="instagram"/> },
    { name: "YouTube", key: "youtubeUrl", graphic: <SocialIcon name="youtube"/> },
  ];
  return <ul className="footer-socials" aria-label={t("Media społecznościowe")}>{icons.map(({ name, key, graphic }) => {
    const messenger = key === "contactWhatsapp" ? "whatsapp" : key === "contactTelegram" ? "telegram" : null;
    const value = homeText(block, locale, key);
    const href = messenger ? contactHref(contactChannels.find(channel => channel.key === messenger)!, value) ?? "" : value;
    if (messenger && (!href || !homePartVisible(block, messenger))) return null;
    const icon = messenger ? <MessengerIcon name={messenger}/> : graphic;
    return <li key={key}>{footerLinkAllowed(href) ? <a className="footer-social-icon" href={href} aria-label={name} title={name} target="_blank" rel="noreferrer">{icon}</a> : <span className="footer-social-icon" role="img" aria-label={name} title={name}>{icon}</span>}</li>;
  })}</ul>;
}
export function PublicFooter({ block: supplied }: { block?: HomeBlock } = {}) {
  const design=useSiteDesign();
  const published = useContext(FooterContext);
  const profile = useCommunityProfile();
  const { locale } = useLocale();
  const block = supplied ?? (published === undefined ? defaultFooterBlock() : published);
  if(design)return <DesignFooter design={design} legacy={block??null} socials={<FooterSocials block={block??undefined}/>}/>;
  if (!block || !homeBlockVisible(block)) return null;
  const values: Record<string, string> | null = profile ? { brandTitle: profile.name, brandDescription: "", logoAlt: profile.name, address: profile.address, schedule: profile.worshipTimes, phone: profile.phone, email: profile.email } : null;
  const text = (key: string) => values && key in values ? values[key] : homeText(block, locale, key);
  const show = (part: string) => homePartVisible(block, part);
  const logo = profile ? { url: "/images/logo.png", credit: "" } : resolveHomeImage(block, "logo", locale, footerDefinition.imageSlots[0].source);
  const phone = text("phone").replace(/[^+0-9]/g, "");
  const publishedLogo = profileLogoUrl(profile?.logoId);
  const footerBrand = <>{publishedLogo ? <img src={publishedLogo} alt={text("logoAlt")} width={50} height={50}/> : <HomepageResponsiveImage src={logo.url} alt={text("logoAlt")} width={50} height={50} sizes="50px"/>}<span className="brand-copy"><strong>{text("brandTitle")}</strong><small className="home-lines">{text("brandDescription")}</small></span></>;
  return <footer id="contact">
    {(show("brand") || show("tagline") || show("socials")) && <div className="footer-lead">{show("brand") && <>{footerLinkAllowed(text("brandHref")) ? <Link className="brand" href={text("brandHref")}>{footerBrand}</Link> : <div className="brand">{footerBrand}</div>}{logo.credit && <small>{logo.credit}</small>}</>}{show("tagline") && <p className="home-lines">{twoLineText(text("tagline"))}</p>}{show("socials") && (profile ? <ProfileSocials/> : <FooterSocials block={block}/>)}</div>}
    {show("visit") && <div><h3>{text("visitTitle")}</h3><p className="home-lines">{text("address")}</p><p>{text("schedule")}</p></div>}
    {show("contact") && <div><h3>{text("contactTitle")}</h3>{text("phone") && <a href={`tel:${profile ? phone : phone.startsWith("+") ? phone : `+48${phone}`}`}>{text("phone")}</a>}{text("email") && <a href={`mailto:${text("email")}`}>{text("email")}</a>}</div>}
    {show("links") && <div><h3>{text("informationTitle")}</h3>{footerLinkAllowed(text("privacyHref")) && <Link href={text("privacyHref")}>{text("privacyLabel")}</Link>}</div>}
  </footer>;
}

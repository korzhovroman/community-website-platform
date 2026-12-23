"use client";
import { useCommunityProfile } from "./profile/context";
import { ProfileSocials } from "./profile/socials";
import { ContactChannels } from "./contact-channels";
import { churchDirectionsUrl } from "./church-directions";
import { ArrowRight, Mail, MapPin, Phone } from "lucide-react";
import Link from "./localized-link";
import { PublicFooter, PublicHeader } from "./public-layout";
import { defaultHomeBlock, homePartVisible, homeText, type HomeBlock } from "./homepage-model";
import type { Locale } from "./news-model";

export function ContactContent({ block, locale }: { block: HomeBlock; locale: Locale }) {
  const profile = useCommunityProfile();
  const values: Record<string, string> | null = profile ? { phone: profile.phone, email: profile.email, address: profile.address, city: "", schedule: profile.worshipTimes } : null;
  const text = (key: string) => values && key in values ? values[key] : homeText(block, locale, key);
  const phone = text("phone").replace(/[^+0-9]/g, "");
  return <div className="contact-content">
    {homePartVisible(block, "heading") && <header><p className="eyebrow">{text("eyebrow")}</p><h1>{text("title")}</h1></header>}
    <div className="contact-grid">{homePartVisible(block, "details") && <section><h2>{text("contactTitle")}</h2>{text("phone") && <a href={`tel:${profile ? phone : phone.startsWith("+") ? phone : `+48${phone}`}`}><Phone aria-hidden="true" />{text("phone")}</a>}{text("email") && <a href={`mailto:${text("email")}`}><Mail aria-hidden="true" />{text("email")}</a>}{homePartVisible(block, "appointment") && <Link className="text-link" href="/umow-spotkanie">{text("appointmentLabel")} <ArrowRight aria-hidden="true" /></Link>}</section>}
      {homePartVisible(block, "visit") && <section><h2>{text("visitTitle")}</h2><p><MapPin aria-hidden="true" /><span className="profile-contact-address">{[text("address"), text("city")].filter(Boolean).join(", ")}</span></p><p>{text("schedule")}</p>{!profile && homePartVisible(block, "directions") && <a className="text-link" href={churchDirectionsUrl} target="_blank" rel="noreferrer">{text("directionsLabel")} <ArrowRight aria-hidden="true" /></a>}</section>}</div>
    {profile ? <ProfileSocials/> : <ContactChannels block={block} locale={locale} socialOnly/>}
  </div>;
}

export function ContactPage({ block = defaultHomeBlock("contact"), locale = "PL" }: { block?: HomeBlock; locale?: Locale } = {}) {
  return <div className="site-shell"><PublicHeader/><main className="events-page contact-page"><ContactContent block={block} locale={locale}/></main><PublicFooter/></div>;
}

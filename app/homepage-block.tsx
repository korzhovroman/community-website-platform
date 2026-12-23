import { twoLineText } from "./homepage-copy";
import { PublicFooter } from "./public-footer";
import { GatheringContent } from "./gatherings";
import { ContactContent } from "./contact-public";
import { isGatheringId } from "./gathering-data";
import { HomepageResponsiveImage } from "./homepage-responsive-image";
import { HomeSermonHeading } from "./homepage-heading";
import { HomepageNewsletterForm } from "./homepage-newsletter-form";
import type { ReactNode } from "react";
import { ArrowRight as ArrowRightIcon, Bus as BusIcon, CalendarDays as CalendarDaysIcon, Car as CarIcon, Clock3 as Clock3Icon, Globe2 as Globe2Icon, Mail as MailIcon, MapPin as MapPinIcon, Users as UsersIcon, type LucideProps } from "lucide-react";
import Link from "./localized-link";
import { homeBlockVisible, homePartVisible, homeImage, homeMissingTranslations, homeText, type HomeBlock } from "./homepage-model";
import { translate } from "./i18n";
import type { Locale } from "./news-model";
import { GlassMaterial } from "./public-glass";
import { churchDirectionsUrl } from "./church-directions";

const DecorativeIcon = ({ Icon, ...props }: LucideProps & { Icon: typeof ArrowRightIcon }) => <Icon {...props} aria-hidden="true" />;
const ArrowRight = (props: LucideProps) => <DecorativeIcon Icon={ArrowRightIcon} {...props} />;
const Bus = (props: LucideProps) => <DecorativeIcon Icon={BusIcon} {...props} />;
const CalendarDays = (props: LucideProps) => <DecorativeIcon Icon={CalendarDaysIcon} {...props} />;
const Car = (props: LucideProps) => <DecorativeIcon Icon={CarIcon} {...props} />;
const Clock3 = (props: LucideProps) => <DecorativeIcon Icon={Clock3Icon} {...props} />;
const Globe2 = (props: LucideProps) => <DecorativeIcon Icon={Globe2Icon} {...props} />;
const Mail = (props: LucideProps) => <DecorativeIcon Icon={MailIcon} {...props} />;
const MapPin = (props: LucideProps) => <DecorativeIcon Icon={MapPinIcon} {...props} />;
const Users = (props: LucideProps) => <DecorativeIcon Icon={UsersIcon} {...props} />;

export function HomepageBlock({ block, locale, children, aboutVisible = true }: { block: HomeBlock; locale: Locale; children?: ReactNode; aboutVisible?: boolean }) {
  if (!homeBlockVisible(block)) return null;
  const show = (key: string) => homePartVisible(block, key);
  const text = (key: string) => homeText(block, locale, key);
  const t = (source: string) => translate(source, locale);
  const missing = locale !== "PL" && homeMissingTranslations(block, locale).length > 0;
  const fallback = missing ? <small className="home-translation-note">{t("Treść dostępna po polsku")}</small> : null;
  const photo = (slot: string, alt: string, eager = false) => {
    const image = homeImage(block, slot, locale);
    return <><HomepageResponsiveImage className="home-block-photo" src={image.url} alt={text(alt)} fill sizes={block.id === "hero" ? "(max-width: 600px) calc(100vw - 28px), (max-width: 900px) 100vw, (max-width: 1180px) 53vw, 56vw" : "(max-width: 700px) 100vw, 50vw"} priority={eager}/>{image.credit && <small className="home-photo-credit">{image.credit}</small>}</>;
  };
  if (isGatheringId(block.id)) return <GatheringContent block={block} locale={locale}/>;
  if (block.id === "footer") return <PublicFooter block={block}/>;
  if (block.id === "contact") return <ContactContent block={block} locale={locale}/>;
  switch (block.id) {
    case "hero": return <section className={`hero${show("photo") ? "" : " hero-no-photo"}`} aria-labelledby={show("heading") ? "hero-title" : undefined}>
      <div className="hero-copy">{show("heading") && <><p className="eyebrow hero-eyebrow home-lines">{twoLineText(text("eyebrow"))}</p><h1 className="home-lines" id="hero-title">{text("title")}</h1></>}{show("lead") && <p className="hero-lead home-lines">{text("lead")}</p>}{(show("primary") || show("secondary")) && <div className="hero-actions">{show("primary") && <a className="button button-primary" href={show("service") ? "#visit" : "#contact"}>{text("primary")} <ArrowRight size={18}/></a>}{show("secondary") && <a className="button button-secondary" href={aboutVisible ? "#about" : "#contact"}>{text("secondary")}</a>}</div>}{fallback}</div>
      {show("photo") && <div className="hero-photo">{photo("main", "photoAlt", true)}{show("caption") && <span className="photo-caption home-lines">{text("caption")}</span>}</div>}
      {show("service") && <aside className="service-card public-glass" id="visit" aria-label={t("Najbliższe nabożeństwo")}>
        <GlassMaterial/>
        {show("schedule") && <><div className="service-title"><CalendarDays/><div><span>{text("service")}</span><strong>{text("frequency")}</strong></div></div><p className="service-time">{text("time")}</p></>}{show("duration") && <p className="muted">{text("duration")}</p>}
        {show("address") && <div className="service-detail"><MapPin/><div><strong>{text("address")}</strong><span>{text("entrance")}</span></div></div>}{show("transport") && <div className="service-detail"><Bus/><div><strong>{text("transportTitle")}</strong><span>{text("transport")}</span></div></div>}{show("parking") && <div className="service-detail"><Car/><div><strong>{text("parkingTitle")}</strong><span>{text("parking")}</span></div></div>}
        {show("directions") && <a className="text-link" href={churchDirectionsUrl} target="_blank" rel="noreferrer">{text("directions")} <ArrowRight size={16}/></a>}
      </aside>}
    </section>;
    case "facts": return <section className="quick-facts" aria-label={t("Najważniejsze informacje")}>{[["first", Clock3], ["second", Globe2], ["third", Users]].filter(([key]) => show(String(key))).map(([key, Icon]) => {
      const FactIcon = Icon as typeof Clock3;
      return <div key={String(key)}><FactIcon/><span><strong>{text(`${key}Title`)}</strong>{text(`${key}Body`)}</span></div>;
    })}{fallback}</section>;
    case "community": return <section className="community-section" id="about">{show("intro") && <div className="community-intro"><p className="eyebrow light">{text("eyebrow")}</p><h2 className="home-lines">{text("title")}</h2><p className="home-lines">{text("lead")}</p></div>}{(show("first") || show("second")) && <div className="community-stories">{["first", "second"].filter(show).map((slot, index) => <article key={slot} className={index === 0 ? "story-large" : undefined}>{photo(slot, `${slot}Alt`)}<div><span>{text(`${slot}Tag`)}</span><h3>{text(`${slot}Title`)}</h3><p className="home-lines">{text(`${slot}Body`)}</p></div></article>)}</div>}{fallback}</section>;
    case "events": return <section className="events-news home-single-column" id="events">{(show("heading") || show("list")) && <div className="events-column">{show("heading") && <><p className="eyebrow">{text("eyebrow")}</p><h2 className="home-lines">{text("title")}</h2></>}{show("list") && (children ?? <p className="events-empty">{text("empty")}</p>)}{fallback}</div>}</section>;
    case "prayer": return <section className="weekly-prayer-section" id="weekly-prayer" aria-labelledby="weekly-prayer-heading"><h2 id="weekly-prayer-heading">{text("title")}</h2>{children}{fallback}</section>;
    case "news": return !show("heading") && !show("list") ? null : <section className="news-section" id="news">{show("heading") && <div className="section-heading-row"><div><p className="eyebrow">{text("eyebrow")}</p><h2 className="home-lines">{text("title")}</h2></div><p className="home-lines">{text("lead")}</p></div>}{show("list") && children}{fallback}</section>;
    case "sermons": return <section className="sermon-section"><HomeSermonHeading block={block} locale={locale}/>{show("all") && <Link className="text-link align-right" href="/kazania">{text("all")} <ArrowRight size={16}/></Link>}{fallback}</section>;
    case "newsletter": return <section className="newsletter">{show("heading") && <div><Mail/><p className="eyebrow light">{text("eyebrow")}</p><h2 className="home-lines">{text("title")}</h2></div>}{show("form") && <HomepageNewsletterForm label={text("label")} button={text("button")} note={text("note")} invalid={t("Podaj poprawny adres e-mail.")}/>}{fallback}</section>;
  }
}

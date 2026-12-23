"use client";
import {resolveContentCopy} from "./content-locale";
import {languageNames} from "./installation-model";
import {PublicCalendar} from "./calendar/public";
import "./events-public.css";
import { HomepageResponsiveImage } from "./homepage-responsive-image";

import { ArrowLeft as ArrowLeftIcon, ArrowRight as ArrowRightIcon, CalendarDays as CalendarDaysIcon, CalendarPlus as CalendarPlusIcon, ChevronDown as ChevronDownIcon, Clock3 as Clock3Icon, Download as DownloadIcon, ExternalLink as ExternalLinkIcon, MapPin as MapPinIcon, type LucideProps } from "lucide-react";
import Link from "./localized-link";
import { useEffect, useState } from "react";
import { eventCopy, eventIsUpcoming, type EventItem } from "./event-model";
import { dateLocale } from "./i18n";
import { type Locale } from "./news-model";
import { PublicFooter, PublicHeader } from "./public-layout";
import { useLocale } from "./locale-provider";

const DecorativeIcon = ({ Icon, ...props }: LucideProps & { Icon: typeof ArrowRightIcon }) => <Icon {...props} aria-hidden="true" />;
const ArrowLeft = (props: LucideProps) => <DecorativeIcon Icon={ArrowLeftIcon} {...props} />;
const ArrowRight = (props: LucideProps) => <DecorativeIcon Icon={ArrowRightIcon} {...props} />;
const CalendarDays = (props: LucideProps) => <DecorativeIcon Icon={CalendarDaysIcon} {...props} />;
const CalendarPlus = (props: LucideProps) => <DecorativeIcon Icon={CalendarPlusIcon} {...props} />;
const ChevronDown = (props: LucideProps) => <DecorativeIcon Icon={ChevronDownIcon} {...props} />;
const Clock3 = (props: LucideProps) => <DecorativeIcon Icon={Clock3Icon} {...props} />;
const Download = (props: LucideProps) => <DecorativeIcon Icon={DownloadIcon} {...props} />;
const ExternalLink = (props: LucideProps) => <DecorativeIcon Icon={ExternalLinkIcon} {...props} />;
const MapPin = (props: LucideProps) => <DecorativeIcon Icon={MapPinIcon} {...props} />;

const localeCode = dateLocale;

function usePublicEvents(initialItems?: EventItem[]) {
  const [loadedEvents, setEvents] = useState<EventItem[]>(initialItems ?? []);
  const events = initialItems ?? loadedEvents;
  const [loading, setLoading] = useState(initialItems === undefined);
  const [error, setError] = useState("");
  useEffect(() => {
    if (initialItems !== undefined) return;
    let cancelled = false;
    void fetch("/api/events").then(async response => {
      const result = await response.json() as { items?: EventItem[]; error?: string };
      if (!response.ok) throw new Error("Nie udało się pobrać wydarzeń.");
      if (!cancelled) setEvents(result.items ?? []);
    }).catch(() => { if (!cancelled) setError("Nie udało się pobrać wydarzeń."); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [initialItems]);
  return { events, loading, error };
}

function EventMeta({ item, locale }: { item: EventItem; locale: Locale }) {
  const { t } = useLocale();
  const code = localeCode(locale);
  return <div className="event-meta"><span><CalendarDays />{new Intl.DateTimeFormat(code, { dateStyle: "long", timeZone: "Europe/Warsaw" }).format(new Date(item.startsAt))}</span><span><Clock3 />{new Intl.DateTimeFormat(code, { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Warsaw" }).format(new Date(item.startsAt))}{item.endsAt ? `–${new Intl.DateTimeFormat(code, { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Warsaw" }).format(new Date(item.endsAt))}` : ""}</span>{(item.locationName || item.address) && <span><MapPin />{t(item.locationName)}{item.locationName && item.address ? " · " : ""}{item.address}</span>}</div>;
}

function calendarDates(item: EventItem) {
  const start = new Date(item.startsAt);
  const end = item.endsAt ? new Date(item.endsAt) : new Date(start.getTime() + 60 * 60 * 1000);
  return { start, end };
}

function compactUtcDate(value: Date) {
  return value.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
}

function CalendarProviderLogo({ provider }: { provider: "google" | "outlook" | "apple" }) {
  if (provider === "google") return <span className="calendar-provider-logo" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M18.316 5.684H24v12.632h-5.684V5.684zM5.684 24h12.632v-5.684H5.684V24zM18.316 5.684V0H1.895A1.894 1.894 0 0 0 0 1.895v16.421h5.684V5.684h12.632zm-7.207 6.25v-.065c.272-.144.5-.349.687-.617s.279-.595.279-.982c0-.379-.099-.72-.3-1.025a2.05 2.05 0 0 0-.832-.714 2.703 2.703 0 0 0-1.197-.257c-.6 0-1.094.156-1.481.467-.386.311-.65.671-.793 1.078l1.085.452c.086-.249.224-.461.413-.633.189-.172.445-.257.767-.257.33 0 .602.088.816.264a.86.86 0 0 1 .322.703c0 .33-.12.589-.36.778-.24.19-.535.284-.886.284h-.567v1.085h.633c.407 0 .748.109 1.02.327.272.218.407.499.407.843 0 .336-.129.614-.387.832s-.565.327-.924.327c-.351 0-.651-.103-.897-.311-.248-.208-.422-.502-.521-.881l-1.096.452c.178.616.505 1.082.977 1.401.472.319.984.478 1.538.477a2.84 2.84 0 0 0 1.293-.291c.382-.193.684-.458.902-.794.218-.336.327-.72.327-1.149 0-.429-.115-.797-.344-1.105a2.067 2.067 0 0 0-.881-.689zm2.093-1.931.602.913L15 10.045v5.744h1.187V8.446h-.827l-2.158 1.557zM22.105 0h-3.289v5.184H24V1.895A1.894 1.894 0 0 0 22.105 0zm-3.289 23.5 4.684-4.684h-4.684V23.5zM0 22.105C0 23.152.848 24 1.895 24h3.289v-5.184H0v3.289z" /></svg></span>;
  if (provider === "outlook") return <span className="calendar-provider-logo" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M2 2h9.25v9.25H2V2Zm10.75 0H22v9.25h-9.25V2ZM2 12.75h9.25V22H2v-9.25Zm10.75 0H22V22h-9.25v-9.25Z" /></svg></span>;
  return <span className="calendar-provider-logo" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M12.152 6.896c-.948 0-2.415-1.078-3.96-1.04-2.04.027-3.91 1.183-4.961 3.014-2.117 3.675-.546 9.103 1.519 12.09 1.013 1.454 2.208 3.09 3.792 3.039 1.52-.065 2.09-.987 3.935-.987 1.831 0 2.35.987 3.96.948 1.637-.026 2.676-1.48 3.676-2.948 1.156-1.688 1.636-3.325 1.662-3.415-.039-.013-3.182-1.221-3.22-4.857-.026-3.04 2.48-4.494 2.597-4.559-1.429-2.09-3.623-2.324-4.39-2.376-2-.156-3.675 1.09-4.61 1.09zM15.53 3.83c.843-1.012 1.4-2.427 1.245-3.83-1.207.052-2.662.805-3.532 1.818-.78.896-1.454 2.338-1.273 3.714 1.338.104 2.715-.688 3.559-1.701" /></svg></span>;
}

function CalendarChoices({ item, locale }: { item: EventItem; locale: Locale }) {
  const { t } = useLocale();
  const copy=eventCopy(item,locale);
  const { start, end } = calendarDates(item);
  const location = [item.locationName, item.address].filter(Boolean).join(", ");
  const google = new URL("https://calendar.google.com/calendar/render");
  google.search = new URLSearchParams({ action: "TEMPLATE", text: copy.title, dates: `${compactUtcDate(start)}/${compactUtcDate(end)}`, details: copy.summary, location }).toString();
  const outlook = new URL("https://outlook.live.com/calendar/0/deeplink/compose");
  outlook.search = new URLSearchParams({ path: "/calendar/action/compose", rru: "addevent", subject: copy.title, startdt: start.toISOString(), enddt: end.toISOString(), body: copy.summary, location }).toString();
  return <details className="calendar-choice">
    <summary className="button button-secondary"><CalendarPlus />{t("Dodaj do kalendarza")} <ChevronDown className="calendar-choice-chevron" /></summary>
    <div className="calendar-choice-menu" role="menu" aria-label={t("Wybierz kalendarz")}>
      <a href={google.toString()} target="_blank" rel="noreferrer" role="menuitem"><CalendarProviderLogo provider="google" /><span><strong>Google Calendar</strong><small>{t("Otwórz wydarzenie w Google")}</small></span><ExternalLink /></a>
      <a href={outlook.toString()} target="_blank" rel="noreferrer" role="menuitem"><CalendarProviderLogo provider="outlook" /><span><strong>Outlook</strong><small>{t("Otwórz wydarzenie w Outlook")}</small></span><ExternalLink /></a>
      <a href={`/api/events/${item.id}/ics?occurrence=${encodeURIComponent(item.startsAt)}&lang=${locale}`} download role="menuitem"><CalendarProviderLogo provider="apple" /><span><strong>Apple Calendar</strong><small>{t("Pobierz uniwersalny plik .ics")}</small></span><Download /></a>
    </div>
  </details>;
}

export function EventsPage({ initialItems }: { initialItems?: EventItem[] } = {}) {
  const { locale, setLocale, t } = useLocale();
  const [now] = useState(() => Date.now());
  const { events, loading, error } = usePublicEvents(initialItems);
  const upcoming = events.filter(item => eventIsUpcoming(item, now));
  return <div className="site-shell"><PublicHeader locale={locale} onLocale={setLocale} /><main className="events-page"><header><p className="eyebrow">{t("Kalendarz wspólnoty")}</p><h1>{t("Wydarzenia")}</h1><p>{t("Spotkania, nabożeństwa i inicjatywy, do których możesz dołączyć.")}</p></header><PublicCalendar/>{upcoming.length>0&&<h2>{t("Wydarzenia")}</h2>}{loading && <p className="events-state">{t("Pobieranie wydarzeń…")}</p>}{error && <p className="events-state error">{t("Nie udało się pobrać wydarzeń.")}</p>}{upcoming.length>0&&<div className="events-list">{upcoming.map(item => { const {copy,locale:actual,fallback}=resolveContentCopy(item,locale); return <article key={item.occurrenceKey || item.id}><div className="event-date-tile"><strong>{new Intl.DateTimeFormat(localeCode(locale), { day: "2-digit", timeZone: "Europe/Warsaw" }).format(new Date(item.startsAt))}</strong><span>{new Intl.DateTimeFormat(localeCode(locale), { month: "short", timeZone: "Europe/Warsaw" }).format(new Date(item.startsAt)).replace(".", "")}</span></div><div>{item.imageUrl && <HomepageResponsiveImage className="event-list-cover" src={item.imageUrl} alt={copy.imageAlt || ""} width={820} height={461} sizes="(max-width: 700px) calc(100vw - 121px), (max-width: 804px) calc(100vw - 154px), 650px"/>}<h2>{copy.title}</h2>{fallback && <small className="translation-fallback">{t("Język materiału")}: {languageNames[actual]}</small>}<EventMeta item={item} locale={locale} /><p>{copy.summary}</p><Link className="text-link" href={`/wydarzenia/${item.slug}`}>{t("Szczegóły wydarzenia")} <ArrowRight /></Link></div></article>; })}</div>}</main><PublicFooter /></div>;
}

export function EventDetailPage({ slug, initialItems }: { slug: string; initialItems?: EventItem[] }) {
  const { locale, setLocale, t } = useLocale();
  const { events, loading, error } = usePublicEvents(initialItems);
  const item = events.find(event => event.slug === slug);
  if (loading) return <div className="site-shell"><PublicHeader locale={locale} onLocale={setLocale} /><main className="events-page"><p className="events-state">{t("Pobieranie wydarzenia…")}</p></main><PublicFooter /></div>;
  if (error || !item) return <div className="site-shell"><PublicHeader locale={locale} onLocale={setLocale} /><main className="events-page"><Link className="article-back" href="/wydarzenia"><ArrowLeft />{t("Wróć do kalendarza")}</Link><p className="events-state error">{error ? t("Nie udało się pobrać wydarzeń.") : t("To wydarzenie nie jest dostępne.")}</p></main><PublicFooter /></div>;
  const {copy,locale:actual,fallback}=resolveContentCopy(item,locale);
  return <div className="site-shell"><PublicHeader locale={locale} onLocale={setLocale} /><main className="event-detail"><Link className="article-back" href="/wydarzenia"><ArrowLeft />{t("Wróć do kalendarza")}</Link><article><p className="eyebrow">{t("Wydarzenie")}</p><h1>{copy.title}</h1>{fallback && <p className="translation-fallback">{t("Język materiału")}: {languageNames[actual]}</p>}<EventMeta item={item} locale={locale} />{copy.summary && <p className="event-lead">{copy.summary}</p>}{item.imageUrl && <figure className="event-cover"><HomepageResponsiveImage src={item.imageUrl} alt={copy.imageAlt || ""} width={1280} height={720} sizes="(max-width: 860px) calc(100vw - 40px), 820px" priority/>{item.imageCredit && <figcaption>{t("Fot.")} {item.imageCredit}</figcaption>}</figure>}{copy.description && <div className="event-description article-body" dangerouslySetInnerHTML={{ __html: copy.description }}/>}<div className="event-actions">{item.registrationEnabled && item.registrationUrl && <a className="button button-primary" href={item.registrationUrl} target="_blank" rel="noreferrer">{t("Zapisz się")} <ExternalLink /></a>}<CalendarChoices item={item} locale={locale} /></div></article></main><PublicFooter /></div>;
}

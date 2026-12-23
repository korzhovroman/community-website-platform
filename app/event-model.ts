import { contentCopy } from "./content-locale";
import type { Locale, TranslationStatus } from "./news-model";

export type EventStatus = "Opublikowane" | "Szkic" | "Archiwalne";
export type EventAudience = "publiczne" | "zalogowani" | "członkowie";
export type EventRecurrence = "none" | "weekly" | "monthly";

export type EventTranslation = {
  title: string;
  summary: string;
  description: string;
  imageAlt: string;
  status: TranslationStatus;
};

export type EventItem = { defaultLocale?: Locale;
  id: string;
  slug: string;
  status: EventStatus;
  audience: EventAudience;
  featured: boolean;
  archived: boolean;
  startsAt: string;
  endsAt: string;
  locationName: string;
  address: string;
  recurrence: EventRecurrence;
  recurrenceCount: number;
  occurrenceKey: string;
  imageUrl: string;
  imageCredit: string;
  imageRightsConfirmed: boolean;
  registrationEnabled: boolean;
  registrationUrl: string;
  translations: Record<Locale, EventTranslation>;
};

export const emptyEventTranslation = (): EventTranslation => ({
  title: "",
  summary: "",
  description: "",
  imageAlt: "",
  status: "brak",
});

export const emptyEvent = (): EventItem => ({
  id: crypto.randomUUID(),
  slug: "",
  status: "Szkic",
  audience: "publiczne",
  featured: true,
  archived: false,
  startsAt: "",
  endsAt: "",
  locationName: "Dom Modlitwy",
  address: "ul. Przykładowa 12a, Miasto",
  recurrence: "none",
  recurrenceCount: 1,
  occurrenceKey: "",
  imageUrl: "",
  imageCredit: "",
  imageRightsConfirmed: false,
  registrationEnabled: false,
  registrationUrl: "",
  translations: {
    PL: { title: "Nowe wydarzenie", summary: "", description: "", imageAlt: "", status: "robocze" },
    UA: emptyEventTranslation(),
    EN: emptyEventTranslation(), DE: emptyEventTranslation(), ES: emptyEventTranslation(),
  },
});

export function eventCopy(event: EventItem, locale: Locale) {
  return contentCopy(event, locale);
}

export function eventIsUpcoming(event: EventItem, now: number) {
  const visibleUntil = event.endsAt || event.startsAt;
  return Boolean(visibleUntil) && new Date(visibleUntil).getTime() >= now;
}

const WARSAW_TIME_ZONE = "Europe/Warsaw";
type LocalParts = { year: number; month: number; day: number; hour: number; minute: number; second: number };

function localParts(value: Date): LocalParts {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: WARSAW_TIME_ZONE, year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23",
  }).formatToParts(value);
  const part = (type: Intl.DateTimeFormatPartTypes) => Number(parts.find(item => item.type === type)?.value ?? 0);
  return { year: part("year"), month: part("month"), day: part("day"), hour: part("hour"), minute: part("minute"), second: part("second") };
}

function localToUtc(parts: LocalParts) {
  const wanted = Date.UTC(parts.year, parts.month - 1, parts.day, parts.hour, parts.minute, parts.second);
  let result = wanted;
  for (let attempt = 0; attempt < 2; attempt += 1) {
    const observed = localParts(new Date(result));
    result += wanted - Date.UTC(observed.year, observed.month - 1, observed.day, observed.hour, observed.minute, observed.second);
  }
  return new Date(result);
}

function occurrenceStart(first: Date, recurrence: Exclude<EventRecurrence, "none">, index: number) {
  const parts = localParts(first);
  if (recurrence === "weekly") {
    const shifted = new Date(Date.UTC(parts.year, parts.month - 1, parts.day + index * 7));
    return localToUtc({ year: shifted.getUTCFullYear(), month: shifted.getUTCMonth() + 1, day: shifted.getUTCDate(), hour: parts.hour, minute: parts.minute, second: parts.second });
  }
  const absoluteMonth = parts.month - 1 + index;
  const year = parts.year + Math.floor(absoluteMonth / 12);
  const monthIndex = ((absoluteMonth % 12) + 12) % 12;
  const lastDay = new Date(Date.UTC(year, monthIndex + 1, 0)).getUTCDate();
  return localToUtc({ year, month: monthIndex + 1, day: Math.min(parts.day, lastDay), hour: parts.hour, minute: parts.minute, second: parts.second });
}

export function expandEventOccurrences(event: EventItem) {
  const first = new Date(event.startsAt);
  const recurrence = event.recurrence;
  if (recurrence === "none" || !event.startsAt || Number.isNaN(first.getTime())) {
    const end = event.endsAt ? new Date(event.endsAt) : null;
    return [{ ...event, startsAt: Number.isNaN(first.getTime()) ? event.startsAt : first.toISOString(), endsAt: end && !Number.isNaN(end.getTime()) ? end.toISOString() : event.endsAt, occurrenceKey: event.occurrenceKey || event.id }];
  }
  const duration = event.endsAt ? Math.max(0, new Date(event.endsAt).getTime() - first.getTime()) : 0;
  return Array.from({ length: Math.min(52, Math.max(2, event.recurrenceCount)) }, (_, index) => {
    const start = occurrenceStart(first, recurrence, index);
    const suffix = start.toISOString().slice(0, 16).replace(/[-:T]/g, "");
    return { ...event, startsAt: start.toISOString(), endsAt: duration ? new Date(start.getTime() + duration).toISOString() : "", slug: index === 0 ? event.slug : `${event.slug}-${suffix}`, occurrenceKey: `${event.id}-${start.toISOString()}` };
  });
}

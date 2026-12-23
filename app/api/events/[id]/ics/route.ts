import { supabaseRest } from "../../../../supabase-server";
import { expandEventOccurrences, type EventItem } from "../../../../event-model";
import { validLocale, translate } from "../../../../i18n";
import { configuredInstallation, serverLocale, siteOrigin } from "../../../../locale-server";
import { localizedHref } from "../../../../locale-routing";

export const dynamic = "force-dynamic";

type CalendarRow = {
  id: string; slug: string; starts_at: string; ends_at: string | null; location_name: string; address: string; recurrence: EventItem["recurrence"]; recurrence_count: number;
  event_translations?: { locale: string; title: string; summary: string }[];
};

const icsEscape = (value: string) => value.replace(/\\/g, "\\\\").replace(/\r?\n/g, "\\n").replace(/,/g, "\\,").replace(/;/g, "\\;");
const icsDate = (value: string) => new Date(value).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { defaultLocale } = await configuredInstallation();
  const requestedLocale = new URL(request.url).searchParams.get("lang");
  const locale = requestedLocale ? validLocale(requestedLocale) : await serverLocale();
  const t = (source: string) => translate(source, locale);
  const { id } = await params;
  const response = await supabaseRest(`event_items?id=eq.${encodeURIComponent(id)}&status=eq.Opublikowane&audience=eq.publiczne&archived=eq.false&select=id,slug,starts_at,ends_at,location_name,address,recurrence,recurrence_count,event_translations(locale,title,summary)&limit=1`);
  if (!response.ok) return new Response(t("Nie udało się utworzyć pliku kalendarza."), { status: 503 });
  const rows = await response.json() as CalendarRow[];
  const item = rows[0];
  if (!item) return new Response(t("Wydarzenie nie istnieje."), { status: 404 });
  const copy = item.event_translations?.find(value => value.locale === locale && value.title) ?? item.event_translations?.find(value => value.locale === defaultLocale) ?? item.event_translations?.[0];
  const base: EventItem = {
    id: item.id, slug: item.slug, status: "Opublikowane", audience: "publiczne", featured: false, archived: false,
    startsAt: item.starts_at, endsAt: item.ends_at ?? "", locationName: item.location_name, address: item.address,
    recurrence: item.recurrence ?? "none", recurrenceCount: item.recurrence_count ?? 1, occurrenceKey: item.id,
    imageUrl: "", imageCredit: "", imageRightsConfirmed: false, registrationEnabled: false, registrationUrl: "",
    translations: {
      PL: { title: copy?.title ?? "Wydarzenie", summary: copy?.summary ?? "", description: "", imageAlt: "", status: "gotowe" },
      UA: { title: "", summary: "", description: "", imageAlt: "", status: "brak" },
      EN: { title: "", summary: "", description: "", imageAlt: "", status: "brak" }, DE: { title: "", summary: "", description: "", imageAlt: "", status: "brak" }, ES: { title: "", summary: "", description: "", imageAlt: "", status: "brak" },
    },
  };
  const requested = new URL(request.url).searchParams.get("occurrence");
  const requestedDate = requested ? new Date(requested) : null;
  if (requestedDate && Number.isNaN(requestedDate.getTime())) return new Response(t("Nieprawidłowy termin wydarzenia."), { status: 400 });
  const requestedIso = requestedDate?.toISOString();
  const occurrence = expandEventOccurrences(base).find(value => !requestedIso || value.startsAt === requestedIso);
  if (!occurrence) return new Response(t("Ten termin nie należy do cyklu wydarzenia."), { status: 404 });
  const origin = siteOrigin();
  const lines = [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Community Website Platform//Events//", "CALSCALE:GREGORIAN", "METHOD:PUBLISH", "BEGIN:VEVENT",
    `UID:${occurrence.occurrenceKey}@${new URL(origin).hostname}`, `DTSTAMP:${icsDate(new Date().toISOString())}`, `DTSTART:${icsDate(occurrence.startsAt)}`,
    occurrence.endsAt ? `DTEND:${icsDate(occurrence.endsAt)}` : "", `SUMMARY:${icsEscape(copy?.title || t("Wydarzenie"))}`,
    `DESCRIPTION:${icsEscape(copy?.summary || "")}`, `LOCATION:${icsEscape([item.location_name, item.address].filter(Boolean).join(", "))}`,
    `URL:${origin}${localizedHref(`/wydarzenia/${encodeURIComponent(occurrence.slug)}`, locale)}`, "END:VEVENT", "END:VCALENDAR", "",
  ].filter(Boolean);
  return new Response(lines.join("\r\n"), { headers: { "content-type": "text/calendar; charset=utf-8", "content-disposition": `attachment; filename="wydarzenie-${item.slug}.ics"`, "cache-control": "private, no-store" } });
}

import { sanitizeEventDescription } from "./event-content";
import type { EventItem, EventStatus } from "./event-model";
import type { Locale, TranslationStatus } from "./news-model";
const locales: Locale[] = ["PL", "UA", "EN", "DE", "ES"];
type StoredTranslation = { locale: Locale; title: string; summary: string; description: string; image_alt?: string; translation_status: TranslationStatus };
export type StoredEvent = {
  id: string; slug: string; status: EventStatus; audience: EventItem["audience"]; featured: boolean; archived: boolean;
  starts_at: string; ends_at: string | null; location_name: string; address: string; recurrence: EventItem["recurrence"]; recurrence_count: number; registration_enabled: boolean; registration_url: string;
  image_url?: string; image_credit?: string; image_rights_confirmed?: boolean;
  created_by: string; event_translations?: StoredTranslation[];
};

export function mapEvent(row: StoredEvent): EventItem {
  return {
    id: row.id, slug: row.slug, status: row.status, audience: row.audience, featured: row.featured, archived: row.archived,
    startsAt: row.starts_at, endsAt: row.ends_at ?? "", locationName: row.location_name, address: row.address,
    recurrence: row.recurrence ?? "none", recurrenceCount: row.recurrence_count ?? 1, occurrenceKey: row.id,
    imageUrl: row.image_url ?? "", imageCredit: row.image_credit ?? "", imageRightsConfirmed: row.image_rights_confirmed ?? false,
    registrationEnabled: row.registration_enabled,
    registrationUrl: row.registration_url,
    translations: Object.fromEntries(locales.map(locale => {
      const value = row.event_translations?.find(entry => entry.locale === locale);
      return [locale, value ? { title: value.title, summary: value.summary, description: sanitizeEventDescription(value.description ?? "", row.id), imageAlt: value.image_alt ?? "", status: value.translation_status } : { title: "", summary: "", description: "", imageAlt: "", status: "brak" }];
    })) as EventItem["translations"],
  };
}

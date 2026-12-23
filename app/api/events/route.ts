import { configuredInstallation } from "../../locale-server";
import { getPublicEvents } from "../../public-content-server";
import { invalidatePublicContent } from "../../public-cache";
import { type EventItem } from "../../event-model";
import type { Locale } from "../../news-model";
import { supabaseRest, supabaseStorage, verifyNewsAuthor } from "../../supabase-server";

import { sanitizeEventDescription } from "../../event-content";
import { eventImagePath, eventImagePaths, eventUuid } from "../../event-media";
import { homepageReadBody, HomepageSizeError, homepageWriteAllowed } from "../../homepage-server";
import { mapEvent, type StoredEvent } from "../../event-data";
const locales: Locale[] = ["PL", "UA", "EN", "DE", "ES"];

export const dynamic = "force-dynamic";

const errorMessage = (error: unknown) => error instanceof Error ? error.message : "Nieoczekiwany błąd";
const slugify = (value: string) => value.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 72);

function optionalUrl(value: string) {
  if (!value.trim()) return "";
  const url = new URL(value);
  if (!['http:', 'https:'].includes(url.protocol)) throw new Error("Link zapisów musi zaczynać się od http:// lub https://.");
  return url.toString();
}

export async function GET(request: Request) {
  try {
    const editorScope = new URL(request.url).searchParams.get("scope") === "editor";
    const author = editorScope ? await verifyNewsAuthor(request) : null;
    if (editorScope && !author) return Response.json({ error: "Brak uprawnień News Author." }, { status: 403, headers: { "cache-control": "private, no-store" } });
    if (!editorScope) return Response.json({ items: await getPublicEvents() }, { headers: { "cache-control": "private, no-store" } });
    const response = await supabaseRest(`event_items?select=*,event_translations(locale,title,summary,description,image_alt,translation_status)&order=starts_at.asc`);
    if (!response.ok) throw new Error(`Supabase: ${response.status}`);
    const rows = await response.json() as StoredEvent[];
    const items = rows.map(mapEvent);
    return Response.json({ items }, { headers: { "cache-control": "private, no-store" } });
  } catch (error) {
    return Response.json({ error: errorMessage(error) }, { status: 503 });
  }
}

export async function PUT(request: Request) {
  try {
    const author = await verifyNewsAuthor(request);
    if (!author) return Response.json({ error: "Brak uprawnień News Author." }, { status: 403 });
    if (!homepageWriteAllowed(request)) return Response.json({ error: "Niedozwolone źródło formularza." }, { status: 403 });
    const item = JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(await homepageReadBody(request, 512 * 1024))) as EventItem;
    if (!eventUuid(item.id ?? "")) return Response.json({ error: "Nieprawidłowe wydarzenie." }, { status: 400 });
    const { defaultLocale } = await configuredInstallation();
    if (!item.id || !item.translations?.[defaultLocale]?.title?.trim()) return Response.json({ error: "Tytuł w domyślnym języku strony jest wymagany." }, { status: 400 });
    if (!item.startsAt || Number.isNaN(new Date(item.startsAt).getTime())) return Response.json({ error: "Podaj datę i godzinę rozpoczęcia." }, { status: 400 });
    if (item.endsAt && new Date(item.endsAt) <= new Date(item.startsAt)) return Response.json({ error: "Zakończenie musi przypadać po rozpoczęciu." }, { status: 400 });
    const recurrence = item.recurrence ?? "none";
    const recurrenceCount = recurrence === "none" ? 1 : Math.min(52, Math.max(2, Math.trunc(item.recurrenceCount || 2)));
    if (!["none", "weekly", "monthly"].includes(recurrence)) return Response.json({ error: "Nieprawidłowa częstotliwość powtarzania." }, { status: 400 });
    const registrationUrl = optionalUrl(item.registrationUrl ?? "");
    const registrationEnabled = Boolean(item.registrationEnabled);
    if (registrationEnabled && item.status === "Opublikowane" && !registrationUrl) {
      return Response.json({ error: "Aby opublikować wydarzenie z zapisami, wklej link z OpenCalendar." }, { status: 400 });
    }
    const existingResponse = await supabaseRest(`event_items?id=eq.${item.id}&select=slug,created_by,image_url,image_credit,image_rights_confirmed&limit=1`);
    if (!existingResponse.ok) return Response.json({ error: "Nie udało się odczytać wydarzenia." }, { status: 503 });
    const existing = await existingResponse.json() as StoredEvent[];
    const slug = existing[0]?.slug || item.slug || `${slugify(item.translations[defaultLocale].title)}-${item.id.slice(0, 8)}`;
    const imageUrl = item.imageUrl ?? existing[0]?.image_url ?? "";
    const imageCredit = item.imageCredit ?? existing[0]?.image_credit ?? "";
    const imageRightsConfirmed = item.imageRightsConfirmed ?? existing[0]?.image_rights_confirmed ?? false;
    if (typeof imageUrl !== "string" || imageUrl && !eventImagePath(item.id, imageUrl)) throw new Error("Prześlij obraz w edytorze tego wydarzenia.");
    if (typeof imageCredit !== "string" || imageCredit.length > 300 || typeof imageRightsConfirmed !== "boolean") throw new Error("Sprawdź autora i prawa do obrazu.");
    const translations = locales.map(locale => {
      const copy = item.translations[locale];
      if (!copy || typeof copy.title !== "string" || copy.title.length > 250 || typeof copy.summary !== "string" || copy.summary.length > 3000 || typeof copy.description !== "string" || copy.description.length > 150000 || typeof (copy.imageAlt ?? "") !== "string" || (copy.imageAlt ?? "").length > 500) throw new Error(`${locale}: sprawdź długość i treść pól.`);
      return { event_id: item.id, locale, title: copy.title.trim(), summary: copy.summary.trim(), description: sanitizeEventDescription(copy.description, item.id), image_alt: (copy.imageAlt ?? "").trim(), translation_status: copy.title.trim() ? copy.status : "brak" };
    });
    const normalized: EventItem = { ...item, slug, imageUrl, imageCredit: imageCredit.trim(), imageRightsConfirmed, recurrence, recurrenceCount, registrationEnabled, registrationUrl, status: item.archived ? "Archiwalne" : item.status,
      translations: Object.fromEntries(translations.map(copy => [copy.locale, { title: copy.title, summary: copy.summary, description: copy.description, imageAlt: copy.image_alt, status: copy.translation_status }])) as EventItem["translations"] };
    const paths = eventImagePaths(normalized);
    if (paths.length > 32) throw new Error("Wydarzenie może zawierać maksymalnie 32 obrazy.");
    if (paths.length && !imageRightsConfirmed) throw new Error("Potwierdź prawo do publikacji obrazów.");
    for (const path of paths) {
      if (!(await supabaseStorage(`event-media/${path}`, { method: "HEAD" })).ok) return Response.json({ error: "Obraz jest niedostępny. Prześlij go ponownie." }, { status: 400 });
    }
    const itemResponse = await supabaseRest("rpc/save_event_content", {
      method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({
        p_item: { id: item.id, slug, status: normalized.status, audience: item.audience, featured: item.featured, archived: item.archived,
          starts_at: new Date(item.startsAt).toISOString(), ends_at: item.endsAt ? new Date(item.endsAt).toISOString() : null,
          location_name: item.locationName.trim(), address: item.address.trim(), recurrence, recurrence_count: recurrenceCount,
          registration_enabled: registrationEnabled, registration_url: registrationUrl, image_url: imageUrl, image_credit: imageCredit.trim(), image_rights_confirmed: imageRightsConfirmed,
          created_by: existing[0]?.created_by ?? author.id, updated_by: author.id }, p_translations: translations,
      }),
    });
    if (!itemResponse.ok) return Response.json({ error: "Nie udało się zapisać wydarzenia. Treść nie została opublikowana." }, { status: 503 });
    invalidatePublicContent("events");
    return Response.json({ item: normalized });
  } catch (error) {
    return Response.json({ error: errorMessage(error) }, { status: error instanceof HomepageSizeError ? 413 : 400 });
  }
}

export async function DELETE(request: Request) {
  try {
    const author = await verifyNewsAuthor(request);
    if (!author) return Response.json({ error: "Brak uprawnień News Author." }, { status: 403 });
    const { id } = await request.json() as { id?: string };
    if (!id) return Response.json({ error: "Brak identyfikatora wydarzenia." }, { status: 400 });
    const response = await supabaseRest(`event_items?id=eq.${encodeURIComponent(id)}`, { method: "DELETE" });
    if (!response.ok) throw new Error(`Nie udało się usunąć wydarzenia (${response.status}).`);
    invalidatePublicContent("events");
    return Response.json({ deleted: true, id });
  } catch (error) {
    return Response.json({ error: errorMessage(error) }, { status: 500 });
  }
}

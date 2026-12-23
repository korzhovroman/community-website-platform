import { contactChannels, contactFields, contactHref, gatheringContactParts, socialContactParts, socialContactChannels } from "./contact-channels-model";
import { resolveHomeImage } from "./homepage-image";
import { footerDefinition, footerParts, footerLinkAllowed } from "./footer-model";
import { gatheringSeeds, gallerySlots, isGatheringId, type CustomGatheringId, type GatheringId } from "./gathering-data";
import type { Locale } from "./news-model";
import { translate } from "./i18n";

export const homepageLocales: Locale[] = ["PL", "UA", "EN", "DE", "ES"];
export type HomeBlockId = "hero" | "facts" | "sermons" | "community" | "events" | "news" | "newsletter" | "contact" | "footer" | "prayer" | "about" | "social-news" | GatheringId | CustomGatheringId;
export type HomeImageVariant = "common" | Locale;
export type HomeImage = { url: string; credit: string; rightsConfirmed: boolean };
export type HomeBlock = { profileFacts?: boolean; defaultLocale?: Locale;
  id: HomeBlockId;
  enabled?: boolean;
  deleted?: boolean;
  parts?: Record<string, boolean>;
  translations: Record<Locale, Record<string, string>>;
  images: Record<string, Partial<Record<HomeImageVariant, HomeImage>>>;
};
export type HomeEntry = { id: HomeBlockId; draft: HomeBlock; published: HomeBlock | null; revision: number; publishedAt: string | null };
type Field = { key: string; label: string; source: string; multiline?: boolean; optional?: boolean; richText?: boolean; max: number };
type ImageSlot = { key: string; label: string; source: string; altKey: string };
type Definition = { id: HomeBlockId; title: string; description: string; fields: Field[]; imageSlots: ImageSlot[] };
const f = (key: string, label: string, source: string, multiline = false, max = multiline ? 2000 : 200): Field => ({ key, label, source, multiline, max });
export const homeDefinitions: Definition[] = [
  { id: "hero", title: "Powitanie i pierwsza wizyta", description: "Główny nagłówek, zdjęcie i praktyczne informacje o nabożeństwie.", fields: [
    f("eyebrow", "Nadtytuł (Enter = nowy wiersz)", "Kościół w sercu miasta", true, 200),
    f("title", "Nagłówek (Enter = nowy wiersz)", "Dobrze,\nże jesteś.", true, 180),
    f("lead", "Wprowadzenie", "Jesteśmy wspólnotą ludzi, którzy chcą poznawać Boga, wzrastać w wierze i okazywać Jego miłość w codziennym życiu.", true),
    f("primary", "Przycisk pierwszej wizyty", "Zaplanuj pierwszą wizytę"), f("secondary", "Przycisk o spotkaniu", "Czego się spodziewać?"),
    f("photoAlt", "Opis zdjęcia (alt)", "Wspólny posiłek członków i gości zboru"),
    f("caption", "Podpis zdjęcia", "Prawdziwi ludzie.\nPrawdziwa nadzieja.", true, 250),
    f("service", "Nazwa spotkania", "Nabożeństwo"), f("frequency", "Kiedy", "w każdą niedzielę"), f("time", "Godzina", "o 11:00"),
    f("duration", "Czas trwania", "Czas trwania: ok. 1,5 godz."), f("address", "Adres", "ul. Przykładowa 12a"),
    f("entrance", "Miasto i wejście", "Miasto · wejście od podwórza"), f("transportTitle", "Nagłówek dojazdu", "Dojazd komunikacją"),
    f("transport", "Dojazd", "Tramwaje 3 i 5"), f("parkingTitle", "Nagłówek parkingu", "Parking"), f("parking", "Parking — opis", "Na pobliskich ulicach"),
    f("directions", "Przycisk mapy", "Pokaż trasę"),
  ], imageSlots: [{ key: "main", label: "Zdjęcie powitalne", source: "/images/community.jpg", altKey: "photoAlt" }] },
  { id: "facts", title: "Najważniejsze informacje", description: "Trzy krótkie informacje pod powitaniem.", fields: [
    f("firstTitle", "Informacja 1 — tytuł", "90 minut"), f("firstBody", "Informacja 1 — opis", "spokojnego spotkania"),
    f("secondTitle", "Informacja 2 — tytuł", "PL · UA · EN"), f("secondBody", "Informacja 2 — opis", "zapytaj o tłumaczenie"),
    f("thirdTitle", "Informacja 3 — tytuł", "Przyjdź tak, jak jesteś"), f("thirdBody", "Informacja 3 — opis", "nie musisz nic przygotowywać"),
  ], imageSlots: [] },
  { id: "sermons", title: "Wprowadzenie do kazań", description: "Nagłówki sekcji. Nagrania i opisy edytuje się w module Kazania.", fields: [
    f("eyebrow", "Nadtytuł", "Najnowsze kazanie"), f("emptyTitle", "Nagłówek bez nagrania", "Posłuchaj kazania"),
    f("quote", "Cytat / zaproszenie", "Słuchaj, rozważaj i wracaj do Słowa.", true, 400), f("all", "Link do katalogu", "Zobacz wszystkie kazania"),
  ], imageSlots: [] },
  { id: "community", title: "Spotkania i wspólnota", description: "Wprowadzenie i dwie karty ze zdjęciami.", fields: [
    f("eyebrow", "Nadtytuł", "Spotkania i wspólnota"), f("title", "Nagłówek", "Więcej niż\nniedzielne nabożeństwo", true, 250),
    f("lead", "Wprowadzenie", "Ważne są dla nas relacje, wspólna modlitwa i codzienne życie w wierze.", true),
    f("firstTag", "Karta 1 — etykieta", "Wspólnota"), f("firstTitle", "Karta 1 — tytuł", "Agape"),
    f("firstBody", "Karta 1 — opis", "Wspólny posiłek, rozmowy i czas na poznanie się po nabożeństwie.", true), f("firstAlt", "Karta 1 — alt", "Wspólny posiłek Agape"),
    f("secondTag", "Karta 2 — etykieta", "Nowy krok"), f("secondTitle", "Karta 2 — tytuł", "Chrzest"),
    f("secondBody", "Karta 2 — opis", "Wyznanie wiary i początek nowej drogi z Jezusem.", true), f("secondAlt", "Karta 2 — alt", "Chrzest w Domu Modlitwy"),
  ], imageSlots: [
    { key: "first", label: "Zdjęcie pierwszej karty", source: "/images/community.jpg", altKey: "firstAlt" },
    { key: "second", label: "Zdjęcie drugiej karty", source: "/images/church-interior.jpg", altKey: "secondAlt" },
  ] },
  { id: "events", title: "Poznajmy się · nagłówek", description: "Nagłówek i widoczność sekcji Poznajmy się. Karty i strony spotkań edytuje się w tym samym module.", fields: [
    f("eyebrow", "Nadtytuł", "Najbliższe spotkania"), f("title", "Nagłówek", "Poznajmy się", true, 250),
    f("empty", "Komunikat bez wydarzeń", "Nowe terminy pojawią się tutaj po publikacji w panelu redakcyjnym.", true), f("all", "Link do kalendarza", "Zobacz wszystkie wydarzenia"),
  ], imageSlots: [] },
  { id: "news", title: "Wprowadzenie do aktualności", description: "Nagłówki sekcji. Publikacje edytuje się w module Aktualności.", fields: [
    f("eyebrow", "Nadtytuł", "Aktualności"), f("title", "Nagłówek", "Życie naszej wspólnoty"), f("lead", "Wprowadzenie", "Najważniejsze wiadomości, bez informacyjnego hałasu.", true),
  ], imageSlots: [] },
  { id: "newsletter", title: "Zaproszenie do newslettera", description: "Teksty formularza; zapis nie uruchamia dostawy e-mail ani SMTP.", fields: [
    f("eyebrow", "Nadtytuł", "Raz w tygodniu"), f("title", "Nagłówek", "Co dobrego\nu nas słychać?", true, 200),
    f("label", "Etykieta pola e-mail", "Twój adres e-mail"), f("button", "Przycisk", "Chcę otrzymywać wiadomości"),
    f("note", "Informacja pod formularzem", "Bez spamu. Tylko ważne informacje. Rezygnujesz jednym kliknięciem.", true),
  ], imageSlots: [] },
];
// The same storage, revisions, uploads and publication path serves meeting pages.
homeDefinitions.push(...gatheringSeeds.map(item => ({
  id: item.slug,
  title: `Poznajmy się · ${item.title}`,
  description: "Karta na stronie głównej, opis spotkania i galeria (do 7 zdjęć). Pierwsze zdjęcie jest tylko okładką karty na liście; zdjęcia 2–8 tworzą galerię strony. Włącz lub wyłącz poszczególne zdjęcia. Wybierz kanały kontaktu i wpisz numery lub adresy; puste kanały nie są pokazywane.",
  fields: [
    f("title", "Tytuł spotkania", item.title), f("summary", "Opis na karcie", item.description, true),
    f("description", "Pełny opis na stronie spotkania", "Zapraszamy do kontaktu, aby poznać szczegóły najbliższego spotkania.", true, 10000),
    f("contactLabel", "Nagłówek kontaktu", "Kontakt"),
    { ...f("contactName", "Osoba / zespół kontaktowy (opcjonalne)", "Kontakt wspólnoty"), optional: true }, ...contactFields,
    ...gallerySlots.map((slot, index) => f(`${slot}Alt`, `Opis zdjęcia ${index + 1} (alt)`, item.photos[index % item.photos.length].alt)),
  ],
  imageSlots: gallerySlots.map((slot, index) => ({ key: slot, label: index === 0 ? "Okładka karty — tylko na liście spotkań" : `Zdjęcie ${index + 1} — galeria`, source: item.photos[index % item.photos.length].src, altKey: `${slot}Alt` })),
})));
homeDefinitions.push({ id: "contact", title: "Kontakt · strona", description: "Dane i teksty strony Kontakt. Wpisz adresy mediów społecznościowych, Telegram lub numer WhatsApp i wybierz ich widoczność; puste kanały nie są pokazywane.", fields: [
  f("eyebrow", "Nadtytuł", "Wspólnota demonstracyjna w mieście demonstracyjnym"), f("title", "Tytuł strony", "Kontakt"),
  f("contactTitle", "Nagłówek danych kontaktowych", "Kontakt"), f("phone", "Telefon", "000 000 101"), f("email", "Adres e-mail", "contact@example.invalid"),
  f("appointmentLabel", "Przycisk umówienia spotkania", "Umów spotkanie"), f("visitTitle", "Nagłówek odwiedzin", "Odwiedź nas"),
  f("address", "Ulica i numer", "ul. Przykładowa 12a"), f("city", "Kod pocztowy i miasto", "00-000 Miasto"), f("schedule", "Termin nabożeństwa", "Niedziela · 11:00"), f("directionsLabel", "Przycisk mapy", "Pokaż trasę"),
  { ...f("socialTitle", "Nagłówek mediów społecznościowych", "Media społecznościowe"), optional: true },
  ...contactFields.filter(field => socialContactChannels.some(channel => channel.field === field.key)),
], imageSlots: [] });

homeDefinitions.push({ id: "prayer", title: "Modlitwa tygodnia · dół strony", description: "Osobny blok tuż nad stopką. Temat, treść i daty publikacji edytuje się w module Modlitwa tygodnia. Licznik pokazuje anonimowe oznaczenia odwiedzających.", fields: [f("title", "Nagłówek bloku", "Modlitwa tygodnia")], imageSlots: [] });
homeDefinitions.push(footerDefinition);
homeDefinitions.push({ id: "about", title: "O nas · strona", description: "Tekst, nagłówki, listy, odnośniki i zdjęcia na osobnej stronie O nas.", fields: [
  f("title", "Tytuł strony", "O nas"),
  { ...f("body", "Treść strony", "Jesteśmy wspólnotą ludzi, którzy chcą poznawać Boga, wzrastać w wierze i okazywać Jego miłość w codziennym życiu.", true, 60000), richText: true },
], imageSlots: [] });
homeDefinitions.push({ id: "social-news", title: "Aktualności · media społecznościowe", description: "Osobna strona z dużymi ikonami Facebook, Instagram i YouTube. Wpisz rzeczywiste adresy profili (https://).", fields: [
  f("title", "Nagłówek", "Sprawdź co się u nas dzieje"),
  ...["Facebook", "Instagram", "YouTube"].map(name => ({ ...f(`${name.toLowerCase()}Url`, `${name} — adres profilu https://`, "", false, 1000), optional: true })),
], imageSlots: [] });

// Missing settings keep previously published blocks fully visible.
export const homeParts: Record<Exclude<HomeBlockId, CustomGatheringId>, { key: string; label: string; parent?: string }[]> = {
  about: [{ key: "content", label: "Treść strony" }],
  "social-news": [{ key: "content", label: "Nagłówek i media społecznościowe" }],
  prayer: [{ key: "content", label: "Modlitwa i licznik uczestników" }],
  footer: footerParts,
  ...Object.fromEntries(gatheringSeeds.map(item => [item.slug, [{ key: "heading", label: "Tytuł spotkania" }, { key: "description", label: "Opisy i odnośniki" }, ...gatheringContactParts, ...gallerySlots.map((key, index) => ({ key, label: index === 0 ? "Okładka karty — tylko na liście spotkań" : `Zdjęcie ${index + 1}` }))]])) as Record<GatheringId, { key: string; label: string }[]>,
  contact: [
    { key: "heading", label: "Nagłówek strony" }, { key: "details", label: "Dane kontaktowe" },
    { key: "appointment", label: "Przycisk „Umów spotkanie”", parent: "details" },
    { key: "visit", label: "Adres i termin" },
    { key: "directions", label: "Przycisk „Pokaż trasę”", parent: "visit" },
    ...socialContactParts,
  ],
  hero: [
    { key: "heading", label: "Nadtytuł i nagłówek" }, { key: "lead", label: "Wprowadzenie" },
    { key: "primary", label: "Przycisk pierwszej wizyty" }, { key: "secondary", label: "Przycisk o wspólnocie" },
    { key: "photo", label: "Zdjęcie powitalne" }, { key: "caption", label: "Podpis zdjęcia", parent: "photo" },
    { key: "service", label: "Karta informacji o spotkaniu" },
    { key: "schedule", label: "Nazwa, termin i godzina", parent: "service" }, { key: "duration", label: "Czas trwania", parent: "service" },
    { key: "address", label: "Adres i wejście", parent: "service" }, { key: "transport", label: "Dojazd komunikacją", parent: "service" },
    { key: "parking", label: "Parking", parent: "service" }, { key: "directions", label: "Link do mapy", parent: "service" },
  ],
  facts: [{ key: "first", label: "Informacja 1" }, { key: "second", label: "Informacja 2" }, { key: "third", label: "Informacja 3" }],
  sermons: [{ key: "heading", label: "Nadtytuł i tytuł" }, { key: "quote", label: "Cytat / zaproszenie" }, { key: "featured", label: "Najnowsze kazanie i odtwarzacz" }, { key: "list", label: "Pozostałe kazania" }, { key: "all", label: "Link do katalogu" }],
  community: [{ key: "intro", label: "Wprowadzenie" }, { key: "first", label: "Karta 1 — Agape" }, { key: "second", label: "Karta 2 — Chrzest" }],
  events: [{ key: "heading", label: "Nadtytuł i nagłówek" }, { key: "list", label: "Lista wydarzeń" }, { key: "all", label: "Link do kalendarza" }],
  news: [{ key: "heading", label: "Nagłówki i wprowadzenie" }, { key: "list", label: "Karty aktualności" }, { key: "announcement", label: "Pasek ważnej wiadomości nad menu" }],
  newsletter: [{ key: "heading", label: "Nagłówki i ikona" }, { key: "form", label: "Formularz zapisu" }],
};
export { homePartVisible, homeBlockVisible } from "./homepage-visibility";
export function isHomeBlockId(value: unknown): value is HomeBlockId { return isGatheringId(value) || homeDefinitions.some(item => item.id === value); }
export function homeDefinition(id: HomeBlockId): Definition {
  const stored = homeDefinitions.find(item => item.id === id);
  if (stored) return stored;
  if (isGatheringId(id)) return { ...homeDefinitions.find(item => item.id === "grupy-biblijne")!, id, title: "Poznajmy się · nowa karta" };
  throw new Error("Nieznany blok.");
}
export function homeBlockParts(id: HomeBlockId) { return homeParts[isGatheringId(id) ? "grupy-biblijne" : id as Exclude<HomeBlockId, CustomGatheringId>]; }
export function defaultHomeBlock(id: HomeBlockId): HomeBlock {
  const definition = homeDefinition(id);
  return { id, enabled: true, parts: isGatheringId(id) ? Object.fromEntries(gallerySlots.slice(2).map(slot => [slot, false])) : {}, translations: Object.fromEntries(homepageLocales.map(locale => [locale, Object.fromEntries(definition.fields.map(field => [field.key, field.source.split("\n").map(line => translate(line, locale)).join("\n")]))])) as HomeBlock["translations"], images: {} };
}
export const defaultHomeBlocks = (): HomeBlock[] => homeDefinitions.map(item => defaultHomeBlock(item.id));
export { homeText } from "./homepage-copy";
export function homeMissingTranslations(block: HomeBlock, locale: Locale) { return homeDefinition(block.id).fields.filter(field => !field.optional && !(block.id === "hero" && block.profileFacts && ["address", "entrance", "frequency", "time"].includes(field.key)) && !block.translations[locale]?.[field.key]?.trim()).map(field => field.label); }
// Exact locale wins, then shared image. A single localized upload is reused by
// every locale; deterministic PL/UA/EN fallback also covers an incomplete set.
export function homeImage(block: HomeBlock, slot: string, locale: Locale): { url: string; credit: string; source: HomeImageVariant | "original" } {
  return resolveHomeImage(block, slot, locale, homeDefinition(block.id).imageSlots.find(item => item.key === slot)?.source ?? "");
}
export const homeImageFile = (value: string) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(jpg|png|webp|avif)$/.test(value);
export function validateHomeBlock(value: unknown, requiredLocale?: Locale): HomeBlock {
  if (!value || typeof value !== "object" || !isHomeBlockId((value as HomeBlock).id)) throw new Error("Nieprawidłowy blok strony głównej.");
  const input = value as HomeBlock, definition = homeDefinition(input.id);
  if (input.enabled !== undefined && typeof input.enabled !== "boolean") throw new Error("Widoczność bloku musi być wartością tak/nie.");
  if (input.parts !== undefined && (!input.parts || typeof input.parts !== "object" || Array.isArray(input.parts))) throw new Error("Nieprawidłowe ustawienia części bloku.");
  if (input.deleted !== undefined && (typeof input.deleted !== "boolean" || !isGatheringId(input.id))) throw new Error("Nieprawidłowe usunięcie karty.");
  const parts: Record<string, boolean> = {};
  for (const [key, visible] of Object.entries(input.parts ?? {})) {
    if (input.id === "events" && key === "prayer" && typeof visible === "boolean") continue; // Retired placement; prayer has its own block.
    if (!homeBlockParts(input.id).some(part => part.key === key) || typeof visible !== "boolean") throw new Error("Nieprawidłowa widoczność części bloku.");
    parts[key] = visible;
  }
  const translations = {} as HomeBlock["translations"];
  for (const locale of homepageLocales) {
    translations[locale] = {};
    for (const field of definition.fields) {
      const provided = input.translations?.[locale]?.[field.key];
      const text = provided ?? (field.optional ? field.source.split("\n").map(line => translate(line, locale)).join("\n") : "");
      if (typeof text !== "string" || text.length > field.max || (field.richText ? /[\u0000-\u0008]/ : /[<>\u0000-\u0008]/).test(text)) throw new Error(`${locale}: nieprawidłowe pole „${field.label}” (limit ${field.max} znaków, zwykły tekst).`);
      if (!field.optional && (requiredLocale ? locale === requiredLocale && !text.trim() : !homepageLocales.some(language => input.translations?.[language]?.[field.key]?.trim()))) throw new Error(`Uzupełnij „${field.label}” w co najmniej jednym języku.`);
      if (["contact", "footer"].includes(input.id) && text.trim()) {
        if (field.key === "phone" && !/^\+?[0-9 ()-]{7,30}$/.test(text.trim())) throw new Error(`${locale}: nieprawidłowy telefon.`);
        if (field.key === "email" && !/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(text.trim())) throw new Error(`${locale}: nieprawidłowy adres e-mail.`);
      }
      if (["footer", "social-news"].includes(input.id) && text.trim() && /(?:Href|Url)$/.test(field.key) && (!footerLinkAllowed(text.trim()) || field.key.endsWith("Url") && !/^https:\/\//.test(text.trim()))) throw new Error(`${locale}: nieprawidłowy adres odnośnika „${field.label}”. Użyj ścieżki /… lub pełnego adresu https://…`);
      const channel = contactChannels.find(channel => channel.field === field.key);
      if (channel && text.trim() && !contactHref(channel, text.trim())) throw new Error(`${locale}: nieprawidłowy kontakt „${field.label}”.`);
      translations[locale][field.key] = text.trim();
    }
  }
  const images: HomeBlock["images"] = {};
  for (const slot of definition.imageSlots) {
    images[slot.key] = {};
    for (const variant of ["common", ...homepageLocales] as HomeImageVariant[]) {
      const image = input.images?.[slot.key]?.[variant];
      if (image === undefined || image === null) continue;
      if (typeof image.url !== "string" || !image.url.startsWith("/api/homepage/images/") || !homeImageFile(image.url.slice("/api/homepage/images/".length))) throw new Error("Obraz musi pochodzić z przesyłania w tym panelu.");
      if (image.rightsConfirmed !== true) throw new Error("Potwierdź prawo do publikacji zdjęcia.");
      if (typeof image.credit !== "string" || image.credit.length > 300 || /[<>]/.test(image.credit)) throw new Error("Nieprawidłowy autor / źródło zdjęcia.");
      images[slot.key]![variant] = { url: image.url, credit: image.credit.trim(), rightsConfirmed: true };
    }
  }
  // Whitelist all fields: client input can never set revision, audit or publish state.
  return { id: input.id, ...(isGatheringId(input.id) ? { deleted: input.deleted ?? false } : {}), enabled: input.enabled ?? true, parts, translations, images };
}

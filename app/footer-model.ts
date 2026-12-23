import type { HomeBlock } from "./homepage-model";
import { translate } from "./i18n";

export const footerDefinition = {
  id: "footer" as const, title: "Stopka · wszystkie strony", description: "Wspólna stopka strony: logo, teksty, kontakt, adres, odnośniki i media społecznościowe. Zapisz szkic lub opublikuj zmiany we wszystkich językach.",
  fields: [
    { key: "brandTitle", label: "Nazwa wspólnoty", source: "Wspólnota demonstracyjna", max: 200 },
    { key: "brandDescription", label: "Opis pod nazwą", source: "wspólnoty demonstracyjnej\nw mieście demonstracyjnym", multiline: true, max: 400 },
    { key: "brandHref", label: "Odnośnik logo", source: "/#start", max: 1000 },
    { key: "logoAlt", label: "Opis logo (alt)", source: "Wspólnota demonstracyjna w mieście demonstracyjnym", max: 200 },
    { key: "tagline", label: "Hasło stopki (Enter = nowy wiersz)", source: "Jezus naszym przeznaczeniem.", multiline: true, max: 400 },
    { key: "visitTitle", label: "Nagłówek odwiedzin", source: "Odwiedź nas", max: 200 },
    { key: "address", label: "Adres (Enter = nowy wiersz)", source: "ul. Przykładowa 12a\n00-000 Miasto", multiline: true, max: 500 },
    { key: "schedule", label: "Termin nabożeństwa", source: "Niedziela · 11:00", max: 200 },
    { key: "contactTitle", label: "Nagłówek kontaktu", source: "Kontakt", max: 200 },
    { key: "phone", label: "Telefon", source: "000 000 101", max: 30 },
    { key: "email", label: "E-mail", source: "contact@example.invalid", max: 200 },
    { key: "informationTitle", label: "Nagłówek informacji", source: "Informacje", max: 200 },
    { key: "privacyLabel", label: "Polityka prywatności — podpis", source: "Polityka prywatności", max: 200 },
    { key: "privacyHref", label: "Polityka prywatności — adres", source: "/polityka-prywatnosci", max: 1000 },
    { key: "contactWhatsapp", label: "WhatsApp — numer z kodem kraju (opcjonalny)", source: "", optional: true, max: 30 },
    { key: "contactTelegram", label: "Telegram — pełny adres https://t.me/… (opcjonalny)", source: "", optional: true, max: 1000 },
    ...["Facebook", "Instagram", "YouTube"].map(name => ({ key: `${name.toLowerCase()}Url`, label: `${name} — pełny adres https:// (opcjonalny)`, source: "", optional: true, max: 1000 })),
  ],
  imageSlots: [{ key: "logo", label: "Logo w stopce", source: "/images/logo.png", altKey: "logoAlt" }],
};
export const footerParts = [{ key: "brand", label: "Logo i nazwa" }, { key: "tagline", label: "Hasło" }, { key: "socials", label: "Media społecznościowe" }, { key: "whatsapp", label: "WhatsApp", parent: "socials" }, { key: "telegram", label: "Telegram", parent: "socials" }, { key: "visit", label: "Adres i termin" }, { key: "contact", label: "Kontakt" }, { key: "links", label: "Informacje i odnośniki" }];

export function defaultFooterBlock(): HomeBlock {
  return { id: "footer", enabled: true, parts: {}, images: {}, translations: Object.fromEntries((["PL", "UA", "EN", "DE", "ES"] as const).map(locale => [locale, Object.fromEntries(footerDefinition.fields.map(field => [field.key, field.source.split("\n").map(line => translate(line, locale)).join("\n")]))])) as HomeBlock["translations"] };
}
export function footerLinkAllowed(value: string) {
  if (!value || /[\s\\\u0000-\u001f\u007f]/.test(value) || value.startsWith("//")) return false;
  if (value.startsWith("/")) return true;
  try {
    const url = new URL(value);
    return ["https:", "http:"].includes(url.protocol) && !url.username && !url.password;
  } catch { return false; }
}

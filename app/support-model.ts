import type { Locale } from "./news-model";

export const supportLocales: Locale[] = ["PL", "UA", "EN", "DE", "ES"];
export type SupportCopy = { title: string; excerpt: string; body: string; imageAlt: string };
export type SupportPayment = { recipient: string; address: string; bank: string; account: string; reference: string; blik: string; confirmed: boolean };
export type SupportItem = { defaultLocale?: Locale; id: string; slug: string; translations: Record<Locale, SupportCopy>; imageUrl: string; imageCredit: string; imageRightsConfirmed: boolean; payment: SupportPayment; projectStatus: "active" | "completed"; publishAt: string; pinned: boolean };
export type SupportSelection = { id: "homepage"; enabled: boolean; sourceId: string };
export type SupportDocument = SupportItem | SupportSelection;
export type SupportEntry = { id: string; draft: SupportDocument; published: SupportDocument | null; revision: number; publishedAt: string | null };
export const supportId = (id: unknown): id is string => typeof id === "string" && (id === "general" || id === "homepage" || /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(id));
export const emptySupportCopy = (): SupportCopy => ({ title: "", excerpt: "", body: "", imageAlt: "" });
export const emptySupportPayment = (): SupportPayment => ({ recipient: "", address: "", bank: "", account: "", reference: "", blik: "", confirmed: false });
export function newSupportItem(id: string): SupportItem {
  return { id, slug: "", translations: { PL: emptySupportCopy(), UA: emptySupportCopy(), EN: emptySupportCopy(), DE: emptySupportCopy(), ES: emptySupportCopy() }, imageUrl: "", imageCredit: "", imageRightsConfirmed: false, payment: emptySupportPayment(), projectStatus: "active", publishAt: "", pinned: false };
}
export function defaultSupportGeneral(): SupportItem {
  const item = newSupportItem("general");
  item.slug = "wsparcie-ogolne";
  item.translations = {
    PL: { title: "Wsparcie ogólne zboru", excerpt: "Pomóż nam troszczyć się o wspólnotę i dzielić się dobrą nowiną w mieście demonstracyjnym.", body: "", imageAlt: "Dom Modlitwy w mieście demonstracyjnym" },
    UA: { title: "Загальна підтримка церкви", excerpt: "Допоможіть нам піклуватися про спільноту та ділитися доброю звісткою у демонстраційному місті.", body: "", imageAlt: "Дім молитви у демонстраційному місті" },
    EN: { title: "Support our church", excerpt: "Help us care for our community and share the good news in the demonstration city.", body: "", imageAlt: "House of Prayer in the demonstration city" }, DE: { title: "Unterstütze unsere Gemeinde", excerpt: "Hilf uns, für unsere Gemeinde da zu sein und die gute Nachricht weiterzugeben.", body: "", imageAlt: "Gemeindehaus" }, ES: { title: "Apoya a nuestra comunidad", excerpt: "Ayúdanos a cuidar de nuestra comunidad y a compartir las buenas noticias.", body: "", imageAlt: "Casa de oración" },
  };
  item.imageUrl = "/images/church-interior.jpg";
  item.payment = emptySupportPayment();
  return item;
}
export const defaultSupportSelection = (): SupportSelection => ({ id: "homepage", enabled: false, sourceId: "general" });
export function validBankAccount(value: string): boolean {
  const account = value.replace(/\s/g, "").toUpperCase();
  // Polish NRB and international IBAN. BigInt avoids floating point loss.
  const iban = /^\d{26}$/.test(account) ? `PL${account}` : account;
  const lengths: Record<string, number> = { PL: 28, UA: 29, GB: 22, DE: 22, FR: 27, NL: 18, BE: 16, ES: 24, IT: 27, CH: 21, AT: 20, CZ: 24, SK: 24, LT: 20, LV: 21, EE: 20, IE: 22, NO: 15, SE: 24, DK: 18, FI: 18, PT: 25, RO: 24, HU: 28, GR: 27, LU: 20, CY: 28, MT: 31, HR: 21, BG: 22, SI: 19 };
  if (!/^[A-Z]{2}\d{2}[A-Z0-9]+$/.test(iban) || lengths[iban.slice(0, 2)] !== iban.length) return false;
  const numeric = (iban.slice(4) + iban.slice(0, 4)).replace(/[A-Z]/g, c => String(c.charCodeAt(0) - 55));
  return BigInt(numeric) % BigInt(97) === BigInt(1);
}
const text = (value: unknown, max: number, label: string, html = false): string => {
  if (typeof value !== "string" || value.length > max || /[\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(value) || (!html && /[<>]/.test(value))) throw new Error(`Nieprawidłowe pole: ${label} (limit ${max}).`);
  return value.trim();
};
export function validateSupportDocument(value: unknown): SupportDocument {
  if (!value || typeof value !== "object") throw new Error("Nieprawidłowy formularz wsparcia.");
  const input = value as SupportDocument;
  if (!supportId(input.id)) throw new Error("Nieprawidłowy identyfikator.");
  if (input.id === "homepage") {
    const selection = input as SupportSelection;
    if (typeof selection.enabled !== "boolean" || !supportId(selection.sourceId) || selection.sourceId === "homepage") throw new Error("Wybierz jeden poprawny blok wsparcia.");
    return { id: "homepage", enabled: selection.enabled, sourceId: selection.sourceId };
  }
  const item = input as SupportItem;
  const translations = {} as SupportItem["translations"];
  for (const locale of supportLocales) {
    const copy = item.translations?.[locale] ?? emptySupportCopy();
    translations[locale] = { title: text(copy?.title, 180, `${locale}: tytuł`), excerpt: text(copy?.excerpt, 1000, `${locale}: opis`), body: text(copy?.body, 40000, `${locale}: treść`, true), imageAlt: text(copy?.imageAlt, 300, `${locale}: alt`) };
  }
  const slug = text(item.slug, 150, "adres");
  if (slug && !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) throw new Error("Adres może zawierać małe litery, cyfry i myślniki.");
  const imageUrl = text(item.imageUrl, 300, "zdjęcie");
  if (imageUrl && !/^\/api\/support\/images\/[a-z0-9-]+\.(jpg|png|webp|avif)$/.test(imageUrl) && !["/images/community.jpg", "/images/church-interior.jpg"].includes(imageUrl)) throw new Error("Prześlij zdjęcie w tym edytorze.");
  if (!item.payment || typeof item.payment.confirmed !== "boolean" || typeof item.imageRightsConfirmed !== "boolean" || typeof item.pinned !== "boolean" || !["active", "completed"].includes(item.projectStatus)) throw new Error("Sprawdź ustawienia publikacji i praw.");
  const payment: SupportPayment = { recipient: text(item.payment.recipient, 300, "odbiorca"), address: text(item.payment.address, 400, "adres odbiorcy"), bank: text(item.payment.bank, 150, "bank"), account: text(item.payment.account, 50, "konto").replace(/\s/g, "").toUpperCase(), reference: text(item.payment.reference, 250, "tytuł przelewu"), blik: text(item.payment.blik, 30, "BLIK").replace(/[\s()-]/g, ""), confirmed: item.payment.confirmed };
  if (payment.account && !validBankAccount(payment.account)) throw new Error("Nieprawidłowa suma kontrolna lub długość NRB/IBAN.");
  if (payment.blik && !/^(?:\+48)?[1-9]\d{8}$/.test(payment.blik)) throw new Error("Podaj polski numer BLIK: 9 cyfr, opcjonalnie +48.");
  const publishAt = text(item.publishAt, 40, "data publikacji");
  if (publishAt && (!/^\d{4}-\d{2}-\d{2}T/.test(publishAt) || !Number.isFinite(Date.parse(publishAt)))) throw new Error("Nieprawidłowa data publikacji.");
  return { id: item.id, slug, translations, imageUrl, imageCredit: text(item.imageCredit, 300, "autor zdjęcia"), imageRightsConfirmed: item.imageRightsConfirmed, payment, projectStatus: item.id === "general" ? "active" : item.projectStatus, publishAt, pinned: item.id !== "general" && item.pinned };
}
export function assertSupportPublishable(item: SupportItem, defaultLocale: Locale = "PL") {
  const copy = item.translations[defaultLocale];
  if (!copy.title || !copy.excerpt || !copy.imageAlt || !item.slug || !item.imageUrl || !item.imageRightsConfirmed || !item.payment.recipient || !item.payment.account || !item.payment.reference || !item.payment.confirmed) throw new Error("Uzupełnij domyślny język: tytuł, opis, alt, adres strony, zdjęcie i prawa, odbiorcę, konto i tytuł przelewu. Potwierdź aktualność danych płatniczych.");
}
export const supportVisible = (item: SupportItem, now = Date.now()) => !item.publishAt || Date.parse(item.publishAt) <= now;
export { supportCopy } from "./support-display";
export function supportImageUrls(item: SupportItem): string[] {
  const urls = new Set([item.imageUrl]);
  for (const copy of Object.values(item.translations)) for (const match of copy.body.matchAll(/<img\b[^>]*\bsrc="([^"]*)"/gi)) urls.add(match[1]);
  return [...urls].filter(Boolean);
}

import {installationLocales, isInstallationLocale, type InstallationLocale as Locale} from "../installation-model";

export type PrivacyCopy = {title: string; body: string};
export type PrivacyDocument = {sourceLocale: Locale; translations: Record<Locale, PrivacyCopy>};
export type PrivacyEntry = {draft: PrivacyDocument; published: PrivacyDocument | null; revision: number; publishedAt: string | null};
export const privacyPath = "/polityka-prywatnosci";
export const emptyPrivacy = (sourceLocale: Locale): PrivacyDocument => ({sourceLocale, translations: Object.fromEntries(installationLocales.map(locale => [locale, {title: "", body: ""}])) as Record<Locale, PrivacyCopy>});

export function privacyCopyComplete(copy: PrivacyCopy) {
  return Boolean(copy.title.trim() && copy.body.replace(/<[^>]*>/g, "").replace(/&(?:nbsp|#160|#x0*a0);/gi, " ").trim());
}
export function parsePrivacy(value: unknown): PrivacyDocument {
  if (!value || typeof value !== "object" || Array.isArray(value)) throw Error("Nieprawidłowa polityka prywatności.");
  const x = value as Record<string, unknown>;
  if (Object.keys(x).sort().join() !== "sourceLocale,translations" || !isInstallationLocale(x.sourceLocale) || !x.translations || typeof x.translations !== "object" || Array.isArray(x.translations) || Object.keys(x.translations).sort().join() !== [...installationLocales].sort().join()) throw Error("Nieprawidłowa polityka prywatności.");
  const result = emptyPrivacy(x.sourceLocale);
  for (const locale of installationLocales) {
    const copy = (x.translations as Record<string, unknown>)[locale];
    if (!copy || typeof copy !== "object" || Array.isArray(copy)) throw Error("Nieprawidłowa wersja językowa polityki.");
    const item = copy as Record<string, unknown>;
    if (Object.keys(item).sort().join() !== "body,title" || typeof item.title !== "string" || item.title.length > 140 || /[\u0000-\u001f\u007f]/.test(item.title) || typeof item.body !== "string" || item.body.length > 24000 || /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/.test(item.body)) throw Error("Nieprawidłowa wersja językowa polityki.");
    result.translations[locale] = {title: item.title.trim(), body: item.body.trim()};
  }
  return result;
}
export function validatePrivacyPublication(document: PrivacyDocument, defaultLocale: Locale) {
  if (!privacyCopyComplete(document.translations[defaultLocale])) throw Error("Uzupełnij tytuł i treść polityki w domyślnym języku strony.");
  for (const locale of installationLocales) {
    const copy = document.translations[locale];
    if ((copy.title || copy.body) && !privacyCopyComplete(copy)) throw Error("Uzupełnij rozpoczęte tłumaczenia polityki albo wyczyść oba pola.");
  }
}
export function resolvePrivacy(document: PrivacyDocument, requested: Locale, defaultLocale: Locale) {
  const locale = [requested, defaultLocale, document.sourceLocale].find(language => privacyCopyComplete(document.translations[language]));
  return locale ? {copy: document.translations[locale], locale} : null;
}

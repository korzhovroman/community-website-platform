import {installationLocales, isInstallationLocale, type InstallationLocale as Locale} from "../installation-model";
export type ConsentSettings = {enabled: boolean; sourceLocale: Locale; texts: Record<Locale, string>};
export type ConsentEntry = {settings: ConsentSettings; revision: number};
export type ConsentProof = {accepted: true; revision: number; policyVersion: string; locale: Locale; textLocale: Locale; policyLocale: Locale};
export type ConsentEvidence = {policyVersion:string;settingsRevision:number;confirmedAt:string;locale:Locale;textLocale:Locale;policyLocale:Locale;text:string};
export type ConsentView = {required: false} | {required: true; revision: number; policyVersion: string; locale: Locale; text: string; textLocale: Locale; policyLocale: Locale; policyTitle: string};
export const emptyConsent = (sourceLocale: Locale): ConsentSettings => ({enabled: false, sourceLocale, texts: Object.fromEntries(installationLocales.map(locale => [locale, ""])) as Record<Locale, string>});
export const isPolicyVersion = (value: unknown): value is string => typeof value === "string" && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(value);
export function parseConsentSettings(value: unknown): ConsentSettings {
  if (!value || typeof value !== "object" || Array.isArray(value)) throw Error("Nieprawidłowe ustawienia zgody.");
  const x = value as Record<string, unknown>;
  if (Object.keys(x).sort().join() !== "enabled,sourceLocale,texts" || typeof x.enabled !== "boolean" || !isInstallationLocale(x.sourceLocale) || !x.texts || typeof x.texts !== "object" || Array.isArray(x.texts) || Object.keys(x.texts).sort().join() !== [...installationLocales].sort().join()) throw Error("Nieprawidłowe ustawienia zgody.");
  const result = emptyConsent(x.sourceLocale); result.enabled = x.enabled;
  for (const locale of installationLocales) {
    const text = (x.texts as Record<string, unknown>)[locale];
    if (typeof text !== "string" || text.length > 1000 || /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f<>]/.test(text)) throw Error("Tekst zgody: do 1000 znaków, bez HTML.");
    result.texts[locale] = text.trim();
  }
  return result;
}
export function parseConsentProof(value: unknown): ConsentProof | null {
  if (value === undefined || value === null) return null;
  if (typeof value !== "object" || Array.isArray(value)) throw Error("Nieprawidłowe potwierdzenie zgody.");
  const x = value as Record<string, unknown>;
  if (Object.keys(x).sort().join() !== "accepted,locale,policyLocale,policyVersion,revision,textLocale" || x.accepted !== true || !Number.isSafeInteger(x.revision) || (x.revision as number) < 1 || !isPolicyVersion(x.policyVersion) || !isInstallationLocale(x.locale) || !isInstallationLocale(x.textLocale) || !isInstallationLocale(x.policyLocale)) throw Error("Nieprawidłowe potwierdzenie zgody.");
  return x as ConsentProof;
}
export function resolveConsentText(settings: ConsentSettings, locale: Locale, fallback: Locale) {
  const selected = [locale, fallback, settings.sourceLocale].find(language => settings.texts[language]);
  return selected ? {text: settings.texts[selected], locale: selected} : null;
}

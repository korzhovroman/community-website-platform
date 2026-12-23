export type SiteSettings = { googleSiteVerification: string; ga4MeasurementId: string; analyticsEnabled: boolean; enhancedMeasurementDisabled: boolean };
export const defaultSiteSettings: SiteSettings = { googleSiteVerification: "", ga4MeasurementId: "", analyticsEnabled: false, enhancedMeasurementDisabled: false };
export function parseSiteSettings(input: unknown): SiteSettings {
  if (!input || typeof input !== "object" || Array.isArray(input)) throw new Error("Nieprawidłowe ustawienia.");
  const value = input as Record<string, unknown>;
  if (Object.keys(value).some(key => !Object.hasOwn(defaultSiteSettings, key))) throw new Error("Nieznane ustawienie.");
  if (typeof value.googleSiteVerification !== "string" || typeof value.ga4MeasurementId !== "string" || typeof value.analyticsEnabled !== "boolean" || typeof value.enhancedMeasurementDisabled !== "boolean") throw new Error("Uzupełnij formularz ustawień.");
  const googleSiteVerification = value.googleSiteVerification.trim();
  const ga4MeasurementId = value.ga4MeasurementId.trim().toUpperCase();
  if (googleSiteVerification && !/^[A-Za-z0-9_-]{10,256}$/.test(googleSiteVerification)) throw new Error("Wpisz samą wartość content z tagu weryfikacyjnego Google, bez HTML.");
  if (ga4MeasurementId && !/^G-[A-Z0-9]{4,20}$/.test(ga4MeasurementId)) throw new Error("Identyfikator GA4 musi mieć postać G-…");
  if (value.analyticsEnabled && (!ga4MeasurementId || !value.enhancedMeasurementDisabled)) throw new Error("Podaj identyfikator GA4 i potwierdź wyłączenie pomiaru zaawansowanego w Google Analytics.");
  return { googleSiteVerification, ga4MeasurementId, analyticsEnabled: value.analyticsEnabled, enhancedMeasurementDisabled: value.enhancedMeasurementDisabled };
}
export function analyticsPath(path: string): string | null {
  const pathname = path.split(/[?#]/, 1)[0];
  const bare = pathname.replace(/^\/(pl|uk|en)(?=\/|$)/, "").replace(/\/$/, "") || "/";
  return /^(?:\/|\/(?:o-nas|aktualnosci|kazania|kontakt|wesprzyj-nas|polityka-prywatnosci)|\/(?:aktualnosci|wydarzenia)\/[a-z0-9-]+)$/.test(bare) ? pathname : null;
}

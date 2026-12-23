import {parseTimeZone,legacyTimeZone} from "./time-zone";
export const installationLocales = ["PL", "UA", "EN", "DE", "ES"] as const;
export type InstallationLocale = typeof installationLocales[number];
export const languageNames: Record<InstallationLocale, string> = { PL: "Polski", UA: "Українська", EN: "English", DE: "Deutsch", ES: "Español" };
export type InstallationSettings = { siteName: string; siteLanguages: InstallationLocale[]; defaultLocale: InstallationLocale; adminLocale: InstallationLocale; timeZone?:string; glassEnabled?:boolean };
export type SetupInput = InstallationSettings & { email: string; password: string };
export const defaultInstallation: InstallationSettings = { timeZone:legacyTimeZone,siteName: "Community", siteLanguages: ["PL", "UA", "EN", "DE", "ES"], defaultLocale: "PL", adminLocale: "PL" };
export function isInstallationLocale(value: unknown): value is InstallationLocale { return installationLocales.includes(value as InstallationLocale); }
export function parseInstallationSettings(value: unknown): InstallationSettings {
  if (!value || typeof value !== "object" || Array.isArray(value)) throw Error("Invalid settings.");
  const row = value as Record<string, unknown>;
  if (typeof row.siteName !== "string" || !row.siteName.trim() || row.siteName.length > 120) throw Error("Enter a community name (1–120 characters).");
  if (!Array.isArray(row.siteLanguages) || !row.siteLanguages.length || row.siteLanguages.length > 5 || !row.siteLanguages.every(isInstallationLocale) || new Set(row.siteLanguages).size !== row.siteLanguages.length) throw Error("Select website languages.");
  if (!isInstallationLocale(row.defaultLocale) || !row.siteLanguages.includes(row.defaultLocale)) throw Error("The default language must be enabled.");
  if (!isInstallationLocale(row.adminLocale)) throw Error("Select one administration language.");
  if(row.glassEnabled!==undefined&&typeof row.glassEnabled!=="boolean")throw Error("Invalid glass preference.");
  return { ...(row.timeZone===undefined?{}:{timeZone:parseTimeZone(row.timeZone)}),...(row.glassEnabled===undefined?{}:{glassEnabled:row.glassEnabled}),siteName: row.siteName.trim(), siteLanguages: row.siteLanguages, defaultLocale: row.defaultLocale, adminLocale: row.adminLocale };
}
export function parseSetup(value: unknown): SetupInput {
  const settings = parseInstallationSettings(value);
  const row = value as Record<string, unknown>;
  if (Object.keys(row).some(key => !["siteName", "siteLanguages", "defaultLocale", "adminLocale", "timeZone", "email", "password"].includes(key))) throw Error("Unexpected setup field.");
  if (typeof row.email !== "string" || row.email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(row.email.trim())) throw Error("Enter a valid email address.");
  if (typeof row.password !== "string" || Array.from(row.password).length < 12 || new TextEncoder().encode(row.password).length > 72) throw Error("Use a password of at least 12 characters and at most 72 bytes.");
  return { ...settings, email: row.email.trim().toLowerCase(), password: row.password };
}

export function setupLocale(value:unknown):InstallationLocale{const code=typeof value==="string"?value.toUpperCase():"";return code==="UK"?"UA":isInstallationLocale(code)?code:"PL";}

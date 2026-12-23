import {isInstallationLocale} from "./installation-model";
import "server-only";
import { cookies, headers } from "next/headers";
import { LOCALE_COOKIE, validLocale } from "./i18n";
import { localizedHref,isBuilderPreviewPath } from "./locale-routing";
import { localeTag } from "./i18n";
import { installationState } from "./installation-server";
import { defaultInstallation } from "./installation-model";
import type { Locale } from "./news-model";
export async function configuredInstallation() {
  const state = await installationState().catch(() => null);
  return state?.installed && state.settings ? state.settings : defaultInstallation;
}
export async function serverLocale() {
  const configuration = await configuredInstallation();
  const requestHeaders = await headers();
  if(requestHeaders.get("x-platform-path")==="/install")return validLocale(requestHeaders.get("x-church-locale"));
  if(isBuilderPreviewPath(requestHeaders.get("x-platform-path")??"")){const preview=requestHeaders.get("x-builder-preview-locale");return isInstallationLocale(preview)?preview:configuration.defaultLocale;}
  if (/^\/redakcja(\/|$)/.test(requestHeaders.get("x-platform-path") ?? "")) return configuration.adminLocale;
  const preference = requestHeaders.get("x-church-locale") || (await cookies()).get(LOCALE_COOKIE)?.value;
  return preference && configuration.siteLanguages.includes(validLocale(preference)) ? validLocale(preference) : configuration.defaultLocale;
}
export function siteOrigin() { return (process.env.PUBLIC_SITE_URL || "http://127.0.0.1:43900").replace(/\/$/, ""); }
export async function languageAlternates(path = "/", selected?: Locale) {
  const locale = selected ?? await serverLocale(), origin = siteOrigin();
  const settings = await configuredInstallation();
  return { canonical: origin + localizedHref(path, locale), languages: { ...Object.fromEntries(settings.siteLanguages.map(language => [localeTag(language), origin + localizedHref(path, language)])), "x-default": origin + localizedHref(path, settings.defaultLocale) } };
}

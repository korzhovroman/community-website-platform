"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { defaultInstallation, type InstallationSettings } from "./installation-model";
import type { Locale } from "./news-model";
import { LOCALE_COOKIE, localeTag, translate } from "./i18n";
import { localizedHref, pathLocale, unlocalizedPath,isBuilderPreviewPath } from "./locale-routing";

type LocaleValue = { locale: Locale; setLocale: (locale: Locale) => void; t: (source: string) => string };
const InstallationContext = createContext<InstallationSettings>(defaultInstallation);
export const useInstallation = () => useContext(InstallationContext);
const LocaleContext = createContext<LocaleValue>({ locale: "PL", setLocale: () => {}, t: source => source });
export const useLocale = () => useContext(LocaleContext);
export function LocaleScope({ locale, children }: { locale: Locale; children: React.ReactNode }) {
  return <LocaleContext.Provider value={{ locale, setLocale: () => {}, t: source => translate(source, locale) }}>{children}</LocaleContext.Provider>;
}
export function EditorialInterface({ children }: { children: React.ReactNode }) {
  const { adminLocale } = useInstallation();
  return <LocaleScope locale={adminLocale}><div lang={localeTag(adminLocale)}>{children}</div></LocaleScope>;
}
export function LocaleProvider({ initialLocale, settings = defaultInstallation, children }: { initialLocale: Locale; settings?: InstallationSettings; children: React.ReactNode }) {
  const [locale, updateLocale] = useState(initialLocale);
  const router = useRouter();
  const pathname = usePathname();
  const interfaceLocale = (unlocalizedPath(pathname??"/")==="/install"||isBuilderPreviewPath(pathname??"/")) ? initialLocale : unlocalizedPath(pathname ?? "/").startsWith("/redakcja") ? settings.adminLocale : pathLocale(pathname ?? "/") ?? locale;
  const setLocale = useCallback((next: Locale) => {
    if (!settings.siteLanguages.includes(next)) return;
    updateLocale(next);
    document.cookie = `${LOCALE_COOKIE}=${next}; Path=/; Max-Age=31536000; SameSite=Lax${location.protocol === "https:" ? "; Secure" : ""}`;
    router.replace(localizedHref(location.pathname + location.search + location.hash, next), { scroll: false });
  }, [router, settings.siteLanguages]);
  useEffect(() => { document.documentElement.lang = localeTag(interfaceLocale); }, [interfaceLocale]);
  useEffect(() => {
    const explicit = pathLocale(pathname ?? "/");
    if (explicit) document.cookie = `${LOCALE_COOKIE}=${explicit}; Path=/; Max-Age=31536000; SameSite=Lax${location.protocol === "https:" ? "; Secure" : ""}`;
  }, [pathname]);
  const value = useMemo(() => ({ locale: interfaceLocale, setLocale, t: (source: string) => translate(source, interfaceLocale) }), [interfaceLocale, setLocale]);
  return <InstallationContext.Provider value={settings}><LocaleContext.Provider value={value}>{children}</LocaleContext.Provider></InstallationContext.Provider>;
}

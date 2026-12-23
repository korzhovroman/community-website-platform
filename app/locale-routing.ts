import type { Locale } from "./news-model";
export function pathLocale(pathname: string): Locale | null {
  const match = /^\/(pl|uk|en|de|es)(?=\/|$)/.exec(pathname);
  return match ? match[1] === "uk" ? "UA" : match[1].toUpperCase() as Locale : null;
}
export function unlocalizedPath(pathname: string) {
  return pathname.replace(/^\/(pl|uk|en|de|es)(?=\/|$)/, "") || "/";
}
export function localizedHref(href: string, locale: Locale) {
  if (!href.startsWith("/") || href.startsWith("//")) return href;
  const [pathname] = href.split(/[?#]/, 1);
  const suffix = href.slice(pathname.length);
  const path = unlocalizedPath(pathname);
  if (/^\/(api|_next|images|redakcja|install)(\/|$)/.test(path) || /\.[a-z0-9]+$/i.test(path)) return path + suffix;
  const prefix = locale === "UA" ? "uk" : locale.toLowerCase();
  return `/${prefix}${path === "/" ? "" : path}${suffix}`;
}

export const isBuilderPreviewPath=(path:string)=>/^\/redakcja\/(?:design-preview(?:\/|$)|privacy-preview(?:\/|$)|strony\/podglad\/)/.test(unlocalizedPath(path));

import {setupLocale,isInstallationLocale} from "./app/installation-model";
import { NextResponse, type NextRequest } from "next/server";
import { LOCALE_COOKIE, validLocale } from "./app/i18n";
import { pathLocale, unlocalizedPath,isBuilderPreviewPath } from "./app/locale-routing";

// Native routes handle /pl, /uk and /en. This only supplies the root layout
// with the document language; it never rewrites URLs or decides authorization.
export function proxy(request: NextRequest) {
  const path = unlocalizedPath(request.nextUrl.pathname);
  const locale = path==="/install"?setupLocale(request.nextUrl.searchParams.get("lang")):/^\/redakcja(\/|$)/.test(path) ? "PL" : pathLocale(request.nextUrl.pathname) ?? (request.cookies.has(LOCALE_COOKIE) ? validLocale(request.cookies.get(LOCALE_COOKIE)?.value) : "");
  const headers = new Headers(request.headers);
  const preview=request.nextUrl.searchParams.get("lang");
  headers.set("x-builder-preview-locale",isBuilderPreviewPath(path)&&isInstallationLocale(preview)?preview:"");
  headers.set("x-church-locale", locale);
  headers.set("x-platform-path", request.nextUrl.pathname);
  return NextResponse.next({ request: { headers } });
}
export const config = { matcher: ["/((?!api|_next|images|.*\\..*).*)"] };

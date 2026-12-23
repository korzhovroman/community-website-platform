"use client";
import NextLink from "next/link";
import { usePathname } from "next/navigation";
import type { ComponentProps, MouseEvent } from "react";
import { useLocale, useInstallation } from "./locale-provider";
import { localizedHref, unlocalizedPath,isBuilderPreviewPath } from "./locale-routing";
type LinkProps = ComponentProps<typeof NextLink>;

export function followSamePageAnchor(event: MouseEvent<HTMLAnchorElement>, { scroll, onNavigate }: Pick<LinkProps, "scroll" | "onNavigate">) {
  const anchor = event.currentTarget;
  if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || anchor.hasAttribute("download") || anchor.target && anchor.target !== "_self" || scroll === false) return;
  const target = new URL(anchor.href);
  const current = new URL(window.location.href);
  if (!target.hash || target.origin !== current.origin || target.pathname !== current.pathname || target.search !== current.search) return;
  event.preventDefault();
  let blocked = false;
  onNavigate?.({ preventDefault: () => { blocked = true; } });
  // Native same-document navigation avoids Next.js appending the initial fragment again.
  if (!blocked) window.location.assign(target.href);
}

export default function LocalizedLink({ href, onClick, ...props }: LinkProps) {
  const current = useLocale();
  const settings = useInstallation();
  const path=unlocalizedPath(usePathname()??"/");
  const editorial = path.startsWith("/redakcja");
  const locale = isBuilderPreviewPath(path) ? current.locale : !editorial && settings.siteLanguages.includes(current.locale) ? current.locale : settings.defaultLocale;
  const localized = typeof href === "string" ? localizedHref(href, locale) : { ...href, pathname: href.pathname ? localizedHref(href.pathname, locale) : href.pathname };
  return <NextLink {...props} href={localized} onClick={event => {
    onClick?.(event);
    followSamePageAnchor(event, props);
  }}/>;
}

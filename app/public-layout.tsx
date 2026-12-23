"use client";
import {DesignButtonContent} from "./design/button-content";
import {Brand} from "./site-brand";
export {Brand} from "./site-brand";
import {useSiteDesign} from "./design/context";
import {designMenu} from "./design/model";
import {usePageMenu} from "./site-pages/context";

import { Menu, X } from "lucide-react";
import Link from "./localized-link";
import { useEffect, useId, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { type Locale } from "./news-model";
import { useLocale, useInstallation } from "./locale-provider";
import { unlocalizedPath } from "./locale-routing";
import { GlassMaterial } from "./public-glass";

export function PublicHeader({ onLocale, homepageVisibility }: { locale?: Locale; onLocale?: (locale: Locale) => void; homepageVisibility?: { visit: boolean; about: boolean } }) {
  const design=useSiteDesign();
  const { siteLanguages } = useInstallation();
  const { locale: selectedLocale, setLocale, t } = useLocale();
  const [open, setOpen] = useState(false);
  const header = useRef<HTMLElement>(null), menu = useRef<HTMLElement>(null), toggle = useRef<HTMLButtonElement>(null);
  const menuId = useId();
  const pathname = unlocalizedPath(usePathname() ?? "/");
  const changeLocale = (locale: Locale) => { setOpen(false); setLocale(locale); if (onLocale && onLocale !== setLocale) onLocale(locale); };
  useEffect(() => {
    if (!open) return;
    menu.current?.querySelector("a")?.focus({ preventScroll: true });
    const outside = (event: PointerEvent) => { if (event.target instanceof Node && !header.current?.contains(event.target)) setOpen(false); };
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, [open]);
  useEffect(() => {
    const desktop = matchMedia("(min-width: 1181px)");
    const close = () => { if (desktop.matches) setOpen(false); };
    desktop.addEventListener("change", close);
    return () => desktop.removeEventListener("change", close);
  }, []);
  const customPages=usePageMenu();
  const legacyLinks = [["/wydarzenia", "Wydarzenia"],["/#visit", "Odwiedź nas"], ["/o-nas", "O nas"], ["/aktualnosci", "Aktualności"], ["/kazania", "Nauczanie"], ["/wesprzyj-nas", "Wesprzyj nas"], ["/kontakt", "Kontakt"]].filter(([href]) => href !== "/#visit" || homepageVisibility?.visit !== false).filter(([href]) => href !== "/#about" || homepageVisibility?.about !== false);
  const links=design?designMenu(design,customPages):[...legacyLinks,...customPages.map(page=>[`/strona/${page.slug}`,page.title])].map(([href,label],i)=>({id:String(i),href,label,visible:true,newTab:false}));
  return <header className={`public-header${design?" design-header design-header-"+design.header.layout:""}`} data-position={design?.header.position} ref={header} onKeyDown={event => {
    if (open && event.key === "Escape") { event.preventDefault(); setOpen(false); toggle.current?.focus(); }
  }} onBlur={event => { if (event.relatedTarget instanceof Node && !event.currentTarget.contains(event.relatedTarget)) setOpen(false); }}>
    <div className="header-inner public-glass">
      {!design&&<GlassMaterial/>}
      <Brand />
      <nav className="desktop-nav" aria-label={t("Główna nawigacja")}>{links.map(({id,href,label,newTab}) => <Link key={id} href={href} target={newTab?"_blank":undefined} rel={newTab?"noopener noreferrer":undefined} aria-current={pathname === href ? "page" : undefined}>{href.startsWith("/strona/")?label:t(label)}</Link>)}</nav>
      <div className="header-actions">
        {design?.header.action.enabled&&<Link className="design-header-action button-primary" href={design.header.action.href}><DesignButtonContent>{design.header.action.label}</DesignButtonContent></Link>}
        {design?.header.showLanguages!==false&&<div className="language-switcher" aria-label={t("Język strony")}>{siteLanguages.map(option => <button key={option} className={option === selectedLocale ? "active" : ""} onClick={() => changeLocale(option)} aria-pressed={option === selectedLocale}>{option}</button>)}</div>}
        <button ref={toggle} className="menu-button" aria-label={open ? t("Zamknij menu") : t("Otwórz menu")} aria-expanded={open} aria-controls={menuId} onClick={() => setOpen(value => !value)}>{open ? <X aria-hidden="true"/> : <Menu aria-hidden="true"/>}</button>
      </div>
    </div>
    {open && <nav ref={menu} id={menuId} className="mobile-menu public-glass" aria-label={t("Menu mobilne")}>{!design&&<GlassMaterial/>}{links.map(({id,href,label,newTab}) => <Link key={id} href={href} target={newTab?"_blank":undefined} rel={newTab?"noopener noreferrer":undefined} aria-current={pathname === href ? "page" : undefined} onClick={() => setOpen(false)}>{href.startsWith("/strona/")?label:t(label)}</Link>)}</nav>}
  </header>;
}

export { PublicFooter, FooterSocials } from "./public-footer";

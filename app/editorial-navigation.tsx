"use client";
import {useEditorialText} from "./editorial-ui-text";
import { useEffect, useRef, useState } from "react";
import { ChevronDown, Headphones, Newspaper, Monitor, CalendarClock, Settings, Menu, X, LogOut, KeyRound } from "lucide-react";
import Image from "next/image";
import { editorialGroups, type EditorialSection, type EditorRole } from "./editorial-navigation-model";
const icons = { sermons: Headphones, content: Newspaper, website: Monitor, appointments: CalendarClock, settings: Settings };
export function EditorialNavigation({ section, role, busy, onSelect, onSignOut, onSite }: { section: EditorialSection; role: EditorRole; busy: boolean; onSelect: (section: EditorialSection) => boolean; onSignOut: () => void; onSite: () => void }) {
  const t=useEditorialText();
  const [open, setOpen] = useState(false);
  const [expanded, setExpanded] = useState("");
  const aside = useRef<HTMLElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  function close() { setOpen(false); toggle.current?.focus(); }
  function select(next: EditorialSection) { if (onSelect(next)) { setOpen(false); setExpanded(""); } }
  useEffect(() => {
    if (!open) return;
    aside.current?.querySelector<HTMLButtonElement>("nav button")?.focus();
    const escape = (event: KeyboardEvent) => { if (event.key === "Escape") { setOpen(false); toggle.current?.focus(); } };
    document.addEventListener("keydown", escape); return () => document.removeEventListener("keydown", escape);
  }, [open]);
  return <>
    <button ref={toggle} className="admin-mobile-toggle" type="button" aria-expanded={open} aria-controls="editorial-navigation" onClick={() => setOpen(!open)}>{open ? <X aria-hidden="true"/> : <Menu aria-hidden="true"/>} {t("Menu")}</button>
    {open && <button className="admin-nav-scrim" aria-label={t("Zamknij menu")} onClick={close}/>}
    <aside ref={aside} id="editorial-navigation" className={`admin-sidebar admin-navigation${open ? " open" : ""}`}>
      <button type="button" className="brand admin-brand" aria-label={t("Zobacz stronę zboru")} disabled={busy} onClick={onSite}><Image src="/images/logo.png" alt="" width={50} height={50} priority/></button>
      <nav aria-label={t("Panel redakcyjny")}>{editorialGroups(role).map(group => {
        const Icon = icons[group.id as keyof typeof icons];
        const active = group.items.some(item => item.id === section);
        const single = group.items.length === 1;
        const show = expanded ? expanded === group.id : active;
        return <div key={group.id} className="admin-nav-group"><button type="button" className={`admin-nav-heading${active ? " active" : ""}`} disabled={busy} aria-current={single && active ? "page" : undefined} aria-expanded={single ? undefined : show} aria-controls={single ? undefined : `editorial-group-${group.id}`} onClick={() => single ? select(group.items[0].id) : setExpanded(show ? "closed" : group.id)}><Icon aria-hidden="true"/><span>{t(group.label)}</span>{!single && <ChevronDown aria-hidden="true"/>}</button>{!single && show && <div className="admin-nav-children" id={`editorial-group-${group.id}`}>{group.items.map(item => <button type="button" disabled={busy} key={item.id} aria-current={section === item.id ? "page" : undefined} className={section === item.id ? "active" : ""} onClick={() => select(item.id)}>{t(item.label)}</button>)}</div>}</div>;
      })}</nav>
      <details className="admin-profile"><summary><span className="avatar">{role === "administrator" ? "AD" : "AU"}</span><span>{role === "administrator" ? t("Administrator") : t("Autor")}</span><ChevronDown aria-hidden="true"/></summary><div><button type="button" disabled={busy} onClick={() => select("account")}><KeyRound aria-hidden="true"/> {t("Moje konto")}</button><button type="button" disabled={busy} onClick={onSignOut}><LogOut aria-hidden="true"/> {t("Wyloguj się")}</button></div></details>
    </aside>
  </>;
}

"use client";
import { useCommunityProfile } from "./profile/context";
import {EditorialFormBoundary} from "./editorial-validation";
import {editorialText} from "./editorial-text";
import {useEditorialText} from "./editorial-ui-text";
import { useInstallation } from "./locale-provider";
/* eslint-disable @next/next/no-img-element -- dynamic editor previews intentionally bypass the image optimizer for browser compatibility */

import { ArrowRight, Check, Plus, Save, Search, Trash2 } from "lucide-react";
import { editorialHistoryEntry, installEditorialHistory } from "./editorial-history";
import { EditorialNavigation } from "./editorial-navigation";
import { editorialSection, editorialUrl, type EditorialSection } from "./editorial-navigation-model";
import { useContentBulk } from "./content-bulk";
import { useRouter } from "next/navigation";
import dynamic from "next/dynamic";
import { FormEvent, useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import {
  emptyTranslation, initialNews, locales,
  type Locale, type NewsItem, type NewsStatus,
} from "./news-model";
const EventAdmin = dynamic(() => import("./event-admin").then(module => module.EventAdmin));
const AppointmentAdmin = dynamic(() => import("./appointment-admin").then(module => module.AppointmentAdmin));
const UserAdmin = dynamic(() => import("./user-admin").then(module => module.UserAdmin));
const SermonAdmin = dynamic(() => import("./sermon-admin").then(module => module.SermonAdmin));
import { AdminLogin } from "./editorial-login";
const RichTextEditor = dynamic(() => import("./rich-text-editor").then(module => module.RichTextEditor));
const WeeklyPrayerAdmin = dynamic(() => import("./weekly-prayer-admin").then(module => module.WeeklyPrayerAdmin));
const HomepageAdmin = dynamic(() => import("./homepage-admin").then(module => module.HomepageAdmin));

const DesignAdmin = dynamic(() => import("./design/admin").then(module => module.DesignAdmin));
const CalendarAdmin = dynamic(() => import("./calendar-admin").then(module => module.CalendarAdmin));
const BuilderAdmin = dynamic(() => import("./builder-admin").then(module => module.BuilderAdmin));
const SmtpAdmin = dynamic(() => import("./smtp-admin").then(module => module.SmtpAdmin));
const ParticipantDataAdmin = dynamic(() => import("./participant-data/admin").then(module => module.ParticipantDataAdmin));
const ConsentAdmin = dynamic(() => import("./rsvp-consent/admin").then(module => module.ConsentAdmin));
const PrivacyAdmin = dynamic(() => import("./privacy/admin").then(module => module.PrivacyAdmin));
const ProfileAdmin = dynamic(() => import("./profile-admin").then(module => module.ProfileAdmin));
const SiteSettingsAdmin = dynamic(() => import("./site-settings-admin").then(module => module.SiteSettingsAdmin));
const AccountSettings = dynamic(() => import("./account-settings").then(module => module.AccountSettings));

const SupportAdmin = dynamic(() => import("./support-admin").then(module => module.SupportAdmin));

type EditorialRole = "administrator" | "author";

const toLocalDateTime = (value: string) => value ? new Date(new Date(value).getTime() - new Date(value).getTimezoneOffset() * 60000).toISOString().slice(0, 16) : "";
const fromLocalDateTime = (value: string) => value ? new Date(value).toISOString() : "";

function StatusBadge({ status }: { status: NewsStatus }) {
  const t=useEditorialText(); return <span className={`status-badge status-${status.toLowerCase()}`}>{t(status)}</span>; }

function AdminPanel({ onSite, onPasswordChanged, onSignOut, news, setNews, token, role }: { onSite: () => void; onSignOut: () => Promise<void>; onPasswordChanged: (notice: string) => void; news: NewsItem[]; setNews: React.Dispatch<React.SetStateAction<NewsItem[]>>; token: string; role: EditorialRole }) {
  const t=useEditorialText();
  const { defaultLocale, siteName } = useInstallation();
  const profile = useCommunityProfile();
  const [section, setSection] = useState<EditorialSection>(() => editorialSection(typeof window === "undefined" ? "" : window.location.search, role));
  const [moduleDirty, setModuleDirty] = useState(false);
  const [shellNotice, setShellNotice] = useState("");
  const [newsStatus, setNewsStatus] = useState<NewsStatus | "">("");
  const [childBulkBusy, setChildBulkBusy] = useState(false);
  const [newsQuery, setNewsQuery] = useState("");
  const [prayerDirty, setPrayerDirty] = useState(false);
  const [supportDirty, setSupportDirty] = useState(false);
  const [homepageDirty, setHomepageDirty] = useState(false);
  const [accountDirty, setAccountDirty] = useState(false);
  const [activeId, setActiveId] = useState(news[0]?.id ?? "");
  const [activeLocale, setActiveLocale] = useState<Locale>(defaultLocale);
  const [notice, setNotice] = useState("");
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [selectedFileName, setSelectedFileName] = useState("");
  const [dirty, setDirty] = useState(false);
  const savedNews = useRef(news);
  useEffect(() => { if (!dirty) savedNews.current = news; }, [news, dirty]);
  const discardNewsChanges = useCallback(() => { if (dirty) setNews(savedNews.current); }, [dirty, setNews]);
  const active = news.find(item => item.id === activeId) ?? news[0];
  const updateActive = (change: Partial<NewsItem>) => { setDirty(true); setNews(items => items.map(item => item.id === active?.id ? { ...item, ...change } : item)); };
  const updateTranslation = (change: Partial<NewsItem["translations"][Locale]>) => {
    if (!active) return;
    const current = active.translations[activeLocale];
    const next = { ...current, ...change };
    if (change.title !== undefined) next.status = change.title.trim() ? (current.status === "brak" ? "robocze" : current.status) : "brak";
    updateActive({ translations: { ...active.translations, [activeLocale]: next } });
  };
  const createItem = () => {
    if (dirty && !window.confirm(t("Odrzucić niezapisane zmiany?"))) return;
    discardNewsChanges();
    const item: NewsItem = { id: crypto.randomUUID(), slug: "", category: "Aktualność", date: "Szkic przed chwilą", status: "Szkic", audience: "publiczne", featured: true, urgent: false, publishAt: "", unpublishAt: "", pinnedUntil: "", urgentUntil: "", archived: false, imageUrl: "", imageCredit: "", imageRightsConfirmed: false, translations: { PL: { title: "Nowa aktualność", excerpt: "", body: "", imageAlt: "", status: "robocze" }, UA: emptyTranslation(), EN: emptyTranslation(), DE: emptyTranslation(), ES: emptyTranslation() } };
    item.translations.PL=emptyTranslation();item.translations[defaultLocale]={...emptyTranslation(),title:editorialText("Nowa aktualność",defaultLocale),status:"robocze"};
    setNews(items => [item, ...items]); setActiveId(item.id); setActiveLocale(defaultLocale); setDirty(true);
  };
  const save = async (publish = false, overrides: Partial<NewsItem> = {}) => {
    if (!active) return;
    if (!active.translations[defaultLocale].title.trim()) { setActiveLocale(defaultLocale); setNotice("Uzupełnij tytuł w domyślnym języku strony."); return; }
    const item: NewsItem = { ...active, ...overrides, status: publish ? "Opublikowane" : (overrides.status ?? active.status), date: publish ? "Opublikowano przed chwilą" : active.date };
    setSaving(true); setNotice("");
    try {
      const response = await fetch("/api/news", { method: "PUT", headers: { "content-type": "application/json", authorization: `Bearer ${token}` }, body: JSON.stringify(item) });
      const result = await response.json() as { error?: string; item?: NewsItem };
      if (!response.ok) throw new Error(result.error || "Nie udało się zapisać.");
      const saved = result.item ?? item;
      setNews(items => items.map(existing => existing.id === item.id ? saved : existing));
      setDirty(false);
      setNotice(publish ? "Aktualność opublikowana i zapisana." : "Zmiany zapisane w bazie.");
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Nie udało się zapisać.");
    } finally {
      setSaving(false); window.setTimeout(() => setNotice(""), 3600);
    }
  };
  const uploadImage = async (file?: File) => {
    if (!active || !file) return;
    setSelectedFileName(file.name);
    if (!["image/jpeg", "image/png", "image/webp", "image/avif"].includes(file.type)) { setNotice("Wybierz obraz JPG, PNG, WebP lub AVIF."); return; }
    if (file.size > 8 * 1024 * 1024) { setNotice("Obraz może mieć maksymalnie 8 MB."); return; }
    setUploading(true); setNotice("");
    try {
      const form = new FormData(); form.set("file", file); form.set("newsId", active.id);
      const response = await fetch(new URL("/api/news/upload", window.location.origin).toString(), { method: "POST", headers: { authorization: `Bearer ${token}` }, body: form });
      const raw = await response.text();
      const result = (() => { try { return JSON.parse(raw) as { url?: string; error?: string; attached?: boolean }; } catch { return { error: raw || `Błąd serwera (${response.status}).` }; } })();
      if (!response.ok || !result.url) throw new Error(result.error || "Nie udało się przesłać obrazu.");
      const hadUnsavedChanges = dirty;
      updateActive({ imageUrl: result.url });
      if (result.attached && !hadUnsavedChanges) setDirty(false);
      setNotice(result.attached ? "Obraz przesłany i od razu dodany do aktualności." : "Obraz przesłany. Potwierdź prawa i kliknij Zapisz, aby dodać go do aktualności.");
    } catch (error) { const message = error instanceof Error ? error.message : ""; setNotice(message === "The string did not match the expected pattern." ? "Przeglądarka nie mogła odczytać pliku. Spróbuj ponownie lub zapisz obraz jako JPG albo PNG." : message || "Nie udało się przesłać obrazu."); }
    finally { setUploading(false); }
  };
  const uploadInlineImage = async (file: File) => {
    if (!active) throw new Error("Najpierw wybierz aktualność.");
    if (!["image/jpeg", "image/png", "image/webp", "image/avif"].includes(file.type)) throw new Error("Wybierz obraz JPG, PNG, WebP lub AVIF.");
    if (file.size > 8 * 1024 * 1024) throw new Error("Obraz może mieć maksymalnie 8 MB.");
    setDirty(true); // Prevent a bulk operation while an inline image is being uploaded.
    const form = new FormData(); form.set("file", file); form.set("newsId", active.id); form.set("purpose", "inline");
    const response = await fetch(new URL("/api/news/upload", window.location.origin).toString(), { method: "POST", headers: { authorization: `Bearer ${token}` }, body: form });
    const raw = await response.text();
    const result = (() => { try { return JSON.parse(raw) as { url?: string; error?: string }; } catch { return { error: raw || `Błąd serwera (${response.status}).` }; } })();
    if (!response.ok || !result.url) throw new Error(result.error || "Nie udało się przesłać obrazu.");
    setNotice("Obraz dodany do treści. Kliknij Zapisz, aby zachować zmiany.");
    return result.url;
  };
  const deleteItem = async () => {
    if (!active) return;
    const title = active.translations[defaultLocale].title || "Bez tytułu";
    if (!window.confirm(t("Usunąć aktualność „{v0}”? Tej operacji nie można cofnąć.",{v0:title}))) return;
    setDeleting(true); setNotice("");
    try {
      const response = await fetch("/api/news", { method: "DELETE", headers: { "content-type": "application/json", authorization: `Bearer ${token}` }, body: JSON.stringify({ id: active.id, imageUrl: active.imageUrl, bodies: locales.map(locale => active.translations[locale].body) }) });
      const result = await response.json() as { error?: string; deleted?: boolean };
      if (!response.ok || !result.deleted) throw new Error(result.error || "Nie udało się usunąć aktualności.");
      const remaining = news.filter(item => item.id !== active.id);
      setNews(remaining); setActiveId(remaining[0]?.id ?? ""); setActiveLocale(defaultLocale); setDirty(false);
      setNotice("Aktualność została trwale usunięta.");
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Nie udało się usunąć aktualności.");
    } finally {
      setDeleting(false); window.setTimeout(() => setNotice(""), 3600);
    }
  };
  const visibleNews = news.filter(item => (!newsStatus || item.status === newsStatus) && `${item.translations[defaultLocale].title} ${item.category}`.toLocaleLowerCase().includes(newsQuery.toLocaleLowerCase()));
  const newsBulk = useContentBulk<NewsItem>({ kind: "news", items: news, visible: visibleNews, token, blocked: saving || deleting || uploading, dirty, title: item => item.translations[defaultLocale].title || "Bez tytułu", onResult: result => {
    setNews(previous => previous.filter(item => !result.deletedIds.includes(item.id)).map(item => result.items.find(updated => updated.id === item.id) ?? item));
    setActiveId(current => result.deletedIds.includes(current) ? news.find(item => !result.deletedIds.includes(item.id))?.id ?? "" : current);
  } });
  const isDirty = section === "news" ? dirty : moduleDirty || prayerDirty || homepageDirty || supportDirty || accountDirty;
  const isBusy = childBulkBusy || newsBulk.busy || saving || deleting || uploading;
  const leaveEditor = useCallback(() => !isBusy && (!isDirty || window.confirm(t("Masz niezapisane zmiany. Opuścić ten widok?"))), [isBusy, isDirty, t]);
  const resetEditor = useCallback(() => {
    if (section === "news") discardNewsChanges();
    setDirty(false); setModuleDirty(false); setPrayerDirty(false); setHomepageDirty(false); setSupportDirty(false); setAccountDirty(false);
  }, [section, discardNewsChanges]);
  const changeSection = useCallback((next: EditorialSection) => {
    if (next === section) return true;
    if (!leaveEditor()) return false;
    resetEditor(); setSection(next); setShellNotice("");
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    window.history.pushState(editorialHistoryEntry(window.history.state), "", editorialUrl(window.location.href, next));
    return true;
  }, [section, leaveEditor, resetEditor]);
  useEffect(() => installEditorialHistory(window, section, role, leaveEditor, next => {
    resetEditor(); if (next) setSection(next);
  }), [section, role, leaveEditor, resetEditor]);
  useEffect(() => {
    if (!isDirty && !isBusy) return;
    const guard = (event: BeforeUnloadEvent) => { event.preventDefault(); event.returnValue = ""; };
    window.addEventListener("beforeunload", guard); return () => window.removeEventListener("beforeunload", guard);
  }, [isDirty, isBusy]);
  const previewSite = () => { if (leaveEditor()) { resetEditor(); onSite(); } };
  const signOut = async () => { if (!leaveEditor()) return; try { await onSignOut(); } catch { setShellNotice("Nie udało się zakończyć sesji. Spróbuj ponownie."); } };
  return <EditorialFormBoundary className="admin-shell">
    <EditorialNavigation section={section} role={role} busy={isBusy} onSite={previewSite} onSelect={changeSection} onSignOut={() => void signOut()}/>
    <div className="admin-main"><header className="admin-topbar"><strong>{profile?.name ?? siteName}</strong><div>{isBusy && <span role="status">{t("Trwa operacja…")}</span>}<button className="preview-button" disabled={isBusy} onClick={previewSite}>{t("Zobacz stronę")} <ArrowRight aria-hidden="true"/></button></div></header>
      {shellNotice && <p className="user-notice" role="alert">{t(shellNotice)}</p>}
      {["design","theme","footer"].includes(section) && role === "administrator" ? <DesignAdmin key={section} token={token} initialTab={section==="footer"?"footer":"theme"} onDirtyChange={setAccountDirty} onBusyChange={setChildBulkBusy}/> : section === "calendar" && role === "administrator" ? <CalendarAdmin token={token} onDirtyChange={setAccountDirty} onBusyChange={setChildBulkBusy}/> : section === "pages" && role === "administrator" ? <BuilderAdmin key={section} mode={section} token={token} onDirtyChange={setAccountDirty} onBusyChange={setChildBulkBusy}/> : section === "smtp" && role === "administrator" ? <SmtpAdmin token={token} onDirtyChange={setAccountDirty} onBusyChange={setChildBulkBusy} onSessionReset={onPasswordChanged}/> : section === "participant-data" && role === "administrator" ? <ParticipantDataAdmin token={token} onDirtyChange={setAccountDirty} onBusyChange={setChildBulkBusy}/> : section === "consent" && role === "administrator" ? <ConsentAdmin token={token} onDirtyChange={setAccountDirty} onBusyChange={setChildBulkBusy}/> : section === "privacy" && role === "administrator" ? <PrivacyAdmin token={token} onDirtyChange={setAccountDirty} onBusyChange={setChildBulkBusy}/> : section === "profile" && role === "administrator" ? <ProfileAdmin token={token} onDirtyChange={setAccountDirty} onBusyChange={setChildBulkBusy}/> : section === "site-settings" && role === "administrator" ? <SiteSettingsAdmin token={token} onDirtyChange={setAccountDirty} onBusyChange={setChildBulkBusy}/> : section === "account" ? <AccountSettings token={token} onPasswordChanged={onPasswordChanged} onDirtyChange={setAccountDirty} onBusyChange={setChildBulkBusy}/> : section === "support" ? <SupportAdmin token={token} role={role} onDirtyChange={setSupportDirty} onBusyChange={setChildBulkBusy}/> : ["homepage", "gatherings", "about", "social-news", "contact", "footer"].includes(section) && role === "administrator" ? <HomepageAdmin key={section} module={section as "homepage" | "gatherings" | "about" | "social-news" | "contact" | "footer"} token={token} onDirtyChange={setHomepageDirty} onBusyChange={setChildBulkBusy}/> : section === "weeklyPrayer" ? <WeeklyPrayerAdmin token={token} onDirtyChange={setPrayerDirty} onBulkBusyChange={setChildBulkBusy}/> : section === "sermons" ? <SermonAdmin token={token} onDirtyChange={setModuleDirty} onBulkBusyChange={setChildBulkBusy} /> : section === "users" && role === "administrator" ? <UserAdmin token={token} onDirtyChange={setModuleDirty} onBusyChange={setChildBulkBusy} /> : section === "events" ? <EventAdmin token={token} onDirtyChange={setModuleDirty} onBulkBusyChange={setChildBulkBusy} /> : section === "appointments" && role === "administrator" ? <AppointmentAdmin token={token} onDirtyChange={setModuleDirty} onBusyChange={setChildBulkBusy} /> : <main className="admin-content"><div className="admin-heading"><div><p className="eyebrow">{t("Treści publiczne")}</p><h1>{t("Aktualności")}</h1><p>{t("Twórz, tłumacz, planuj i publikuj — wszystko w jednym miejscu.")}</p></div><button className="button button-primary" disabled={newsBulk.busy} onClick={createItem}><Plus />  {t("Nowa aktualność")}</button></div>
        <div className="editor-layout"><section className="content-list" aria-label={t("Lista aktualności")}><div className="list-toolbar"><div><Search /><input aria-label={t("Szukaj aktualności")} placeholder={t("Szukaj aktualności")} value={newsQuery} onChange={event => setNewsQuery(event.target.value)} /></div><select aria-label={t("Status aktualności")} value={newsStatus} onChange={event => setNewsStatus(event.target.value as NewsStatus | "")}><option value="">{t("Wszystkie statusy")}</option>{(["Opublikowane", "Zaplanowane", "Szkic", "Archiwalne"] as const).map(status => <option key={status} value={status}>{t(status)}</option>)}</select></div>{newsBulk.toolbar}{visibleNews.map(item => { const ready = locales.filter(locale => item.translations[locale].title); return <div key={item.id} className="content-select-row">{newsBulk.checkbox(item)}<button disabled={isBusy} className={`content-item ${item.id === activeId ? "selected" : ""}`} onClick={() => { if (item.id !== activeId && (!dirty || window.confirm(t("Odrzucić niezapisane zmiany?")))) { discardNewsChanges(); setActiveId(item.id); setDirty(false); } }}><div className="content-item-copy"><span className="content-date">{t(item.date.split(",")[0])}</span><h3>{item.translations[defaultLocale].title || t("Bez tytułu")}</h3><p>{["Aktualność","Spotkanie","Wspólnota","Misja","Ważny komunikat"].includes(item.category)?t(item.category):item.category} · {ready.join(" / ") || t("brak tłumaczeń")}</p></div><StatusBadge status={item.status} /></button></div>; })}</section>
          <section className="content-editor" aria-label={t("Edytor aktualności")} inert={newsBulk.busy}><div className="editor-header"><div><StatusBadge status={active?.status ?? "Szkic"} /><span className={dirty ? "unsaved-label" : "saved-label"}>{dirty ? t("Niezapisane zmiany") : t("Wszystkie zmiany zapisane")}</span></div><div className="editor-header-actions"><button type="button" className="header-save" disabled={saving || !active} onClick={() => void save(false)}><Save />  {t("Zapisz")}</button><button className="header-publish" disabled={saving || !active} onClick={() => void save(true)}>{t("Opublikuj")} <ArrowRight /></button></div></div>
            {active && <form onSubmit={(e: FormEvent) => { e.preventDefault(); void save(false); }}>
              <fieldset className="translation-fieldset"><legend>{t("Wersja językowa")}</legend><div className="language-tabs">{locales.map(locale => <button type="button" key={locale} className={activeLocale === locale ? "active" : ""} onClick={() => setActiveLocale(locale)}>{locale} {active.translations[locale].status === "gotowe" ? <Check /> : <span>{t(active.translations[locale].status)}</span>}</button>)}</div></fieldset>
              <label>{t("Tytuł —")} {activeLocale}<input value={active.translations[activeLocale].title} onChange={e => updateTranslation({ title: e.target.value })} required={activeLocale === "PL"} placeholder={activeLocale === "PL" ? t("Tytuł aktualności") : t("Dodaj tłumaczenie tytułu")} /></label>
              <label className="translation-status">{t("Stan tłumaczenia")}<select value={active.translations[activeLocale].status} onChange={e => updateTranslation({ status: e.target.value as NewsItem["translations"][Locale]["status"] })}><option value="gotowe">{t("Gotowe")}</option><option value="robocze">{t("Robocze")}</option><option value="brak">{t("Brak")}</option></select></label>
              <div className="field-row"><label>{t("Typ")}<select value={active.category} onChange={e => updateActive({ category: e.target.value })}><option value="Aktualność">{t("Aktualność")}</option><option value="Spotkanie">{t("Spotkanie")}</option><option value="Wspólnota">{t("Wspólnota")}</option><option value="Misja">{t("Misja")}</option><option value="Ważny komunikat">{t("Ważny komunikat")}</option></select></label><label>{t("Odbiorcy")}<select value={active.audience} onChange={e => updateActive({ audience: e.target.value as NewsItem["audience"] })}><option value="publiczne">{t("Wszyscy — publiczne")}</option><option value="zalogowani">{t("Tylko zalogowani")}</option><option value="członkowie">{t("Tylko członkowie")}</option></select><small className={`audience-hint audience-${active.audience}`}>{active.audience === "publiczne" ? t("Widoczna dla każdego na stronie i w aktualnościach.") : active.audience === "zalogowani" ? t("Ukryta na stronie publicznej. Będzie widoczna po zalogowaniu w strefie użytkownika.") : t("Ukryta na stronie publicznej. Będzie widoczna wyłącznie w strefie członków.")}</small></label></div>
              <label>{t("Krótki opis —")} {activeLocale}<textarea rows={5} value={active.translations[activeLocale].excerpt} onChange={e => updateTranslation({ excerpt: e.target.value })} placeholder={t("Najważniejsza informacja w 2–3 zdaniach")} /></label>
              <div className="rich-editor-field"><span>{t("Pełna treść —")} {activeLocale}</span><RichTextEditor key={`${active.id}:${activeLocale}`} value={active.translations[activeLocale].body} onChange={body => updateTranslation({ body })} onUploadImage={uploadInlineImage} /></div>
              <fieldset className="media-fieldset"><legend>{t("Obraz publikacji")}</legend><input className="native-file-input" type="file" accept=".jpg,.jpeg,.png,.webp,.avif,image/jpeg,image/png,image/webp,image/avif" disabled={uploading} onChange={e => void uploadImage(e.target.files?.[0])} /><small className="upload-hint" aria-live="polite">{uploading ? t("Przesyłanie: {v0}… Nie zamykaj strony.",{v0:selectedFileName || "obraz"}) : selectedFileName ? t("Wybrano: {v0}",{v0:selectedFileName}) : t("Maksymalny rozmiar: 8 MB. JPG, PNG, WebP lub AVIF.")}</small>{active.imageUrl && <><img src={active.imageUrl} alt={t("Podgląd obrazu aktualności")} className="editor-image-preview" />{!active.imageRightsConfirmed && <small className="upload-save-reminder">{t("Potwierdź prawa i zapisz zmiany, aby obraz pojawił się w aktualności.")}</small>}</>}<label>{t("Alt obrazu —")} {activeLocale}<input value={active.translations[activeLocale].imageAlt} onChange={e => updateTranslation({ imageAlt: e.target.value })} placeholder={t("Co przedstawia obraz?")} /></label><label>{t("Autor / źródło obrazu")}<input value={active.imageCredit} onChange={e => updateActive({ imageCredit: e.target.value })} /></label><label className="check-label"><input type="checkbox" checked={active.imageRightsConfirmed} onChange={e => updateActive({ imageRightsConfirmed: e.target.checked })} />  {t("Potwierdzam prawo do publikacji tego obrazu")}</label></fieldset>
              <fieldset className="schedule-fieldset"><legend>{t("Publikacja i widoczność")}</legend><div className="field-row"><label>{t("Publikuj od")}<input type="datetime-local" value={toLocalDateTime(active.publishAt)} onChange={e => updateActive({ publishAt: fromLocalDateTime(e.target.value) })} /></label><label>{t("Zdejmij automatycznie")}<input type="datetime-local" value={toLocalDateTime(active.unpublishAt)} onChange={e => updateActive({ unpublishAt: fromLocalDateTime(e.target.value) })} /></label></div><div className="field-row"><label>{t("Przypnij do")}<input type="datetime-local" value={toLocalDateTime(active.pinnedUntil)} onChange={e => updateActive({ pinnedUntil: fromLocalDateTime(e.target.value) })} /></label><label>{t("Pilny baner do")}<input type="datetime-local" value={toLocalDateTime(active.urgentUntil)} onChange={e => updateActive({ urgentUntil: fromLocalDateTime(e.target.value) })} /></label></div></fieldset>
              <div className="publishing-options"><label><input type="checkbox" checked={active.featured} onChange={e => updateActive({ featured: e.target.checked })} />  {t("Pokaż na stronie głównej")}</label><label><input type="checkbox" checked={active.urgent} onChange={e => updateActive({ urgent: e.target.checked })} />  {t("Oznacz jako pilne")}</label></div>{active.urgent && <small className="urgent-visibility-note">{t("Baner jest widoczny")} {active.audience === "publiczne" ? t("dla wszystkich odwiedzających") : active.audience === "zalogowani" ? t("tylko po zalogowaniu") : t("tylko dla członków")}{t(". Nie zależy od opcji „Pokaż na stronie głównej”.")}</small>}<div className="editor-actions"><button type="button" className="delete-button" disabled={saving || deleting} onClick={() => void deleteItem()}><Trash2 /> {deleting ? t("Usuwanie…") : t("Usuń")}</button><button type="button" className="archive-button" disabled={saving || deleting || active.archived} onClick={() => void save(false, { archived: true, status: "Archiwalne" })}>{t("Archiwizuj")}</button></div>
            </form>}{notice && <output className="save-notice"><Check /> {t(notice)}</output>}
          </section></div>
      </main>}
    </div>
  </EditorialFormBoundary>;
}

const subscribeHydration = () => () => {};
const browserHydrated = () => true;
const serverHydrated = () => false;

export function ChurchApp() {
  const router = useRouter();
  const [loginNotice, setLoginNotice] = useState("");
  const hydrated = useSyncExternalStore(subscribeHydration, browserHydrated, serverHydrated);
  const [news, setNews] = useState<NewsItem[]>(initialNews); const [token, setToken] = useState(() => typeof window === "undefined" ? "" : sessionStorage.getItem("news_author_token") ?? ""); const [role, setRole] = useState<EditorialRole | null>(() => { if (typeof window === "undefined") return null; const stored = sessionStorage.getItem("editorial_role"); return stored === "administrator" || stored === "author" ? stored : null; });
  useEffect(() => { let cancelled = false; const load = async () => { try { let effectiveToken = token; if (token) { const refreshToken = sessionStorage.getItem("news_author_refresh_token") ?? ""; const sessionResponse = await fetch("/api/auth/session", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ token, refreshToken }) }); if (!sessionResponse.ok) { sessionStorage.removeItem("news_author_token"); sessionStorage.removeItem("news_author_refresh_token"); sessionStorage.removeItem("editorial_role"); if (!cancelled) { setToken(""); setRole(null); } return; } const session = await sessionResponse.json() as { accessToken?: string; refreshToken?: string; role?: EditorialRole }; if (session.role) { sessionStorage.setItem("editorial_role", session.role); if (!cancelled) setRole(session.role); } if (session.accessToken && session.accessToken !== token) { effectiveToken = session.accessToken; sessionStorage.setItem("news_author_token", session.accessToken); if (session.refreshToken) sessionStorage.setItem("news_author_refresh_token", session.refreshToken); if (!cancelled) setToken(session.accessToken); } } if (!effectiveToken) return; const response = await fetch("/api/news?scope=editor", { headers: { authorization: `Bearer ${effectiveToken}` } }); if (!response.ok) return; const result = await response.json() as { items?: NewsItem[] }; if (!cancelled && result.items) setNews(result.items); } catch { /* Zachowaj treść startową przy chwilowym braku sieci. */ } }; void load(); return () => { cancelled = true; }; }, [token]);
  if (!hydrated || !token || !role) return <AdminLogin onSuccess={(nextToken, nextRole) => { setLoginNotice(""); setToken(nextToken); setRole(nextRole); }} notice={loginNotice} onCancel={() => router.push("/")} />;
  const clearLogin = () => {
    sessionStorage.removeItem("news_author_token"); sessionStorage.removeItem("news_author_refresh_token"); sessionStorage.removeItem("editorial_role");
    setToken(""); setRole(null); setNews(initialNews);
  };
  return <AdminPanel onSignOut={async () => {
    const current = await fetch("/api/auth/session", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ token, refreshToken: sessionStorage.getItem("news_author_refresh_token") ?? "" }), signal: AbortSignal.timeout(15000) });
    if (current.status === 401) { clearLogin(); setLoginNotice("Sesja wygasła. Zaloguj się ponownie."); return; }
    if (!current.ok) throw new Error("Nie udało się potwierdzić sesji");
    const session = await current.json() as { accessToken: string };
    const responses = await Promise.all(["/api/auth/session", "/api/auth/member-session"].map(url => fetch(url, { method: "DELETE", headers: { authorization: `Bearer ${session.accessToken}` }, signal: AbortSignal.timeout(15000) })));
    if (responses.some(response => !response.ok)) throw new Error("Wylogowanie niepotwierdzone");
    clearLogin(); setLoginNotice("Wylogowano z panelu.");
  }} onSite={() => router.push("/")} onPasswordChanged={notice => {
    sessionStorage.removeItem("news_author_token"); sessionStorage.removeItem("news_author_refresh_token"); sessionStorage.removeItem("editorial_role");
    setToken(""); setRole(null); setNews(initialNews); setLoginNotice(notice);
  }} news={news} setNews={setNews} token={token} role={role} />;
}

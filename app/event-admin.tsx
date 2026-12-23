"use client";
import {useLocale} from "./locale-provider";
import {localeTag} from "./i18n";

import {useEditorialText} from "./editorial-ui-text";
import { useInstallation } from "./locale-provider";
/* eslint-disable @next/next/no-img-element -- draft event media must not enter a public optimizer cache */

import { useContentBulk } from "./content-bulk";
import dynamic from "next/dynamic";
import { ArrowRight, CalendarDays, Check, Plus, Save, Search, Trash2 } from "lucide-react";
import { FormEvent, useEffect, useMemo, useState } from "react";
import { emptyEvent, eventIsUpcoming, type EventItem, type EventStatus } from "./event-model";
import { locales, type Locale } from "./news-model";

const RichTextEditor = dynamic(() => import("./rich-text-editor").then(module => module.RichTextEditor));

const toLocalDateTime = (value: string) => value ? new Date(new Date(value).getTime() - new Date(value).getTimezoneOffset() * 60000).toISOString().slice(0, 16) : "";
const fromLocalDateTime = (value: string) => value ? new Date(value).toISOString() : "";

function StatusBadge({ status }: { status: EventStatus }) {
  const t=useEditorialText();
  return <span className={`status-badge status-${status.toLowerCase()}`}>{t(status)}</span>;
}

export function EventAdmin({ token, onBulkBusyChange, onDirtyChange }: { token: string; onBulkBusyChange?: (busy: boolean) => void; onDirtyChange?: (dirty: boolean) => void }) {
  const t=useEditorialText();
  const {locale:adminLocale}=useLocale();
  const { defaultLocale } = useInstallation();
  const [now] = useState(() => Date.now());
  const [events, setEvents] = useState<EventItem[]>([]);
  const [activeId, setActiveId] = useState("");
  const [activeLocale, setActiveLocale] = useState<Locale>(defaultLocale);
  const [query, setQuery] = useState("");
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [dirty, setDirty] = useState(false);

  useEffect(() => {
    let cancelled = false;
    void fetch("/api/events?scope=editor", { headers: { authorization: `Bearer ${token}` } })
      .then(async response => {
        const result = await response.json() as { items?: EventItem[]; error?: string };
        if (!response.ok) throw new Error(result.error || "Nie udało się pobrać wydarzeń.");
        if (!cancelled) { setEvents(result.items ?? []); setActiveId(result.items?.[0]?.id ?? ""); }
      })
      .catch(error => { if (!cancelled) setNotice(error instanceof Error ? error.message : "Nie udało się pobrać wydarzeń."); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [token]);

  const active = events.find(item => item.id === activeId) ?? events[0];
  const filtered = useMemo(() => events.filter(item => item.translations[defaultLocale].title.toLocaleLowerCase().includes(query.toLocaleLowerCase())), [events, query, defaultLocale]);
  const updateActive = (change: Partial<EventItem>) => {
    if (!active) return;
    setDirty(true);
    setEvents(items => items.map(item => item.id === active.id ? { ...item, ...change } : item));
  };
  const updateTranslation = (change: Partial<EventItem["translations"][Locale]>) => {
    if (!active) return;
    const current = active.translations[activeLocale];
    const next = { ...current, ...change };
    if (change.title !== undefined) next.status = change.title.trim() ? (current.status === "brak" ? "robocze" : current.status) : "brak";
    updateActive({ translations: { ...active.translations, [activeLocale]: next } });
  };
  const createItem = () => {
    const item = emptyEvent();
    setEvents(items => [item, ...items]);
    setActiveId(item.id);
    setActiveLocale(defaultLocale);
    setDirty(true);
  };
  const save = async (publish = false, overrides: Partial<EventItem> = {}) => {
    if (!active || uploading || saving) return;
    if (!active.translations[defaultLocale].title.trim()) { setActiveLocale(defaultLocale); setNotice("Uzupełnij tytuł w domyślnym języku strony."); return; }
    if (!active.startsAt) { setNotice("Podaj datę i godzinę rozpoczęcia."); return; }
    const item = { ...active, ...overrides, status: publish ? "Opublikowane" as const : (overrides.status ?? active.status) };
    setSaving(true); setNotice("");
    try {
      const response = await fetch("/api/events", { method: "PUT", headers: { "content-type": "application/json", authorization: `Bearer ${token}` }, body: JSON.stringify(item) });
      const result = await response.json() as { item?: EventItem; error?: string };
      if (!response.ok || !result.item) throw new Error(result.error || "Nie udało się zapisać wydarzenia.");
      setEvents(items => items.map(existing => existing.id === item.id ? result.item! : existing));
      setDirty(false);
      setNotice(publish ? "Wydarzenie opublikowane." : "Zmiany zapisane w bazie.");
    } catch (error) { setNotice(error instanceof Error ? error.message : "Nie udało się zapisać wydarzenia."); }
    finally { setSaving(false); window.setTimeout(() => setNotice(""), 4000); }
  };
  const deleteItem = async () => {
    if (!active || !window.confirm(t("Usunąć wydarzenie „{v0}”?",{v0:active.translations[defaultLocale].title}))) return;
    setDeleting(true); setNotice("");
    try {
      const response = await fetch("/api/events", { method: "DELETE", headers: { "content-type": "application/json", authorization: `Bearer ${token}` }, body: JSON.stringify({ id: active.id }) });
      const result = await response.json() as { deleted?: boolean; error?: string };
      if (!response.ok || !result.deleted) throw new Error(result.error || "Nie udało się usunąć wydarzenia.");
      const remaining = events.filter(item => item.id !== active.id);
      setEvents(remaining); setActiveId(remaining[0]?.id ?? ""); setDirty(false); setNotice("Wydarzenie usunięte.");
    } catch (error) { setNotice(error instanceof Error ? error.message : "Nie udało się usunąć wydarzenia."); }
    finally { setDeleting(false); window.setTimeout(() => setNotice(""), 4000); }
  };

  const uploadImage = async (file: File): Promise<string> => {
    if (!active) throw new Error("Najpierw wybierz wydarzenie.");
    if (!["image/jpeg", "image/png", "image/webp", "image/avif"].includes(file.type) || !file.size || file.size > 8 * 1024 * 1024) throw new Error("Wybierz JPG, PNG, WebP lub AVIF do 8 MiB.");
    const form = new FormData(); form.set("file", file); form.set("eventId", active.id);
    setUploading(true);
    try {
      const response = await fetch("/api/events/upload", { method: "POST", headers: { authorization: `Bearer ${token}` }, body: form });
      const raw = await response.text();
      let result: { url?: string; error?: string };
      try { result = JSON.parse(raw); } catch { throw new Error(`Nie udało się przesłać obrazu (${response.status}).`); }
      if (!response.ok || !result.url) throw new Error(result.error || "Nie udało się przesłać obrazu.");
      setNotice("Obraz przesłany. Potwierdź prawa i zapisz wydarzenie, aby zachować zmiany.");
      return result.url;
    } finally { setUploading(false); }
  };

  const bulk = useContentBulk<EventItem>({ kind: "events", items: events, visible: filtered, token, blocked: loading || saving || deleting || uploading, dirty, title: item => item.translations[defaultLocale].title || "Bez tytułu",  onResult: result => {
    setEvents(previous => previous.filter(item => !result.deletedIds.includes(item.id)).map(item => result.items.find(updated => updated.id === item.id) ?? item));
    setActiveId(current => result.deletedIds.includes(current) ? events.find(item => !result.deletedIds.includes(item.id))?.id ?? "" : current);
  } });

  const published = events.filter(item => item.status === "Opublikowane" && !item.archived).length;
  const upcoming = events.filter(item => item.status === "Opublikowane" && eventIsUpcoming(item, now)).length;
  useEffect(() => { onDirtyChange?.(dirty); return () => onDirtyChange?.(false); }, [dirty, onDirtyChange]);
  useEffect(() => { onBulkBusyChange?.(saving || deleting || uploading || bulk.busy); return () => onBulkBusyChange?.(false); }, [saving, deleting, uploading, bulk.busy, onBulkBusyChange]);
  return <main className="admin-content">
    <div className="admin-heading"><div><p className="eyebrow">{t("Kalendarz wspólnoty")}</p><h1>{t("Wydarzenia")}</h1><p>{t("Publikuj spotkania i podłączaj zapisy obsługiwane przez OpenCalendar.")}</p></div><button className="button button-primary" disabled={saving || uploading || bulk.busy} onClick={createItem}><Plus />  {t("Nowe wydarzenie")}</button></div>
    <div className="admin-stats"><div><span>{t("Opublikowane")}</span><strong>{published}</strong><small>{t("Widoczne publicznie")}</small></div><div><span>{t("Nadchodzące")}</span><strong>{upcoming}</strong><small>{t("Od dzisiaj")}</small></div><div><span>{t("Szkice")}</span><strong>{events.filter(item => item.status === "Szkic").length}</strong><small>{t("Wymagają publikacji")}</small></div></div>
    <div className="editor-layout"><section className="content-list" aria-label={t("Lista wydarzeń")}><div className="list-toolbar"><div><Search /><input value={query} onChange={event => setQuery(event.target.value)} placeholder={t("Szukaj wydarzeń")} /></div></div>{bulk.toolbar}{loading && <p className="admin-empty">{t("Pobieranie wydarzeń…")}</p>}{!loading && !filtered.length && <div className="admin-empty"><CalendarDays /><strong>{t("Brak wydarzeń")}</strong><span>{t("Dodaj pierwsze spotkanie przyciskiem powyżej.")}</span></div>}{filtered.map(item => <div key={item.id} className="content-select-row">{bulk.checkbox(item)}<button className={`content-item ${item.id === active?.id ? "selected" : ""}`} disabled={saving || uploading || bulk.busy} onClick={() => { if (dirty && !window.confirm(t("Odrzucić niezapisane zmiany wydarzenia?"))) return; setActiveId(item.id); setDirty(false); }}><div className="content-item-copy"><span className="content-date">{item.startsAt ? new Intl.DateTimeFormat(localeTag(adminLocale), { dateStyle: "medium", timeStyle: "short" }).format(new Date(item.startsAt)) : t("Bez daty")}</span><h3>{item.translations[defaultLocale].title || t("Bez tytułu")}</h3><p>{item.locationName || t("Bez miejsca")}</p></div><StatusBadge status={item.status} /></button></div>)}</section>
      <section className="content-editor" aria-label={t("Edytor wydarzenia")} inert={bulk.busy}><div className="editor-header"><div><StatusBadge status={active?.status ?? "Szkic"} /><span className={dirty ? "unsaved-label" : "saved-label"}>{dirty ? t("Niezapisane zmiany") : t("Wszystkie zmiany zapisane")}</span></div><div className="editor-header-actions"><button className="header-save" disabled={saving || uploading || !active} onClick={() => void save(false)}><Save />  {t("Zapisz")}</button><button className="header-publish" disabled={saving || uploading || !active} onClick={() => void save(true)}>{t("Opublikuj")} <ArrowRight /></button></div></div>
        {active && <form onSubmit={(event: FormEvent) => { event.preventDefault(); void save(false); }}>
          <fieldset className="translation-fieldset"><legend>{t("Wersja językowa")}</legend><div className="language-tabs">{locales.map(locale => <button type="button" key={locale} className={activeLocale === locale ? "active" : ""} onClick={() => setActiveLocale(locale)}>{locale} {active.translations[locale].status === "gotowe" ? <Check /> : <span>{t(active.translations[locale].status)}</span>}</button>)}</div></fieldset>
          <label>{t("Tytuł —")} {activeLocale}<input value={active.translations[activeLocale].title} onChange={event => updateTranslation({ title: event.target.value })} required={activeLocale === "PL"} /></label>
          <label className="translation-status">{t("Stan tłumaczenia")}<select value={active.translations[activeLocale].status} onChange={event => updateTranslation({ status: event.target.value as EventItem["translations"][Locale]["status"] })}><option value="gotowe">{t("Gotowe")}</option><option value="robocze">{t("Robocze")}</option><option value="brak">{t("Brak")}</option></select></label>
          <label>{t("Krótki opis —")} {activeLocale}<textarea rows={3} value={active.translations[activeLocale].summary} onChange={event => updateTranslation({ summary: event.target.value })} /></label>
          <div className="rich-editor-field"><span>{t("Pełny opis —")} {activeLocale}</span><RichTextEditor key={`${active.id}:${activeLocale}`} label={t("Pełny opis wydarzenia")} value={active.translations[activeLocale].description} onChange={description => updateTranslation({ description })} onUploadImage={uploadImage}/></div>
          <fieldset className="media-fieldset"><legend>{t("Obraz wydarzenia")}</legend><input aria-label={t("Obraz wydarzenia")} className="native-file-input" type="file" accept="image/jpeg,image/png,image/webp,image/avif" disabled={uploading || saving} onChange={event => { const file = event.target.files?.[0]; if (file) void uploadImage(file).then(imageUrl => updateActive({ imageUrl })).catch(error => setNotice(error instanceof Error ? error.message : "Nie udało się przesłać obrazu.")); event.target.value = ""; }}/><small className="upload-hint" aria-live="polite">{uploading ? t("Przesyłanie obrazu…") : t("JPG, PNG, WebP lub AVIF · do 8 MiB. Zapisz wydarzenie po przesłaniu.")}</small>{active.imageUrl && <><img className="editor-image-preview" src={active.imageUrl} alt={t("Podgląd obrazu wydarzenia")}/><button type="button" className="archive-button" disabled={uploading || saving} onClick={() => updateActive({ imageUrl: "" })}>{t("Usuń obraz wydarzenia")}</button></>}<label>{t("Alt obrazu —")} {activeLocale}<input maxLength={500} value={active.translations[activeLocale].imageAlt ?? ""} onChange={event => updateTranslation({ imageAlt: event.target.value })}/></label><label>{t("Autor / źródło obrazu")}<input maxLength={300} value={active.imageCredit ?? ""} onChange={event => updateActive({ imageCredit: event.target.value })}/></label><label className="check-label"><input type="checkbox" checked={active.imageRightsConfirmed ?? false} onChange={event => updateActive({ imageRightsConfirmed: event.target.checked })}/>  {t("Potwierdzam prawo do publikacji obrazów wydarzenia (okładka i obrazy w treści)")}</label></fieldset>
          <fieldset className="schedule-fieldset"><legend>{t("Termin")}</legend><div className="field-row"><label>{t("Rozpoczęcie")}<input type="datetime-local" value={toLocalDateTime(active.startsAt)} onChange={event => updateActive({ startsAt: fromLocalDateTime(event.target.value) })} required /></label><label>{t("Zakończenie")}<input type="datetime-local" value={toLocalDateTime(active.endsAt)} onChange={event => updateActive({ endsAt: fromLocalDateTime(event.target.value) })} /></label></div></fieldset>
          <fieldset className="schedule-fieldset recurrence-fieldset"><legend>{t("Powtarzanie wydarzenia")}</legend><label className="registration-toggle"><input type="checkbox" checked={active.recurrence !== "none"} onChange={event => updateActive({ recurrence: event.target.checked ? "weekly" : "none", recurrenceCount: event.target.checked ? Math.max(2, active.recurrenceCount) : 1 })} /><span><strong>{t("Wydarzenie cykliczne")}</strong><small>{t("Jedna pozycja w panelu utworzy kolejne terminy w kalendarzu strony.")}</small></span></label>{active.recurrence !== "none" && <div className="field-row recurrence-options"><label>{t("Częstotliwość")}<select value={active.recurrence} onChange={event => updateActive({ recurrence: event.target.value as EventItem["recurrence"] })}><option value="weekly">{t("Co tydzień")}</option><option value="monthly">{t("Co miesiąc")}</option></select></label><label>{t("Liczba terminów")}<input type="number" min="2" max="52" value={active.recurrenceCount} onChange={event => updateActive({ recurrenceCount: Math.min(52, Math.max(2, Number(event.target.value) || 2)) })} /><small className="audience-hint">{t("Od 2 do 52, łącznie z pierwszym terminem.")}</small></label></div>}</fieldset>
          <div className="field-row"><label>{t("Miejsce")}<input value={active.locationName} onChange={event => updateActive({ locationName: event.target.value })} placeholder={t("Dom Modlitwy")} /></label><label>{t("Adres")}<input value={active.address} onChange={event => updateActive({ address: event.target.value })} /></label></div>
          <div className="field-row"><label>{t("Odbiorcy")}<select value={active.audience} onChange={event => updateActive({ audience: event.target.value as EventItem["audience"] })}><option value="publiczne">{t("Wszyscy — publiczne")}</option><option value="zalogowani">{t("Tylko zalogowani")}</option><option value="członkowie">{t("Tylko członkowie")}</option></select><small className={`audience-hint audience-${active.audience}`}>{active.audience === "publiczne" ? t("Wydarzenie pojawi się w publicznym kalendarzu.") : t("Dane wydarzenia nie zostaną wysłane do publicznej przeglądarki.")}</small></label><div className="registration-settings"><label className="registration-toggle"><input type="checkbox" checked={active.registrationEnabled} onChange={event => updateActive({ registrationEnabled: event.target.checked })} /><span><strong>{t("Włącz zapisy")}</strong><small>{t("Na stronie wydarzenia pojawi się przycisk „Zapisz się”.")}</small></span></label>{active.registrationEnabled && <label>{t("Link strony zapisów w OpenCalendar")}<input type="url" value={active.registrationUrl} onChange={event => updateActive({ registrationUrl: event.target.value })} placeholder="https://community.example.invalid/..." required={active.status === "Opublikowane"} /><small className="audience-hint">{t("Utwórz typ wydarzenia w OpenCalendar i wklej tutaj jego publiczny link. Limit ustawisz w Advanced → Seats per time slot.")}</small></label>}</div></div>
          <div className="publishing-options"><label><input type="checkbox" checked={active.featured} onChange={event => updateActive({ featured: event.target.checked })} />  {t("Pokaż na stronie głównej")}</label></div>
          <div className="editor-actions"><button type="button" className="delete-button" disabled={saving || deleting || uploading} onClick={() => void deleteItem()}><Trash2 /> {deleting ? t("Usuwanie…") : t("Usuń")}</button><button type="button" className="archive-button" disabled={saving || deleting || uploading || active.archived} onClick={() => void save(false, { archived: true, status: "Archiwalne" })}>{t("Archiwizuj")}</button></div>
        </form>}
      </section></div>
    {notice && <output className="save-notice"><Check /> {t(notice)}</output>}
  </main>;
}

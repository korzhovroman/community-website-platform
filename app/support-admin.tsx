"use client";
import {useInstallation} from "./locale-provider";
import {useEditorialText} from "./editorial-ui-text";
import "./support-admin.css";
/* eslint-disable @next/next/no-img-element -- authenticated draft thumbnails bypass the public optimizer */
import { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { ArrowRight, Heart, Plus, RotateCcw, Save, Search, Upload } from "lucide-react";
import { newSupportItem, supportCopy, supportVisible, type SupportEntry, type SupportItem, type SupportSelection, type SupportPayment } from "./support-model";
import { prepareSupportImage } from "./support-image";
import { SupportCard } from "./support-card";
import type { Locale } from "./news-model";
const RichTextEditor = dynamic(() => import("./rich-text-editor").then(module => module.RichTextEditor));
async function result<T>(response: Response): Promise<T> {
  const body = await response.json().catch(() => ({ error: `Nieprawidłowa odpowiedź serwera (${response.status}).` }));
  if (!response.ok) throw new Error((body as { error?: string }).error || "Operacja nie powiodła się.");
  return body as T;
}
const authorization = (token: string) => ({ authorization: `Bearer ${token}` });
const dateInput = (value: string) => value ? new Date(Date.parse(value) - new Date(value).getTimezoneOffset() * 60000).toISOString().slice(0, 16) : "";
function useSupportEntries(token: string) {
  const [entries, setEntries] = useState<SupportEntry[]>([]), [loading, setLoading] = useState(true), [loadError, setLoadError] = useState("");
  const [retry, setRetry] = useState(0);
  const savedRef = useRef<SupportEntry[]>([]);
  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/support?scope=editor", { headers: authorization(token), signal: controller.signal, cache: "no-store" }).then(response => result<{ items: SupportEntry[] }>(response)).then(({ items }) => {
      if (controller.signal.aborted) return;
      savedRef.current = structuredClone(items); setEntries(items); setLoading(false); setLoadError("");
    }).catch(error => { if (!controller.signal.aborted) { setLoadError(error.message); setLoading(false); } });
    return () => controller.abort();
  }, [token, retry]);
  const reload = () => { setLoading(true); setRetry(value => value + 1); };
  const accept = (entry: SupportEntry) => {
    const replace = (items: SupportEntry[]) => items.some(item => item.id === entry.id) ? items.map(item => item.id === entry.id ? structuredClone(entry) : item) : [...items, structuredClone(entry)];
    savedRef.current = replace(savedRef.current); setEntries(replace);
  };
  return { entries, setEntries, savedRef, loading, loadError, reload, accept };
}
function useLeaveGuard(dirty: boolean, busy: boolean, onDirtyChange: (value: boolean) => void) {
  useEffect(() => { onDirtyChange(dirty || busy); }, [dirty, busy, onDirtyChange]);
  useEffect(() => {
    if (!dirty && !busy) return;
    const guard = (event: BeforeUnloadEvent) => { event.preventDefault(); event.returnValue = ""; };
    window.addEventListener("beforeunload", guard);
    return () => window.removeEventListener("beforeunload", guard);
  }, [dirty, busy]);
}
async function write(token: string, entry: SupportEntry, action: string) {
  return result<{ item?: SupportEntry; deleted?: boolean }>(await fetch("/api/support", { method: "PUT", headers: { ...authorization(token), "content-type": "application/json" }, body: JSON.stringify({ document: entry.draft, revision: entry.revision, action }) }));
}
export function SupportAdmin({ token, role, onDirtyChange, onBusyChange }: { token: string; role: "administrator" | "author"; onDirtyChange: (value: boolean) => void; onBusyChange: (value: boolean) => void }) {
  const t=useEditorialText();
  const {defaultLocale}=useInstallation();
  const { entries, setEntries, savedRef, loading, loadError, reload, accept } = useSupportEntries(token);
  const [activeId, setActiveId] = useState(role === "administrator" ? "general" : ""), [locale, setLocale] = useState<Locale>(defaultLocale), [query, setQuery] = useState("");
  const [dirty, setDirty] = useState(false), [busy, setBusy] = useState(false), [error, setError] = useState(""), [notice, setNotice] = useState("");
  const [uploadNotice, setUploadNotice] = useState(""), [uploadError, setUploadError] = useState("");
  const admin = role === "administrator", active = entries.find(entry => entry.id === activeId), item = active?.draft as SupportItem | undefined;
  const list = entries.filter(entry => entry.id !== "homepage" && (admin || entry.id !== "general")).filter(entry => !query || (entry.draft as SupportItem).translations[defaultLocale].title.toLowerCase().includes(query.toLowerCase()));
  useLeaveGuard(dirty, busy, onDirtyChange);
  useEffect(() => { onBusyChange(busy); return () => onBusyChange(false); }, [busy, onBusyChange]);
  const update = (change: Partial<SupportItem>) => { if (!item) return; setEntries(current => current.map(entry => entry.id === item.id ? { ...entry, draft: { ...item, ...change } } : entry)); setDirty(true); setNotice(""); setError(""); };
  const select = (id: string) => {
    if (busy || (dirty && !window.confirm(t("Odrzucić niezapisane zmiany?")))) return;
    setEntries(structuredClone(savedRef.current)); setActiveId(id); setDirty(false); setError(""); setNotice(""); setUploadNotice(""); setUploadError("");
  };
  const create = () => {
    if (busy || dirty && !window.confirm(t("Odrzucić niezapisane zmiany i utworzyć projekt?"))) return;
    const document = newSupportItem(crypto.randomUUID());
    setEntries([...structuredClone(savedRef.current), { id: document.id, draft: document, published: null, revision: 0, publishedAt: null }]); setActiveId(document.id); setDirty(true); setLocale(defaultLocale); setError(""); setNotice(""); setUploadNotice(""); setUploadError("");
  };
  const save = async (action: "draft" | "publish" | "archive" | "delete") => {
    if (!active || busy) return;
    if (action !== "draft" && !window.confirm(action === "delete" ? t("Usunąć projekt? Nie można go przywrócić z panelu. Blok na głównej zostanie ukryty, jeśli wskazuje ten projekt.") : action === "archive" ? t("Wycofać projekt ze strony publicznej?") : t("Opublikować tę wersję we wszystkich językach? Sprawdź dane odbiorcy i przelewu."))) return;
    setBusy(true); setError(""); setNotice("");
    try {
      const response = await write(token, active, action);
      if (response.deleted) { savedRef.current = savedRef.current.filter(entry => entry.id !== active.id); setEntries(structuredClone(savedRef.current)); setActiveId(admin ? "general" : ""); }
      else if (response.item) accept(response.item);
      setDirty(false); setNotice(action === "draft" ? "Szkic zapisany. Publiczna wersja nie została zmieniona." : action === "delete" ? "Projekt usunięty." : action === "archive" ? "Projekt wycofany z publikacji." : "Publikacja zapisana. Zaplanowana data jest respektowana na stronie publicznej.");
    } catch (reason) { setError(reason instanceof Error ? reason.message : "Nie udało się zapisać."); }
    finally { setBusy(false); }
  };
  const upload = async (file: File): Promise<string> => {
    if (!active || !item || busy) throw new Error("Poczekaj na zakończenie operacji.");
    if (!item.imageRightsConfirmed) throw new Error("Najpierw potwierdź prawa do publikacji zdjęć.");
    setBusy(true); setError(""); setUploadError(""); setUploadNotice("Przygotowywanie zdjęcia…");
    try {
      // Validate/resize before saving the draft or sending the multipart body.
      const prepared = await prepareSupportImage(file);
      if (dirty || active.revision === 0) {
        setUploadNotice("Zapisywanie szkicu przed przesłaniem zdjęcia…");
        const response = await write(token, active, "draft");
        if (!response.item) throw new Error("Nie udało się zapisać szkicu przed przesłaniem zdjęcia.");
        accept(response.item); setDirty(false);
      }
      setUploadNotice("Przesyłanie zdjęcia…");
      const form = new FormData(); form.set("file", prepared); form.set("id", item.id); form.set("rights", "true");
      const uploaded = await result<{ url: string }>(await fetch("/api/support/upload", { method: "POST", headers: authorization(token), body: form }));
      const resized = prepared !== file ? ` Zmniejszono z ${(file.size / 1024 / 1024).toFixed(1)} MB do ${(prepared.size / 1024 / 1024).toFixed(1)} MB.` : "";
      setUploadNotice(`Zdjęcie przesłane.${resized} Zapisz szkic lub opublikuj, aby zachować nowe zdjęcie.`);
      return uploaded.url;
    } catch (reason) {
      setUploadNotice(""); setUploadError(reason instanceof Error ? reason.message : "Nie udało się przesłać zdjęcia. Spróbuj ponownie.");
      throw reason;
    } finally { setBusy(false); }
  };
  const reloadAll = () => { if (!busy && (!dirty || window.confirm(t("Pobrać aktualną wersję i odrzucić niezapisane zmiany?")))) { setDirty(false); setError(""); setNotice(""); reload(); } };
  const copy = item?.translations[locale];
  return <main className="admin-content support-admin"><div className="admin-heading"><div><p className="eyebrow">{t("Treści publiczne ·")} {admin ? t("Administrator") : t("Author")}</p><h1>{t("Wesprzyj nas")}</h1><p>{t("Stałe wsparcie zboru i projekty, które łączą nas we wspólnym działaniu.")}</p></div><button className="button button-primary" disabled={busy || loading} onClick={create}><Plus size={18}/>  {t("Nowy projekt")}</button></div>
    {loading ? <p role="status">{t("Wczytywanie wsparcia…")}</p> : loadError ? <div role="alert"><p>{loadError}</p><button className="button button-secondary" onClick={reloadAll}>{t("Spróbuj ponownie")}</button></div> : <div className="support-admin-layout">
      <aside className="support-entry-list"><label><Search size={16}/>  {t("Szukaj projektu")}<input value={query} onChange={event => setQuery(event.target.value)} placeholder={t("Tytuł projektu")}/></label>{list.map(entry => { const value = entry.draft as SupportItem; return <button key={entry.id} type="button" disabled={busy} aria-pressed={entry.id === activeId} onClick={() => select(entry.id)}><Heart size={17}/><span>{value.translations[defaultLocale].title || t("Nowy projekt")}<small>{entry.id === "general" ? t("Stały blok na górze strony") : entry.published ? value.projectStatus === "completed" ? t("Zakończony") : supportVisible(entry.published as SupportItem) ? t("Opublikowany") : t("Zaplanowany") : t("Szkic / archiwum")}</small></span></button>; })}{!list.length && <p>{t("Brak projektów. Utwórz pierwszy.")}</p>}</aside>
      {item && active && copy ? <section className="support-editor"><div className="support-editor-heading"><h2>{item.id === "general" ? t("Wsparcie ogólne zboru") : item.translations[defaultLocale].title || t("Nowy projekt")}</h2><p>{dirty ? t("Niezapisane zmiany") : t("Szkic zapisany")} · {active.published ? t("Dostępna wersja opublikowana") : t("Brak publikacji")}</p></div><div className="home-actions"><button className="button button-secondary" disabled={busy} onClick={reloadAll}><RotateCcw size={16}/>  {t("Pobierz aktualną")}</button><button className="button button-secondary" disabled={busy} onClick={() => void save("draft")}><Save size={16}/>  {t("Zapisz szkic")}</button>{admin && <button className="button button-primary" disabled={busy} onClick={() => void save("publish")}>{t("Opublikuj")}<ArrowRight size={16}/></button>}</div>
      {error && <p role="alert" className="home-editor-error">{t(error)}</p>}{notice && <p role="status" className="home-editor-notice">{t(notice)}</p>}
      <fieldset className="support-editor-fields" disabled={busy}><legend>{t("Treść projektu")}</legend><div className="home-language-tabs" role="group" aria-label={t("Język treści")}>{(["PL", "UA", "EN", "DE", "ES"] as const).map(language => <button key={language} type="button" aria-pressed={locale === language} onClick={() => setLocale(language)}>{language}</button>)}</div>
        <p>{t("Wymagany język treści: {v0}. Pozostałe wersje są opcjonalne i publikują się razem. Brak tłumaczenia używa języka domyślnego.",{v0:defaultLocale})}</p>
        {([ ["title", "Nazwa", 180], ["excerpt", "Krótki opis", 1000], ["imageAlt", "Opis zdjęcia (alt)", 300] ] as const).map(([key, label, max]) => <label key={key}>{t(label)} — {locale}{key === "excerpt" ? <textarea rows={3} maxLength={max} value={copy[key]} onChange={event => update({ translations: { ...item.translations, [locale]: { ...copy, [key]: event.target.value } } })}/> : <input maxLength={max} value={copy[key]} onChange={event => update({ translations: { ...item.translations, [locale]: { ...copy, [key]: event.target.value } } })}/>}</label>)}
        {item.id !== "general" && <label>{t("Adres strony (slug)")}<input maxLength={150} value={item.slug} placeholder={t("wsparcie-misjonarza")} onChange={event => update({ slug: event.target.value })}/></label>}
        <label className="support-check"><input type="checkbox" checked={item.imageRightsConfirmed} onChange={event => update({ imageRightsConfirmed: event.target.checked })}/>  {t("Potwierdzam prawo do publikacji wszystkich zdjęć tego projektu")}</label>
        <label>{t("Autor / źródło zdjęcia")}<input maxLength={300} value={item.imageCredit} onChange={event => update({ imageCredit: event.target.value })}/></label>
        <label className="support-upload"><Upload size={17}/>  {t("Prześlij zdjęcie okładkowe")}<input type="file" disabled={busy || !item.imageRightsConfirmed} accept="image/jpeg,image/png,image/webp,image/avif" onChange={event => { const file = event.target.files?.[0]; event.target.value = ""; if (file) void upload(file).then(url => { setEntries(current => current.map(entry => entry.id === item.id ? { ...entry, draft: { ...entry.draft, imageUrl: url } as SupportItem } : entry)); setDirty(true); }).catch(() => { /* upload renders its error next to the file control */ }); }}/><small>{t("JPG, PNG, WebP, AVIF · do 50 MB. Zdjęcia powyżej 8 MB zmniejszamy automatycznie przed wysłaniem. Zapis szkicu jest automatyczny.")}</small></label>
        {uploadNotice && <p className="support-upload-status" role="status">{t(uploadNotice)}</p>}{uploadError && <p className="support-upload-error" role="alert">{t(uploadError)}</p>}
        {item.imageUrl && <img className="support-admin-cover" src={item.imageUrl} alt={t("Podgląd zdjęcia okładkowego")}/>}
        <RichTextEditor key={`${item.id}:${locale}`} disabled={busy} label={t("Pełna historia projektu")} value={copy.body} onChange={body => update({ translations: { ...item.translations, [locale]: { ...copy, body } } })} onUploadImage={upload}/>
        <fieldset disabled={!admin}><legend>{t("Dane do wsparcia · Administrator")}</legend><p>{t("Każdy projekt ma własnego odbiorcę i przeznaczenie wpłaty. Dane są wspólne dla języków.")}</p>
        {admin && item.id !== "general" && <button type="button" className="button button-secondary" onClick={() => { const general = entries.find(entry => entry.id === "general")?.published as SupportItem | undefined; if (general) update({ payment: { ...general.payment, reference: "", confirmed: false } }); else setError("Najpierw opublikuj zweryfikowane dane wsparcia ogólnego."); }}>{t("Użyj danych zboru; wpiszę własny tytuł przelewu")}</button>}
        {([ ["recipient", "Pełna nazwa odbiorcy"], ["address", "Adres odbiorcy"], ["bank", "Bank"], ["account", "Numer konta NRB / IBAN"], ["reference", "Tytuł przelewu"], ["blik", "BLIK na telefon (opcjonalnie)"] ] as const).map(([key, label]) => <label key={key}>{t(label)}<input maxLength={key === "address" ? 400 : key === "recipient" ? 300 : key === "reference" ? 250 : key === "bank" ? 150 : key === "account" ? 50 : 30} value={item.payment[key]} onChange={event => update({ payment: { ...item.payment, [key]: event.target.value, confirmed: false } as SupportPayment })}/></label>)}
        <label className="support-check"><input type="checkbox" checked={item.payment.confirmed} onChange={event => update({ payment: { ...item.payment, confirmed: event.target.checked } })}/>  {t("Sprawdziłem aktualność, odbiorcę, numer konta, BLIK i przeznaczenie wpłaty")}</label>
        </fieldset>
        {item.id !== "general" && <fieldset disabled={!admin}><legend>{t("Publikacja · Administrator")}</legend><label>{t("Status projektu")}<select value={item.projectStatus} onChange={event => update({ projectStatus: event.target.value as SupportItem["projectStatus"] })}><option value="active">{t("Aktywny")}</option><option value="completed">{t("Zakończony")}</option></select></label><label>{t("Data publikacji (czas tego urządzenia)")}<input type="datetime-local" value={dateInput(item.publishAt)} onChange={event => update({ publishAt: event.target.value ? new Date(event.target.value).toISOString() : "" })}/></label><label className="support-check"><input type="checkbox" checked={item.pinned} onChange={event => update({ pinned: event.target.checked })}/>  {t("Przypnij nad innymi projektami (poniżej wsparcia ogólnego)")}</label></fieldset>}
      </fieldset>
      <section className="support-editor-preview" aria-label={t("Podgląd karty")}><h3>{t("Podgląd ·")} {locale}</h3><p>{t("Podgląd nie publikuje treści. Rekwizyty na stronie zmienią się dopiero po publikacji.")}</p><SupportCard item={{...item,defaultLocale}} locale={locale} preview/></section>
      {admin && item.id !== "general" && <div className="support-danger"><button className="button button-secondary" disabled={busy || !active.published} onClick={() => void save("archive")}>{t("Wycofaj publikację")}</button><button className="button button-secondary" disabled={busy || !active.revision} onClick={() => void save("delete")}>{t("Usuń projekt")}</button></div>}
      </section> : <p>{t("Wybierz projekt lub utwórz nowy.")}</p>}
    </div>}
  </main>;
}
export function SupportHomeAdmin({ token, onDirtyChange, onBusyChange }: { token: string; onDirtyChange: (value: boolean) => void; onBusyChange: (value: boolean) => void }) {
  const t=useEditorialText();
  const {defaultLocale}=useInstallation();
  const { entries, setEntries, loading, loadError, reload, accept } = useSupportEntries(token);
  const [dirty, setDirty] = useState(false), [busy, setBusy] = useState(false), [error, setError] = useState(""), [notice, setNotice] = useState("");
  const [locale, setLocale] = useState<Locale>(defaultLocale);
  const entry = entries.find(value => value.id === "homepage"), selection = entry?.draft as SupportSelection | undefined;
  const options = entries.filter(value => value.id !== "homepage" && value.published && (value.published as SupportItem).projectStatus === "active" && supportVisible(value.published as SupportItem));
  const selected = options.find(value => value.id === selection?.sourceId)?.published as SupportItem | undefined;
  useLeaveGuard(dirty, busy, onDirtyChange);
  useEffect(() => { onBusyChange(busy); return () => onBusyChange(false); }, [busy, onBusyChange]);
  const change = (value: SupportSelection) => { setEntries(current => current.map(row => row.id === "homepage" ? { ...row, draft: value } : row)); setDirty(true); setError(""); setNotice(""); };
  const save = useCallback(async (action: "draft" | "publish") => {
    if (!entry || busy) return;
    if (action === "publish" && !window.confirm(t("Opublikować ustawienia dolnego bloku wsparcia na głównej?"))) return;
    setBusy(true); setError(""); setNotice("");
    try { const response = await write(token, entry, action); if (response.item) accept(response.item); setDirty(false); setNotice(action === "publish" ? "Ustawienia opublikowane." : "Szkic zapisany. Główna nie została zmieniona."); }
    catch (reason) { setError(reason instanceof Error ? reason.message : "Nie udało się zapisać."); }
    finally { setBusy(false); }
  }, [entry, busy, token, accept, t]);
  const reloadAll = () => { if (!busy && (!dirty || window.confirm(t("Odrzucić niezapisane zmiany i pobrać aktualne ustawienia?")))) { setDirty(false); setError(""); setNotice(""); reload(); } };
  if (loading) return <p role="status">{t("Wczytywanie ustawień wsparcia…")}</p>;
  if (loadError) return <div role="alert"><p>{loadError}</p><button className="button button-secondary" onClick={reloadAll}>{t("Spróbuj ponownie")}</button></div>;
  return <section className="support-home-admin"><h2>{t("Wsparcie · ostatni blok przed stopką")}</h2><p>{t("Wybierz wsparcie ogólne lub jeden aktywny projekt. Wszystkie projekty pozostają na osobnej stronie „Wesprzyj nas”. Domyślnie blok jest wyłączony.")}</p>{error && <p role="alert" className="home-editor-error">{t(error)}</p>}{notice && <p role="status" className="home-editor-notice">{t(notice)}</p>}
    {selection && <fieldset disabled={busy}><legend>{t("Widoczność i źródło")}</legend><label className="support-check"><input type="checkbox" checked={selection.enabled} onChange={event => change({ ...selection, enabled: event.target.checked })}/>  {t("Pokaż na stronie głównej")}</label><label>{t("Jeden blok do wyświetlenia")}<select value={selection.sourceId} onChange={event => change({ ...selection, sourceId: event.target.value })}>{!options.some(value => value.id === selection.sourceId) && <option value={selection.sourceId}>{t("Wybrany blok nie jest opublikowany lub aktywny")}</option>}{options.map(value => <option key={value.id} value={value.id}>{value.id === "general" ? t("Wsparcie ogólne zboru") : supportCopy({...value.published as SupportItem,defaultLocale}, defaultLocale).copy.title}</option>)}</select></label><p>{t("Zakończenie, archiwizacja lub usunięcie wybranego projektu ukrywa blok automatycznie. Inny projekt nie zostanie podstawiony.")}</p><div className="home-actions"><button className="button button-secondary" onClick={reloadAll}><RotateCcw size={16}/>  {t("Pobierz aktualną")}</button><button className="button button-secondary" onClick={() => void save("draft")}><Save size={16}/>  {t("Zapisz szkic")}</button><button className="button button-primary" onClick={() => void save("publish")}>{t("Opublikuj blok")}<ArrowRight size={16}/></button></div></fieldset>}
    <section className="support-editor-preview"><h3>{t("Podgląd końca strony głównej")}</h3><div className="home-language-tabs">{(["PL", "UA", "EN", "DE", "ES"] as const).map(value => <button key={value} aria-pressed={locale === value} onClick={() => setLocale(value)}>{value}</button>)}</div>{selection?.enabled && selected ? <SupportCard item={{...selected,defaultLocale}} locale={locale} prominent preview/> : <p>{t("Blok ukryty — stopka pojawi się bezpośrednio po pozostałych sekcjach.")}</p>}<div className="support-footer-preview">{t("Stopka strony")}</div></section>
  </section>;
}

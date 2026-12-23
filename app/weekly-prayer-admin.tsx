"use client";
import {editorialText} from "./editorial-text";
import {useEditorialText} from "./editorial-ui-text";
import { useInstallation } from "./locale-provider";
import dynamic from "next/dynamic";
import { HomepageResponsiveImage } from "./homepage-responsive-image";
import { useContentBulk } from "./content-bulk";
import { FormEvent, useEffect, useRef, useState } from "react";
import { Plus, Save, Trash2 } from "lucide-react";
import { currentPrayerWeek, emptyWeeklyPrayer, prayerIsCurrent, prayerLocales, warsawToday, type PrayerLocale, type PrayerTranslation, type WeeklyPrayer } from "./weekly-prayer-model";
import { WeeklyPrayerContent } from "./weekly-prayer-public";

const RichTextEditor = dynamic(() => import("./rich-text-editor").then(module => module.RichTextEditor));

function nextDraft(items: WeeklyPrayer[]) {
  const item = emptyWeeklyPrayer();
  for (const existing of items.filter(value => value.status === "Opublikowane").sort((a, b) => a.startsOn.localeCompare(b.startsOn))) {
    if (item.startsOn <= existing.endsOn && item.endsOn >= existing.startsOn) {
      const date = new Date(existing.endsOn + "T12:00:00Z");
      date.setUTCDate(date.getUTCDate() + 1); item.startsOn = date.toISOString().slice(0, 10);
      date.setUTCDate(date.getUTCDate() + 6); item.endsOn = date.toISOString().slice(0, 10);
    }
  }
  return item;
}
function periodLabel(item: WeeklyPrayer) {
  if (item.status !== "Opublikowane") return item.status;
  return prayerIsCurrent(item) ? "Widoczna teraz" : item.startsOn > warsawToday() ? "Zaplanowana" : "Zakończona";
}
export function WeeklyPrayerAdmin({ token, onDirtyChange, onBulkBusyChange }: { token: string; onDirtyChange: (dirty: boolean) => void; onBulkBusyChange?: (busy: boolean) => void }) {
  const t=useEditorialText();
  const { defaultLocale } = useInstallation();
  const saved = useRef(new Map<string, WeeklyPrayer>());
  const [items, setItems] = useState<WeeklyPrayer[]>([]), [activeId, setActiveId] = useState(""), [locale, setLocale] = useState<PrayerLocale>(defaultLocale);
  const [loading, setLoading] = useState(true), [busy, setBusy] = useState(false), [dirty, setDirty] = useState(false), [notice, setNotice] = useState("");
  const [loadError, setLoadError] = useState(false), [retry, setRetry] = useState(0);
  const [uploading, setUploading] = useState(false);
  const uploadLock = useRef(false);
  const [query, setQuery] = useState("");
  const [failed, setFailed] = useState(false);
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [countError, setCountError] = useState(false), [countsLoaded, setCountsLoaded] = useState(false), [countRetry, setCountRetry] = useState(0);
  const active = items.find(item => item.id === activeId);
  useEffect(() => {
    const controller = new AbortController();
    const load = async () => {
      try {
        const response = await fetch("/api/weekly-prayers/participation", { headers: { authorization: `Bearer ${token}` }, cache: "no-store", signal: controller.signal });
        if (!response.ok) throw new Error("unavailable");
        const result = await response.json() as { counts: Record<string, number> };
        if (!controller.signal.aborted) { setCounts(result.counts); setCountError(false); setCountsLoaded(true); }
      } catch { if (!controller.signal.aborted) setCountError(true); }
    };
    void load();
    const timer = window.setInterval(() => { if (document.visibilityState === "visible") void load(); }, 30000);
    return () => { controller.abort(); window.clearInterval(timer); };
  }, [token, countRetry]);
  useEffect(() => {
    const controller = new AbortController();
    void fetch("/api/weekly-prayers?scope=editor", { headers: { authorization: `Bearer ${token}` }, cache: "no-store", signal: controller.signal }).then(async response => {
      const result = await response.json() as { items: WeeklyPrayer[]; error?: string };
      if (!response.ok) throw new Error(result.error || "Nie udało się pobrać modlitw.");
      saved.current = new Map(result.items.map(item => [item.id, item]));
      setItems(result.items); setActiveId(result.items[0]?.id ?? ""); setLoading(false); setLoadError(false);
    }).catch(reason => { if (!controller.signal.aborted) { setLoading(false); setLoadError(true); setFailed(true); setNotice(reason instanceof Error ? reason.message : "Błąd połączenia."); } });
    return () => controller.abort();
  }, [token, retry]);
  useEffect(() => { onDirtyChange(dirty || busy || uploading); }, [dirty, busy, uploading, onDirtyChange]);
  useEffect(() => {
    if (!dirty && !busy && !uploading) return;
    const guard = (event: BeforeUnloadEvent) => { event.preventDefault(); event.returnValue = ""; };
    window.addEventListener("beforeunload", guard);
    return () => window.removeEventListener("beforeunload", guard);
  }, [dirty, busy, uploading]);
  const update = (changes: Partial<WeeklyPrayer>) => {
    if (!active) return;
    setItems(previous => previous.map(item => item.id === active.id ? { ...item, ...changes } : item)); setDirty(true); setNotice("");
  };
  const updateCopy = (changes: Partial<PrayerTranslation>) => { if (active) update({ translations: { ...active.translations, [locale]: { ...active.translations[locale], ...changes } } }); };
  const uploadImage = async (file: File): Promise<string> => {
    if (!active || uploadLock.current) throw new Error("Poczekaj na zakończenie przesyłania.");
    if (!file.size || file.size > 8 * 1024 * 1024) throw new Error("Obraz może mieć maksymalnie 8 MiB.");
    uploadLock.current = true; setUploading(true);
    try {
      const form = new FormData(); form.set("file", file); form.set("prayerId", active.id);
      const response = await fetch("/api/weekly-prayers/upload", { method: "POST", headers: { authorization: `Bearer ${token}` }, body: form, signal: AbortSignal.timeout(60000) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Nie udało się przesłać obrazu.");
      return result.url;
    } finally { uploadLock.current = false; setUploading(false); }
  };
  const discard = () => {
    if (!active || !dirty) return;
    const original = saved.current.get(active.id);
    setItems(previous => original ? previous.map(item => item.id === active.id ? original : item) : previous.filter(item => item.id !== active.id));
  };
  const select = (id: string) => {
    if (id === activeId || (dirty && !window.confirm(t("Odrzucić niezapisane zmiany?")))) return;
    discard(); setActiveId(id); setLocale(defaultLocale); setDirty(false); setNotice("");
  };
  const create = () => {
    if (dirty && !window.confirm(t("Odrzucić niezapisane zmiany?"))) return;
    discard(); const item = nextDraft([...saved.current.values()]); item.translations.PL={title:"",body:"",bibleReference:""};item.translations[defaultLocale]={title:editorialText("Nowa modlitwa",defaultLocale),body:"",bibleReference:""}; setItems(previous => [item, ...previous]); setActiveId(item.id); setLocale(defaultLocale); setDirty(true); setNotice("");
  };
  const save = async (status?: WeeklyPrayer["status"]) => {
    if (!active || uploadLock.current) return;
    setBusy(true); setNotice(""); setFailed(false);
    try {
      const response = await fetch("/api/weekly-prayers", { method: "PUT", headers: { authorization: `Bearer ${token}`, "content-type": "application/json" }, body: JSON.stringify({ ...active, status: status ?? active.status }) });
      const result = await response.json() as { item: WeeklyPrayer; error?: string };
      if (!response.ok) throw new Error(result.error || "Nie udało się zapisać modlitwy.");
      saved.current.set(active.id, result.item); setItems(previous => previous.map(item => item.id === active.id ? result.item : item)); setDirty(false);
      setNotice(result.item.status === "Opublikowane" ? prayerIsCurrent(result.item) ? "Modlitwa opublikowana na stronie głównej." : result.item.startsOn > warsawToday() ? "Publikacja zaplanowana. Modlitwa pojawi się automatycznie w wybranym okresie." : "Zapisano modlitwę z zakończonym okresem publikacji." : result.item.status === "Archiwalne" ? "Modlitwa zarchiwizowana i ukryta na stronie." : "Szkic zapisany.");
    } catch (reason) { setFailed(true); setNotice(reason instanceof Error ? reason.message : "Błąd zapisu."); }
    finally { setBusy(false); }
  };
  const remove = async () => {
    if (!active || !window.confirm(t("Trwale usunąć modlitwę „{v0}”?",{v0:active.translations[defaultLocale].title}))) return;
    setBusy(true); setNotice(""); setFailed(false);
    try {
      const response = await fetch("/api/weekly-prayers", { method: "DELETE", headers: { authorization: `Bearer ${token}`, "content-type": "application/json" }, body: JSON.stringify({ id: active.id }) });
      if (!response.ok) throw new Error("Nie udało się usunąć modlitwy.");
      const remaining = items.filter(item => item.id !== active.id); setItems(remaining); setActiveId(remaining[0]?.id ?? ""); saved.current.delete(active.id); setDirty(false); setNotice("Modlitwa usunięta.");
    } catch (reason) { setFailed(true); setNotice(reason instanceof Error ? reason.message : "Błąd usuwania."); }
    finally { setBusy(false); }
  };
  const visible = items.filter(item => item.translations[defaultLocale].title.toLocaleLowerCase().includes(query.toLocaleLowerCase()));
  const bulk = useContentBulk<WeeklyPrayer>({ kind: "weekly-prayers", items, visible, token, blocked: busy || uploading || loading || loadError, dirty, title: item => item.translations[defaultLocale].title, onBusyChange: onBulkBusyChange, onResult: result => {
    for (const item of result.items) saved.current.set(item.id,item);
    for (const id of result.deletedIds) saved.current.delete(id);
    setItems(previous => previous.filter(item => !result.deletedIds.includes(item.id)).map(item => result.items.find(updated => updated.id === item.id) ?? item));
    setActiveId(current => result.deletedIds.includes(current) ? items.find(item => !result.deletedIds.includes(item.id))?.id ?? "" : current);
  } });
  return <main className="admin-content">
    <div className="admin-heading"><div><p className="eyebrow">{t("Strona główna")}</p><h1>{t("Modlitwa tygodnia")}</h1><p>{t("Przygotuj temat, wybierz okres i opublikuj.")}</p></div><button className="button button-primary" disabled={busy || uploading || bulk.busy || loading || loadError} onClick={create}><Plus/>  {t("Nowa modlitwa")}</button></div>
    <p className="prayer-admin-guidance">{t("Ta karta jest publiczna. Nie dodawaj prywatnych próśb ani danych wrażliwych. Daty są liczone według czasu Warszawy, włącznie z dniem zakończenia. Okresy opublikowanych modlitw nie mogą się nakładać.")}</p>
    <section className="prayer-admin-guidance" aria-label={t("Statystyki modlitwy")}>
      <strong>{active ? t("Modlę się: {v0} oznaczeń",{v0:countsLoaded && !countError ? counts[active.id] ?? 0 : "—"}) : t("Statystyki modlitwy")}</strong>
      <p>{t("Osobno dla każdej modlitwy, bez nazwisk i listy osób. To liczba oznaczeń przeglądarek, nie unikalnych ludzi ani osób modlących się w tej chwili. Odznaczenie zmniejsza wynik. Starsze lokalne zakładki nie są wliczane.")}</p>
      <p role="status">{countError ? t("Statystyki są chwilowo niedostępne. Nie pokazujemy nieaktualnej liczby.") : t("Odświeżanie co 30 sekund. Licznik bieżącej modlitwy jest też widoczny publicznie; historia pozostaje w panelu.")}</p>
      <button type="button" className="button button-secondary" onClick={() => setCountRetry(value => value + 1)}>{t("Odśwież statystyki")}</button>
    </section>
    {notice && <p className={failed ? "user-error" : "user-notice"} role={failed ? "alert" : "status"}>{t(notice)}</p>}
    {loadError && <button className="button button-secondary" onClick={() => { setLoading(true); setNotice(""); setRetry(value => value + 1); }}>{t("Spróbuj pobrać ponownie")}</button>}
    <div className="editor-layout sermon-editor-layout">
      <section className="content-list" aria-label={t("Lista modlitw tygodnia")}><div className="list-toolbar"><input aria-label={t("Szukaj modlitw")} placeholder={t("Szukaj modlitw")} value={query} onChange={event => setQuery(event.target.value)}/></div>{bulk.toolbar}
        {loading ? <p className="sermon-empty" role="status">{t("Pobieranie modlitw…")}</p> : visible.map(item => <div key={item.id} className="content-select-row">{bulk.checkbox(item)}<button disabled={busy || uploading || bulk.busy} className={`content-item ${item.id === activeId ? "selected" : ""}`} onClick={() => select(item.id)}><div className="content-item-copy"><h3>{item.translations[defaultLocale].title}</h3><p>{item.startsOn} – {item.endsOn}</p><p>{t(periodLabel(item))}</p><p>{t("Modlę się:")} {countsLoaded && !countError ? counts[item.id] ?? 0 : "—"}</p></div><span className={`status-badge status-${item.status.toLowerCase()}`}>{t(item.status)}</span></button></div>)}
        {!loading && !loadError && !items.length && <p className="sermon-empty">{t("Nie ma jeszcze modlitw. Dodaj pierwszą pozycję.")}</p>}
      </section>
      <section className="content-editor" aria-label={t("Edytor modlitwy tygodnia")} inert={bulk.busy}>
        <div className="editor-header"><strong>{dirty ? t("Niezapisane zmiany") : t("Zmiany zapisane")}</strong></div>
        {active ? <form onSubmit={(event: FormEvent) => { event.preventDefault(); void save(); }}>
          <fieldset disabled={busy || bulk.busy} className="sermon-fields">
            <div className="field-row"><label>{t("Publikacja od")}<input type="date" value={active.startsOn} required onChange={event => update({ startsOn: event.target.value })}/></label><label>{t("Publikacja do (włącznie)")}<input type="date" value={active.endsOn} min={active.startsOn} required onChange={event => update({ endsOn: event.target.value })}/></label></div>
            <div className="prayer-language-tabs" role="group" aria-label={t("Język modlitwy")}>{prayerLocales.map(value => <button key={value} type="button" disabled={uploading} aria-pressed={locale === value} onClick={() => setLocale(value)}>{value}</button>)}</div>
            <p className="prayer-editor-help">{t("Wymagany język treści: {v0}. Pozostałe wersje są opcjonalne i publikują się razem. Brak tłumaczenia używa języka domyślnego.",{v0:defaultLocale})}</p>
            <label>{t("Temat / tytuł (")}{locale})<input value={active.translations[locale].title} maxLength={200} onChange={event => updateCopy({ title: event.target.value })}/></label>
            <div className="rich-editor-field"><span>{t("Treść / punkty do modlitwy (")}{locale})</span><RichTextEditor key={`${active.id}:${locale}`} label={t("Treść modlitwy ({v0})",{v0:locale})} value={active.translations[locale].body} disabled={busy || uploading || bulk.busy} onChange={body => updateCopy({ body })} onUploadImage={uploadImage}/></div>
            <fieldset className="media-fieldset"><legend>{t("Zdjęcie karty modlitwy")}</legend>
              <input aria-label={t("Zdjęcie modlitwy")} className="native-file-input" type="file" accept="image/jpeg,image/png,image/webp,image/avif" disabled={uploading || busy} onChange={event => { const file = event.target.files?.[0]; if (file) void uploadImage(file).then(imageUrl => update({ imageUrl })).catch(error => { setFailed(true); setNotice(error instanceof Error ? error.message : "Nie udało się przesłać obrazu."); }); event.target.value = ""; }}/>
              <p className="upload-hint" role="status">{uploading ? t("Przesyłanie i optymalizacja obrazu…") : t("JPG, PNG, WebP lub AVIF · do 8 MiB. Obraz zostanie zoptymalizowany automatycznie. Zapisz kartę po przesłaniu.")}</p>
              {active.imageUrl && <><HomepageResponsiveImage className="editor-image-preview" src={active.imageUrl} alt={active.imageAlt || t("Podgląd zdjęcia modlitwy")} width={480} height={320} sizes="480px"/><button type="button" className="archive-button" onClick={() => update({ imageUrl: "" })}>{t("Usuń zdjęcie")}</button></>}
              <label>{t("Opis zdjęcia")}<input maxLength={500} value={active.imageAlt ?? ""} onChange={event => update({ imageAlt: event.target.value })}/></label>
              <label>{t("Położenie zdjęcia")}<select value={active.imagePosition ?? "left"} onChange={event => update({ imagePosition: event.target.value as "left" | "right" })}><option value="left">{t("Po lewej stronie tekstu")}</option><option value="right">{t("Po prawej stronie tekstu")}</option></select></label>
              <p className="prayer-editor-help">{t("Zdjęcie jest wspólne dla wszystkich języków. Kliknięcie na stronie otwiera je w nowym oknie.")}</p>
            </fieldset>
            <label>{t("Fragment Biblii — opcjonalnie (")}{locale})<input value={active.translations[locale].bibleReference} maxLength={300} placeholder={t("np. Flp 4,6–7")} onChange={event => updateCopy({ bibleReference: event.target.value })}/></label>
            <p>{t("Status:")} {t(active.status)} · {t(periodLabel(active))}</p>
            <fieldset className="editor-actions" disabled={uploading}><button type="button" className="delete-button" onClick={() => void remove()}><Trash2/>  {t("Usuń")}</button><button type="button" className="button button-secondary" onClick={() => void save("Szkic")}>{t("Zapisz szkic")}</button><button type="submit" className="button button-secondary"><Save/>  {t("Zapisz zmiany")}</button><button type="button" className="button button-primary" onClick={() => void save("Opublikowane")}>{active.startsOn > warsawToday() ? t("Zaplanuj publikację") : t("Opublikuj")}</button>{active.status !== "Archiwalne" && <button type="button" className="archive-button" onClick={() => void save("Archiwalne")}>{t("Archiwizuj")}</button>}</fieldset>
            <p className="prayer-editor-help">{t("Podgląd karty (")}{locale})</p><div className="prayer-card prayer-admin-preview"><div className="prayer-copy"><WeeklyPrayerContent item={{...active,defaultLocale}} locale={locale}/></div></div>
          </fieldset>
        </form> : !loading && <p className="sermon-empty">{t("Wybierz modlitwę lub utwórz nową. Jeśli nie ma aktualnej publikacji, karta na stronie głównej jest ukryta.")}</p>}
      </section>
    </div>
    <p className="prayer-editor-help">{t("Bieżący tydzień:")} {currentPrayerWeek().startsOn} – {currentPrayerWeek().endsOn}{t(". Nowa pozycja otrzymuje pierwszy wolny siedmiodniowy okres, który możesz zmienić.")}</p>
  </main>;
}

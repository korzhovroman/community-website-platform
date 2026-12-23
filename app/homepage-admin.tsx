"use client";
import {useLocale} from "./locale-provider";
import {localeTag} from "./i18n";

import {editorialText} from "./editorial-text";
import {useEditorialText} from "./editorial-ui-text";
import { useInstallation } from "./locale-provider";
/* eslint-disable @next/next/no-img-element -- authenticated draft thumbnails cannot use the public optimizer cache */
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowRight, Eye, ImagePlus, Monitor, RotateCcw, Save, Smartphone, Upload } from "lucide-react";
import { defaultHomeBlock, homeBlockVisible, homeBlockParts, homeDefinition, homeDefinitions, homeImage, homeMissingTranslations, homepageLocales, type HomeBlock, type HomeBlockId, type HomeEntry, type HomeImageVariant } from "./homepage-model";
import dynamic from "next/dynamic";
const SupportHomeAdmin = dynamic(() => import("./support-admin").then(module => module.SupportHomeAdmin));
import { isGatheringId } from "./gathering-data";
const RichTextEditor = dynamic(() => import("./rich-text-editor").then(module => module.RichTextEditor));
import { useCommunityProfile } from "./profile/context";
import type { Locale } from "./news-model";

async function jsonResponse<T>(response: Response): Promise<T> {
  const text = await response.text();
  let body: T & { error?: string };
  try { body = JSON.parse(text); } catch { throw new Error(`Serwer nie zwrócił poprawnej odpowiedzi (${response.status}). Sprawdź rozmiar pliku i połączenie.`); }
  if (!response.ok) throw new Error(body.error || `Operacja nie powiodła się (${response.status}).`);
  return body;
}

function BlockPreview({ block, locale }: { block: HomeBlock; locale: Locale }) {
  const t=useEditorialText();
  const frame = useRef<HTMLIFrameElement>(null);
  const [width, setWidth] = useState(360);
  const send = useCallback(() => frame.current?.contentWindow?.postMessage({ type: "church-home-preview", block, locale }, window.location.origin), [block, locale]);
  useEffect(() => {
    const ready = (event: MessageEvent) => { if (event.origin === window.location.origin && event.source === frame.current?.contentWindow && event.data?.type === "church-home-preview-ready") send(); };
    window.addEventListener("message", ready); send();
    return () => window.removeEventListener("message", ready);
  }, [send]);
  return <section className="home-preview" aria-label={t("Podgląd zmienianego bloku")}><div className="home-preview-toolbar"><span><Eye size={17}/>  {t("Podgląd ·")} {locale}</span><div role="group" aria-label={t("Szerokość podglądu")}><button type="button" aria-pressed={width === 360} onClick={() => setWidth(360)}><Smartphone size={16}/>  {t("Telefon")}</button><button type="button" aria-pressed={width === 1200} onClick={() => setWidth(1200)}><Monitor size={16}/>  {t("Komputer")}</button></div></div><p>{t("Zmiany widoczne od razu, jeszcze przed zapisem. Podgląd nie publikuje treści.")} <a href="#home-edit-fields">{t("Edytuj teksty i zdjęcia ↓")}</a></p><div className="home-preview-scroll"><iframe ref={frame} src="/redakcja/podglad" title={t("Podgląd: {v0} — {v1}",{v0:t(homeDefinition(block.id).title),v1:locale})} onLoad={send} style={{ width, maxWidth: width === 360 ? "100%" : undefined }} className="home-preview-frame"/></div>{["sermons", "events", "news"].includes(block.id) && <small className="home-context-note">{t("Podgląd obejmuje edytowane wprowadzenie. Karty i galerie spotkań edytuje się w module „Poznajmy się”.")}</small>}</section>;
}

export function HomepageAdmin({ token, onDirtyChange, onBusyChange, module = "homepage" }: { module?: "homepage" | "gatherings" | "about" | "social-news" | "contact" | "footer"; token: string; onDirtyChange: (dirty: boolean) => void; onBusyChange?: (busy: boolean) => void }) {
  const t=useEditorialText();
  const {locale:adminLocale}=useLocale();
  const { defaultLocale } = useInstallation();
  const profile = useCommunityProfile();
  const [items, setItems] = useState<HomeEntry[]>([]);
  const saved = useRef<HomeEntry[]>([]);
  const preview = useRef<HTMLDetailsElement>(null);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [activeId, setActiveId] = useState<HomeBlockId | "support">(module === "homepage" ? "hero" : module === "gatherings" ? "events" : module), [locale, setLocale] = useState<Locale>(defaultLocale);
  const [dirty, setDirty] = useState(false), [busy, setBusy] = useState(false), [loading, setLoading] = useState(true), [loadError, setLoadError] = useState(false);
  const [notice, setNotice] = useState(""), [error, setError] = useState(""), [retry, setRetry] = useState(0);
  const [inlineRights, setInlineRights] = useState(false);
  const title = { homepage: "Strona główna", gatherings: "Poznajmy się", about: "O nas", "social-news": "Media społecznościowe", contact: "Kontakt", footer: "Stopka" }[module];
  const definitions = [...homeDefinitions, ...items.filter(item => isGatheringId(item.id) && !homeDefinitions.some(definition => definition.id === item.id)).map(item => homeDefinition(item.id))].filter(definition => module === "gatherings" ? definition.id === "events" || isGatheringId(definition.id) : ["about", "social-news", "contact", "footer"].includes(module) ? definition.id === module : !["events", "about", "social-news", "contact", "footer"].includes(definition.id) && !isGatheringId(definition.id));
  const active = items.find(item => item.id === activeId);
  useEffect(() => {
    const controller = new AbortController();
    void fetch("/api/homepage?scope=editor", { headers: { authorization: `Bearer ${token}` }, cache: "no-store", signal: controller.signal }).then(response => jsonResponse<{ items: HomeEntry[] }>(response)).then(result => {
      if (controller.signal.aborted) return;
      saved.current = structuredClone(result.items); setItems(result.items); setDirty(false); setLoading(false); setLoadError(false); setError("");
    }).catch(reason => { if (!controller.signal.aborted) { setLoading(false); setLoadError(true); setError(reason instanceof Error ? reason.message : "Nie udało się pobrać strony głównej."); } });
    return () => controller.abort();
  }, [token, retry]);
  useEffect(() => { onDirtyChange(dirty || busy); }, [dirty, busy, onDirtyChange]);
  useEffect(() => { onBusyChange?.(busy); return () => onBusyChange?.(false); }, [busy, onBusyChange]);
  useEffect(() => {
    if (!dirty && !busy) return;
    const guard = (event: BeforeUnloadEvent) => { event.preventDefault(); event.returnValue = ""; };
    window.addEventListener("beforeunload", guard);
    return () => window.removeEventListener("beforeunload", guard);
  }, [dirty, busy]);
  const update = (block: HomeBlock) => { setItems(current => current.map(item => item.id === block.id ? { ...item, draft: block } : item)); setDirty(true); setNotice(""); setError(""); };
  const selectBlock = (id: HomeBlockId | "support") => {
    if (id === activeId || busy) return;
    if (dirty && !window.confirm(t("Masz niezapisane zmiany. Odrzucić je i przejść do innego bloku?"))) return;
    setItems(structuredClone(saved.current)); setActiveId(id); setPreviewOpen(false); setDirty(false); setNotice(""); setError(""); setInlineRights(false);
  };
  const reload = () => { if (busy || dirty && !window.confirm(t("Pobrać aktualną wersję z serwera i odrzucić niezapisane zmiany?"))) return; setLoading(true); setRetry(value => value + 1); };
  const save = async (action: "draft" | "publish") => {
    if (!active || busy) return;
    if (action === "publish" && !window.confirm(t("Opublikować ten blok we wszystkich językach? Pozostałe bloki nie zostaną zmienione."))) return;
    setBusy(true); setError(""); setNotice("");
    try {
      const response = await fetch("/api/homepage", { method: "PUT", headers: { "content-type": "application/json", authorization: `Bearer ${token}` }, body: JSON.stringify({ block: active.draft, revision: active.revision, action }) });
      const result = await jsonResponse<{ item: HomeEntry }>(response);
      setItems(current => current.map(item => item.id === result.item.id ? result.item : item));
      saved.current = saved.current.map(item => item.id === result.item.id ? structuredClone(result.item) : item);
      setDirty(false); setNotice(action === "publish" ? "Blok opublikowany. Odśwież stronę publiczną, aby zobaczyć aktualną wersję." : "Szkic zapisany. Publiczna strona nie została zmieniona.");
    } catch (reason) { setError(reason instanceof Error ? reason.message : "Nie udało się zapisać bloku."); }
    finally { setBusy(false); }
  };
  const upload = async (slot: string, variant: HomeImageVariant, file: File, credit: string, rightsConfirmed: boolean) => {
    if (!active || busy) return;
    setNotice(""); setError("");
    if (!rightsConfirmed) { setError("Potwierdź prawo do publikacji zdjęcia przed przesłaniem."); return; }
    if (!["image/jpeg", "image/png", "image/webp", "image/avif"].includes(file.type) || !file.size || file.size > 8 * 1024 * 1024) { setError("Wybierz JPG, PNG, WebP lub AVIF o rozmiarze do 8 MiB."); return; }
    setBusy(true);
    try {
      const form = new FormData(); form.set("file", file);
      const response = await fetch("/api/homepage/upload", { method: "POST", headers: { authorization: `Bearer ${token}` }, body: form });
      const result = await jsonResponse<{ url: string }>(response);
      update({ ...active.draft, images: { ...active.draft.images, [slot]: { ...active.draft.images[slot], [variant]: { url: result.url, credit, rightsConfirmed } } } });
      setNotice("Zdjęcie przesłane do podglądu. Zapisz szkic lub opublikuj blok, aby zachować przypisanie.");
    } catch (reason) { setError(reason instanceof Error ? reason.message : "Nie udało się przesłać zdjęcia."); }
    finally { setBusy(false); }
  };
  const addCard = () => {
    if (busy || dirty && !window.confirm(t("Odrzucić niezapisane zmiany i dodać kartę?"))) return;
    const block = defaultHomeBlock(`gathering-${crypto.randomUUID()}`);
    for (const language of homepageLocales) {
      block.translations[language].title = language === defaultLocale ? editorialText("Nowe spotkanie",defaultLocale) : "";
      block.translations[language].summary = language === defaultLocale ? editorialText("Zapraszamy na spotkanie.",defaultLocale) : "";
    }
    setItems([...structuredClone(saved.current), { id: block.id, draft: block, published: null, revision: 0, publishedAt: null }]);
    setActiveId(block.id); setDirty(true); setNotice("Nowa karta. Uzupełnij treść i zdjęcia, następnie zapisz szkic lub opublikuj."); setError("");
  };
  const uploadInline = async (file: File) => {
    if (!inlineRights) throw new Error("Potwierdź prawo do publikacji zdjęć.");
    if (!file.size || file.size > 8 * 1024 * 1024 || !["image/jpeg", "image/png", "image/webp", "image/avif"].includes(file.type)) throw new Error("Wybierz JPG, PNG, WebP lub AVIF do 8 MiB.");
    setBusy(true);
    try {
      const form = new FormData(); form.set("file", file);
      const result = await jsonResponse<{ url: string }>(await fetch("/api/homepage/upload", { method: "POST", headers: { authorization: `Bearer ${token}` }, body: form }));
      return result.url;
    } finally { setBusy(false); }
  };
  return <main className="admin-content home-admin"><div className="admin-heading"><div><p className="eyebrow">{t("Treści publiczne · Administrator")}</p><h1>{t(title)}</h1><p>{t("Edytuj jeden blok, sprawdź języki i opublikuj, kiedy jest gotowy.")}</p></div></div>
    <div className="home-workspace"><nav className="home-block-list" aria-label={t("Bloki strony")}>{definitions.map((definition, index) => <button type="button" disabled={busy || loading} aria-pressed={activeId === definition.id} key={definition.id} onClick={() => selectBlock(definition.id)}><span>{String(index + 1).padStart(2, "0")}</span>{isGatheringId(definition.id) ? items.find(item => item.id === definition.id)?.draft.translations[defaultLocale].title || t(definition.title) : definition.id === "events" ? t("Nagłówek sekcji Poznajmy się") : t(definition.title)}<small>{items.some(item => item.id === definition.id && !homeBlockVisible(item.draft)) ? t("Ukryty / usunięty") : ""}</small><ArrowRight size={15}/></button>)}{module === "homepage" && <button type="button" disabled={busy || loading} aria-pressed={activeId === "support"} onClick={() => selectBlock("support")}><span>{String(definitions.length + 1).padStart(2, "0")}</span>{t("Wsparcie · dół strony")}<ArrowRight size={15}/></button>}{module === "gatherings" && <button type="button" disabled={busy || loading || loadError} onClick={addCard}>{t("+ Dodaj kartę")}<ArrowRight size={15}/></button>}</nav><div className="home-workspace-content">
    {activeId === "support" && <SupportHomeAdmin token={token} onDirtyChange={setDirty} onBusyChange={setBusy}/>}
    {activeId !== "support" && (loading ? <p role="status">{t("Wczytywanie bloków…")}</p> : loadError ? <div role="alert"><p>{t(error)}</p><button className="button button-secondary" onClick={reload}>{t("Spróbuj ponownie")}</button></div> : active && <>
      {active.id === "hero" && profile && <p className="home-field-hint">{t("Adres i czas nabożeństw pochodzą z opublikowanego profilu wspólnoty.")}</p>}
      <div className="home-edit-heading"><div><h2>{t(homeDefinition(active.id).title)}</h2><p>{t(homeDefinition(active.id).description)}</p><small>{dirty ? t("Niezapisane zmiany") : t("Wersja robocza zapisana")} · {active.publishedAt ? t("Ostatnia publikacja: {v0}",{v0:new Intl.DateTimeFormat(localeTag(adminLocale), { dateStyle: "short", timeStyle: "short" }).format(new Date(active.publishedAt))}) : t("Publicznie: treść oryginalna")}</small></div><div className="home-actions"><button type="button" className="button button-secondary" onClick={() => { setPreviewOpen(true); requestAnimationFrame(() => { preview.current?.scrollIntoView({ block: "nearest" }); preview.current?.querySelector("summary")?.focus(); }); }}><Eye size={16}/>  {t("Podgląd bloku")}</button><button type="button" className="button button-secondary" disabled={busy} onClick={reload}><RotateCcw size={16}/>  {t("Pobierz aktualną")}</button><button type="button" className="button button-secondary" disabled={busy || !dirty} onClick={() => void save("draft")}><Save size={16}/>  {t("Zapisz szkic")}</button><button type="button" className="button button-primary" disabled={busy} onClick={() => void save("publish")}>{busy ? t("Trwa operacja…") : t("Opublikuj blok")}<ArrowRight size={16}/></button></div></div>
      {error && <p className="home-editor-error" role="alert">{t(error)} <button type="button" disabled={busy} onClick={reload}>{t("Pobierz aktualną wersję")}</button></p>}{notice && <p className="home-editor-notice" role="status">{t(notice)}</p>}
      <div className="home-editor-layout"><form className="home-fields" id="home-edit-fields" onSubmit={event => { event.preventDefault(); void save("draft"); }}><fieldset disabled={busy}><legend>{t("Treść i zdjęcia")}</legend>
<div className="home-language-tabs" role="group" aria-label={t("Język edytowanej treści")}>{homepageLocales.map(language => <button type="button" key={language} aria-pressed={locale === language} onClick={() => setLocale(language)}>{language}<small>{homeMissingTranslations(active.draft, language).length ? t("niepełne") : t("gotowe")}</small></button>)}</div>
        <p className="home-field-hint">{t("Wymagany język treści:")} {defaultLocale}{t(". Puste tłumaczenia korzystają z języka domyślnego. Zmiana języka zachowuje wpisane teksty.")}</p>
        {locale !== defaultLocale && homeMissingTranslations(active.draft, locale).length > 0 && <p className="home-fallback-warning">{t("Brak tłumaczeń:")} {homeMissingTranslations(active.draft, locale).join(", ")}{t(". Podgląd pokazuje tekst domyślny w tych polach.")}</p>}
        {isGatheringId(active.id) && <section className="home-card-removal"><button type="button" className="button button-secondary" onClick={() => {
          if (!active.draft.deleted && !window.confirm(t("Usunąć tę kartę i jej stronę? Zmiana zacznie działać po publikacji. Treść zostanie zachowana do przywrócenia."))) return;
          update({ ...active.draft, deleted: !active.draft.deleted });
        }}>{active.draft.deleted ? t("Przywróć kartę") : t("Usuń kartę")}</button>{active.draft.deleted && <p role="status">{t("Karta oznaczona do usunięcia. Opublikuj blok, aby usunąć ją ze strony. Możesz ją później przywrócić.")}</p>}</section>}
        {active.id === "about" && <label className="home-rights-label"><input type="checkbox" checked={inlineRights} onChange={event => setInlineRights(event.target.checked)}/>  {t("Potwierdzam prawo do publikacji zdjęć wstawianych do treści (JPG, PNG, WebP, AVIF do 8 MiB).")}</label>}
        {homeDefinition(active.id).fields.filter(field => active.id !== "events" || field.key !== "all").map(field => <div key={`${active.id}:${locale}:${field.key}`} className="home-text-field" role="group" aria-label={t("{v0} — {v1}",{v0:t(field.label),v1:locale})}>{t(field.label)} — {locale}{field.richText ? <RichTextEditor label={t(field.label)} disabled={busy} value={active.draft.translations[locale][field.key] ?? ""} onUploadImage={uploadInline} onChange={html => update({ ...active.draft, translations: { ...active.draft.translations, [locale]: { ...active.draft.translations[locale], [field.key]: html } } })}/> : field.multiline ? <textarea aria-label={t("{v0} — {v1}",{v0:t(field.label),v1:locale})} rows={field.key === "lead" ? 4 : 2} maxLength={field.max} value={active.draft.translations[locale][field.key] ?? ""} onChange={event => update({ ...active.draft, translations: { ...active.draft.translations, [locale]: { ...active.draft.translations[locale], [field.key]: event.target.value } } })}/> : <input aria-label={t("{v0} — {v1}",{v0:t(field.label),v1:locale})} maxLength={field.max} value={active.draft.translations[locale][field.key] ?? ""} onChange={event => update({ ...active.draft, translations: { ...active.draft.translations, [locale]: { ...active.draft.translations[locale], [field.key]: event.target.value } } })}/>}<small>{(active.draft.translations[locale][field.key] ?? "").length}/{field.max}</small></div>)}
        {homeDefinition(active.id).imageSlots.filter(slot => active.draft.parts?.[slot.key] !== false).map(slot => <HomeImageEditor key={`${active.id}:${slot.key}`} block={{ ...active.draft, defaultLocale }} slot={slot.key} locale={locale} busy={busy} onChange={update} onUpload={(variant, file, credit, rights) => void upload(slot.key, variant, file, credit, rights)}/>)}
        <details className="home-visibility-disclosure"><summary>{t("Widoczność bloku i jego części")}</summary>
        <section className="home-visibility" aria-label={t("Widoczność bloku i jego części")}>
          <label className="home-visibility-toggle"><input type="checkbox" checked={active.draft.enabled !== false} onChange={event => update({ ...active.draft, enabled: event.target.checked })}/><strong>{t("Pokazuj ten blok / stronę publicznie")}</strong></label>
          <p>{t("Ustawienie wspólne dla wszystkich języków. Ukrywanie zachowuje teksty i zdjęcia. Zmiana trafi na stronę dopiero po wybraniu „Opublikuj blok”.")}</p>
          <fieldset disabled={active.draft.enabled === false}><legend>{t("Widoczne części bloku")}</legend>{homeBlockParts(active.id).filter(part => active.id !== "events" || part.key !== "all").map(part => <label className={`home-visibility-toggle${part.parent ? " home-visibility-child" : ""}`} key={part.key}><input type="checkbox" checked={active.draft.parts?.[part.key] !== false} disabled={Boolean(part.parent && active.draft.parts?.[part.parent] === false)} onChange={event => update({ ...active.draft, parts: { ...active.draft.parts, [part.key]: event.target.checked } })}/>{t(part.label)}</label>)}</fieldset>
          {!homeBlockVisible(active.draft) && <p role="status">{t("Blok jest ukryty. Po publikacji nie będzie zajmować miejsca na stronie.")}</p>}
        </section>
        </details>
      </fieldset></form><details className="home-preview-disclosure" id="home-block-preview" ref={preview} open={previewOpen} onToggle={event => setPreviewOpen(event.currentTarget.open)}><summary>{t("Podgląd bloku")}</summary>{previewOpen && <BlockPreview block={{ ...active.draft, defaultLocale }} locale={locale}/>}</details></div>
    </>)}
    </div></div>
  </main>;
}

function HomeImageEditor({ block, slot, locale, busy, onChange, onUpload }: { block: HomeBlock; slot: string; locale: Locale; busy: boolean; onChange: (block: HomeBlock) => void; onUpload: (variant: HomeImageVariant, file: File, credit: string, rights: boolean) => void }) {
  const t=useEditorialText();
  const [variant, setVariant] = useState<HomeImageVariant>("common");
  const [rights, setRights] = useState(false), [credit, setCredit] = useState("");
  const image = block.images[slot]?.[variant], shown = homeImage(block, slot, locale);
  const setImage = (value: typeof image) => {
    const variants = { ...block.images[slot] };
    if (value) variants[variant] = value; else delete variants[variant];
    onChange({ ...block, images: { ...block.images, [slot]: variants } });
  };
  return <section className="home-image-editor"><h3><ImagePlus size={18}/>{t(homeDefinition(block.id).imageSlots.find(item => item.key === slot)?.label)}</h3><p>{t("Wspólne zdjęcie jest używane tam, gdzie nie ma wersji językowej. Jeśli przesłano tylko jedno zdjęcie, pokazujemy je wszystkim. Przy niepełnym zestawie bez wspólnego: PL → UA → EN → DE → ES. Bez zdjęć wraca oryginał.")}</p>
    <label>{t("Edytowany wariant zdjęcia")}<select value={variant} onChange={event => { setVariant(event.target.value as HomeImageVariant); setRights(false); setCredit(""); }}><option value="common">{t("Wspólne — dla wszystkich języków")}</option>{homepageLocales.map(language => <option value={language} key={language}>{t("Tylko")} {language}</option>)}</select></label>
    <img src={image?.url ?? shown.url} alt={t("Podgląd przypisania zdjęcia")}/><small>{image ? t("Przypisane: {v0}",{v0:variant === "common" ? t("wspólne") : variant}) : t("Brak zdjęcia w tym wariancie. W podglądzie {v0}: {v1}.",{v0:locale,v1:shown.source === "original" ? t("oryginał") : shown.source === "common" ? t("wspólne") : shown.source})}</small>
    <label>{t("Autor / źródło zdjęcia")}<input maxLength={300} value={image?.credit ?? credit} onChange={event => image ? setImage({ ...image, credit: event.target.value }) : setCredit(event.target.value)}/></label>
    <label className="home-rights-label"><input type="checkbox" checked={rights} onChange={event => setRights(event.target.checked)}/>  {t("Potwierdzam prawo do publikacji przesyłanego zdjęcia")}</label>
    <label className={`home-upload ${busy || !rights ? "disabled" : ""}`}><Upload size={17}/>{busy ? t("Przesyłanie / zapisywanie…") : t("Wybierz i prześlij zdjęcie")}<input type="file" disabled={busy || !rights} accept="image/jpeg,image/png,image/webp,image/avif" onChange={event => { const file = event.target.files?.[0]; if (file) onUpload(variant, file, image?.credit ?? credit, rights); event.target.value = ""; }}/></label><small>{t("JPG, PNG, WebP lub AVIF · do 8 MiB i 40 MP. Automatycznie zmniejszamy i zapisujemy jako WebP. Sprawdź opis alt. Przesłanie nie publikuje zdjęcia.")}</small>
    {image && <button type="button" className="home-remove-image" disabled={busy} onClick={() => setImage(undefined)}>{t("Usuń przypisanie tego wariantu")}</button>}
  </section>;
}

"use client";
import {editorialText} from "./editorial-text";
import {useEditorialText} from "./editorial-ui-text";
import {installationLocales,languageNames} from "./installation-model";
import {useInstallation,useLocale} from "./locale-provider";
import {bibleBookLabel} from "./bible-book-translations";
import { useContentBulk } from "./content-bulk";
import { FormEvent, useEffect, useRef, useState } from "react";
import { ArrowLeft, ChevronDown, Plus, Save, Trash2, Upload } from "lucide-react";
import { AUDIO_MAX_BYTES, emptySermon, type Sermon } from "./sermon-model";
import { BIBLE_BOOK_GROUPS } from "./bible-books";
import { SermonMetadataField, sermonMetadataOptions } from "./sermon-metadata-field";
import { SermonVideoEditor } from "./sermon-video-editor";
import { uploadSermonVideo } from "./sermon-video-upload-client";
import type { VideoTransferProgress } from "./sermon-video-upload-model";

export function SermonAdmin({token,onBulkBusyChange,onDirtyChange}:{token:string;onBulkBusyChange?:(busy:boolean)=>void;onDirtyChange?:(dirty:boolean)=>void}) {
  const t=useEditorialText();
  const {defaultLocale}=useInstallation(),{locale:adminLocale}=useLocale();
  const form = useRef<HTMLFormElement>(null);
  const currentToken = useRef(token);
  useEffect(() => { currentToken.current = token; }, [token]);
  const inFlight = useRef(false);
  const [statusFilter, setStatusFilter] = useState<Sermon["status"] | "">("");
  const [mobileEditor, setMobileEditor] = useState(false);
  const saved=useRef(new Map<string,Sermon>());
  const [items,setItems]=useState<Sermon[]>([]), [activeId,setActiveId]=useState(""), [loading,setLoading]=useState(true), [busy,setBusy]=useState(false), [progress,setProgress]=useState<number|null>(null), [notice,setNotice]=useState(""), [query,setQuery]=useState(""), [dirty,setDirty]=useState(false);
  const openEditor = () => {
    setMobileEditor(true);
    if (window.innerWidth <= 800) requestAnimationFrame(() => window.scrollTo({ top: 0, behavior: "instant" }));
  };
  const active=items.find(item=>item.id===activeId);
  const [metadataOptions, setMetadataOptions] = useState(() => sermonMetadataOptions([]));
  useEffect(()=>{ const controller=new AbortController(); void fetch("/api/sermons?scope=editor",{headers:{authorization:`Bearer ${token}`},signal:controller.signal}).then(async response=>{const result=await response.json() as {items:Sermon[];error?:string};if(!response.ok)throw new Error(result.error);saved.current=new Map(result.items.map(item=>[item.id,item]));setMetadataOptions(sermonMetadataOptions(result.items));setItems(result.items);setActiveId(current => result.items.some(item => item.id === current) ? current : result.items[0]?.id ?? "");setLoading(false);}).catch(error=>{if(!controller.signal.aborted){setNotice(error instanceof Error?error.message:"Błąd połączenia.");setLoading(false);}});return()=>controller.abort(); },[token]);
  const update=(change:Partial<Sermon>)=>{if(active){setItems(previous=>previous.map(item=>item.id===active.id?{...item,...change}:item));setDirty(true);}};
  const saveItem=async(item:Sermon)=>{const response=await fetch("/api/sermons",{method:"PUT",headers:{authorization:`Bearer ${token}`,"content-type":"application/json"},body:JSON.stringify(item)});const result=await response.json() as {item:Sermon;error?:string};if(!response.ok)throw new Error(result.error||"Błąd zapisu.");saved.current.set(item.id,result.item);setMetadataOptions(sermonMetadataOptions([...saved.current.values()]));setItems(previous=>previous.map(value=>value.id===item.id?result.item:value));setDirty(false);return result.item;};
  const save=async(status?:Sermon["status"])=>{if(!active || inFlight.current)return;inFlight.current=true;setBusy(true);setNotice("");try{await saveItem({...active,status:status??active.status});setNotice(status==="Opublikowane"?"Kazanie opublikowane.":"Kazanie zapisane.");}catch(error){setNotice(error instanceof Error?error.message:"Błąd zapisu.");}finally{inFlight.current=false;setBusy(false);}};
  const upload=async(file?:File)=>{
    if(!active||!file||inFlight.current)return;
    if(!form.current?.reportValidity())return;
    if(!/\.mp3$/i.test(file.name)||!file.size||file.size>AUDIO_MAX_BYTES){setNotice("Wybierz plik MP3 do 100 MB.");return;}
    inFlight.current=true;setBusy(true);setNotice("");setProgress(0);
    try{
      await saveItem(active);
      await new Promise<void>((resolve,reject)=>{
        const xhr=new XMLHttpRequest();xhr.open("POST",`/api/sermons/upload?id=${active.id}`);xhr.setRequestHeader("authorization",`Bearer ${token}`);xhr.setRequestHeader("content-type","audio/mpeg");xhr.timeout=600000;
        xhr.upload.onprogress=event=>{if(event.lengthComputable)setProgress(Math.round(event.loaded/event.total*100));};
        xhr.onerror=()=>reject(new Error("Przerwano połączenie. Spróbuj ponownie."));xhr.ontimeout=()=>reject(new Error("Przekroczono czas przesyłania. Spróbuj ponownie."));
        xhr.onload=()=>{let result:{audioUrl?:string;error?:string};try{result=JSON.parse(xhr.responseText);}catch{reject(new Error(xhr.status===413?"Plik przekracza limit serwera.":"Błąd serwera podczas przesyłania."));return;}if(xhr.status!==200||!result.audioUrl){reject(new Error(result.error||"Błąd przesyłania."));return;}const updated={...saved.current.get(active.id)!,audioUrl:result.audioUrl,externalAudioUrl:"",hasUploadedAudio:true};saved.current.set(active.id,updated);setItems(previous=>previous.map(item=>item.id===active.id?updated:item));resolve();};xhr.send(file);
      });setNotice("Nagranie przesłane i zapisane. Możesz opublikować kazanie.");
    }catch(error){setNotice(error instanceof Error?error.message:"Błąd przesyłania.");}finally{inFlight.current=false;setBusy(false);setProgress(null);}
  };
  async function uploadVideo(file: File, progress: (value: VideoTransferProgress) => void, signal: AbortSignal) {
    if (!active || inFlight.current || !form.current?.reportValidity()) throw new Error("Sprawdź dane kazania.");
    inFlight.current = true;
    setBusy(true);
    try {
      await saveItem(active);
      await uploadSermonVideo(active.id, file, () => currentToken.current, signal, progress);
    } finally { inFlight.current = false; setBusy(false); }
  }
  const remove=async()=>{if(!active||inFlight.current||!window.confirm(t("Trwale usunąć kazanie „{v0}” i jego przesłane nagranie?",{v0:active.title})))return;inFlight.current=true;setBusy(true);try{const response=await fetch("/api/sermons",{method:"DELETE",headers:{authorization:`Bearer ${token}`,"content-type":"application/json"},body:JSON.stringify({id:active.id})});if(!response.ok)throw new Error("Nie udało się usunąć kazania.");saved.current.delete(active.id);setMetadataOptions(sermonMetadataOptions([...saved.current.values()]));const remaining=items.filter(item=>item.id!==active.id);setItems(remaining);setActiveId(remaining[0]?.id??"");setDirty(false);setNotice("Kazanie usunięte.");}catch(error){setNotice(error instanceof Error?error.message:"Błąd usuwania.");}finally{inFlight.current=false;setBusy(false);}};
  const discard=()=>{if(active&&dirty){const original=saved.current.get(active.id);setItems(previous=>original?previous.map(item=>item.id===active.id?original:item):previous.filter(item=>item.id!==active.id));}};
  const switchItem=(id:string)=>{if(id===activeId){openEditor();return;}if(dirty&&!window.confirm(t("Odrzucić niezapisane zmiany?")))return;discard();setActiveId(id);openEditor();setDirty(false);setNotice("");};
  const visible = items.filter(item=>(!statusFilter || item.status === statusFilter) && `${item.title} ${item.preacher}`.toLowerCase().includes(query.toLowerCase()));
  const bulk = useContentBulk<Sermon>({ kind: "sermons", items, visible, token, blocked: busy || loading, dirty, title: item => item.title,  onResult: result => {
    for (const item of result.items) saved.current.set(item.id,item);
    for (const id of result.deletedIds) saved.current.delete(id);
    setMetadataOptions(sermonMetadataOptions([...saved.current.values()]));
    setItems(previous => previous.filter(item => !result.deletedIds.includes(item.id)).map(item => result.items.find(updated => updated.id === item.id) ?? item));
    setActiveId(current => result.deletedIds.includes(current) ? items.find(item => !result.deletedIds.includes(item.id))?.id ?? "" : current);
  } });
  useEffect(() => { onDirtyChange?.(dirty); return () => onDirtyChange?.(false); }, [dirty, onDirtyChange]);
  useEffect(() => { onBulkBusyChange?.(busy || bulk.busy); return () => onBulkBusyChange?.(false); }, [busy, bulk.busy, onBulkBusyChange]);
  const create = () => {
    if (busy || bulk.busy || dirty && !window.confirm(t("Odrzucić niezapisane zmiany?"))) return;
    discard(); const item = {...emptySermon(),title:editorialText("Nowe kazanie",defaultLocale),language:defaultLocale}; setItems(previous => [item, ...previous]);
    setActiveId(item.id); setDirty(true); openEditor(); setNotice("");
  };
  return <main className="admin-content sermon-admin" data-mobile-editor={mobileEditor}>
    <div className="admin-heading"><div><p className="eyebrow">{t("Biblioteka nauczania")}</p><h1>{t("Kazania")}</h1><p>{t("Wybierz nagranie lub dodaj nowe kazanie.")}</p></div></div>
    {notice && <p className="user-notice" role="status">{t(notice)}</p>}
    <div className="editor-layout sermon-editor-layout"><section className="content-list" aria-label={t("Lista kazań")}>
      <div className="sermon-list-toolbar"><button type="button" className="button button-primary" disabled={busy || bulk.busy || loading} onClick={create}><Plus aria-hidden="true"/>  {t("Dodaj kazanie")}</button>
        <input aria-label={t("Szukaj kazań")} placeholder={t("Tytuł lub kaznodzieja")} value={query} onChange={event => setQuery(event.target.value)}/>
        <select aria-label={t("Status kazania")} value={statusFilter} onChange={event => setStatusFilter(event.target.value as Sermon["status"] | "")}><option value="">{t("Wszystkie statusy")}</option>{(["Szkic", "Opublikowane", "Archiwalne"] as const).map(status => <option key={status} value={status}>{t(status)}</option>)}</select>
      </div>{bulk.toolbar}
      {loading ? <p role="status" className="sermon-empty">{t("Pobieranie kazań…")}</p> : visible.map(item => <div key={item.id} className="content-select-row">{bulk.checkbox(item)}<button type="button" disabled={busy || bulk.busy} aria-current={activeId === item.id ? "true" : undefined} className={`content-item ${activeId === item.id ? "selected" : ""}`} onClick={() => switchItem(item.id)}><div className="content-item-copy"><h3>{item.title}</h3><p>{item.preacher || t("Bez kaznodziei")} · {item.date}</p></div><span className={`status-badge status-${item.status.toLowerCase()}`}>{t(item.status)}</span></button></div>)}
      {!loading && !visible.length && <p className="sermon-empty">{items.length ? t("Brak wyników dla wybranych filtrów.") : t("Dodaj pierwsze kazanie.")}</p>}
    </section>
    <section className="content-editor sermon-editor" aria-label={t("Edytor kazania")} inert={bulk.busy}>
      <button type="button" className="sermon-mobile-back" disabled={busy || bulk.busy} onClick={() => { setMobileEditor(false); requestAnimationFrame(() => window.scrollTo({ top: 0, behavior: "instant" })); }}><ArrowLeft aria-hidden="true"/>  {t("Wróć do listy")}</button>
      {active ? <><div className="sermon-edit-heading"><div><h2>{active.title || t("Nowe kazanie")}</h2><p role="status">{dirty ? t("Niezapisane zmiany") : t("Zmiany zapisane")}</p></div><span className={`status-badge status-${active.status.toLowerCase()}`}>{t(active.status)}</span></div>
      <form ref={form} onSubmit={(event: FormEvent) => { event.preventDefault(); void save(); }}><fieldset disabled={busy || bulk.busy} className="sermon-fields">
        <fieldset className="sermon-audio-fields"><legend>{t("Nagranie")}</legend><div className="sermon-upload"><label><Upload aria-hidden="true" size={18}/>  {t("Wybierz MP3")}<input type="file" aria-label={t("Wybierz MP3")} accept=".mp3,audio/mpeg" onChange={event => { void upload(event.target.files?.[0]); event.target.value = ""; }}/></label><small>{t("Do 100 MB. Uzupełnij tytuł i datę poniżej — opis zapisujemy przed przesłaniem.")}</small>{active.hasUploadedAudio && <p>{t("Przesłane nagranie jest zapisane na serwerze.")}</p>}{progress !== null && <div role="status"><progress max={100} value={progress}/><span>{progress}% · {progress === 100 ? t("Zapisywanie nagrania…") : t("Nie zamykaj strony.")}</span></div>}</div>
          <details key={active.id} open={!!active.externalAudioUrl}><summary>{t("Link HTTPS zamiast pliku")}</summary><label>{t("Bezpośredni link HTTPS do MP3")}<input type="url" value={active.externalAudioUrl} placeholder="https://…/kazanie.mp3" onInvalid={event => { const details = event.currentTarget.closest("details"); if (details) details.open = true; }} onChange={event => update({ externalAudioUrl: event.target.value })}/><small>{t("Link ma pierwszeństwo przed plikiem. Przesłanie nowego MP3 usuwa poprzedni link. Zapisz zmiany, aby użyć linku.")}</small></label></details>
          {active.audioUrl && <audio key={`${active.id}:${active.audioUrl}:${progress}`} controls preload="none" src={active.audioUrl}/>}
        </fieldset>
        </fieldset>
        <SermonVideoEditor key={active.id} id={active.id} token={token} upload={uploadVideo} disabled={busy || bulk.busy}/>
        <fieldset disabled={busy || bulk.busy} className="sermon-fields">
        <div className="sermon-basic-fields"><label>{t("Tytuł")}<input value={active.title} maxLength={200} required onChange={event => update({ title: event.target.value })}/></label>
          <div className="field-row"><SermonMetadataField key={`preacher-${active.id}`} label={t("Kaznodzieja")} value={active.preacher} options={metadataOptions.preacher} maxLength={150} onChange={preacher => update({ preacher })}/><label>{t("Data kazania")}<input type="date" required value={active.date} onChange={event => update({ date: event.target.value })}/></label></div>
          <div className="field-row"><label>{t("Język")}<select value={active.language} onChange={event => update({ language: event.target.value as Sermon["language"] })}>{installationLocales.map(language=><option key={language} value={language}>{languageNames[language]}</option>)}</select></label><label>{t("Fragment Biblii")}<input value={active.bibleReference} maxLength={300} placeholder={t("np. J 3,16–21")} onChange={event => update({ bibleReference: event.target.value })}/></label></div>
          <label>{t("Opis")}<textarea rows={4} value={active.description} maxLength={10000} onChange={event => update({ description: event.target.value })}/></label>
        </div>
        <details className="sermon-extra-fields"><summary>{t("Dodatkowe informacje")} <small>{t("Seria, temat, księga Biblii")}</small></summary>
          <SermonMetadataField key={`series-${active.id}`} label={t("Seria")} value={active.series} options={metadataOptions.series} maxLength={200} onChange={series => update({ series })}/><SermonMetadataField key={`topic-${active.id}`} label={t("Temat")} value={active.topic} options={metadataOptions.topic} maxLength={200} onChange={topic => update({ topic })}/>
          <label>{t("Księga Biblii")}<select value={active.bibleBook} onChange={event => update({ bibleBook: event.target.value })}><option value="">{t("Wybierz księgę Biblii")}</option>{BIBLE_BOOK_GROUPS.map(group => <optgroup key={group.label} label={t(group.label)}>{group.books.map(book => <option key={book} value={book}>{bibleBookLabel(book,adminLocale)}</option>)}</optgroup>)}</select></label>
        </details>
        {active.status === "Opublikowane" && <p className="sermon-publish-note">{t("Zapisz zmiany aktualizuje kazanie widoczne na stronie. Przeniesienie do szkiców ukrywa publikację.")}</p>}
        <div className="sermon-editor-actions"><details><summary>{t("Więcej")} <ChevronDown aria-hidden="true" size={16}/></summary><div>{active.status !== "Szkic" && <button type="button" onClick={() => { if (window.confirm(t("Przenieść kazanie do szkiców? Zniknie z publicznej listy."))) void save("Szkic"); }}>{t("Przenieś do szkiców")}</button>}{active.status !== "Archiwalne" && <button type="button" onClick={() => void save("Archiwalne")}>{t("Archiwizuj")}</button>}<button type="button" className="delete-button" onClick={() => void remove()}><Trash2 aria-hidden="true" size={16}/>  {t("Usuń")}</button></div></details>
          <button type="submit" className="button button-secondary"><Save aria-hidden="true" size={16}/>{busy ? t("Zapisywanie…") : active.status === "Szkic" ? t("Zapisz szkic") : t("Zapisz zmiany")}</button>
          {active.status !== "Opublikowane" && <button type="button" className="button button-primary" onClick={() => { if (form.current?.reportValidity()) void save("Opublikowane"); }}>{t("Opublikuj")}</button>}
        </div>
      </fieldset></form></> : <p className="sermon-empty">{t("Wybierz kazanie lub utwórz nowe.")}</p>}
    </section></div>
  </main>;
}

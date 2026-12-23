"use client";
import {CalendarPager} from "../../calendar/paging-controls";
import {calendarPagingCopy} from "../../calendar/paging-messages";
import {legacyTimeZone,zonedLocal} from "../../time-zone";
import {AttendeeConsent} from "../../rsvp-consent/evidence";
import type {ConsentEvidence} from "../../rsvp-consent/model";
import { useEffect,useRef,useState,type FormEvent } from "react";
import Image from "next/image";
import {ArrowUpRight,CalendarDays,Check,ChevronRight,Clock3,ImagePlus,LockKeyhole,Plus,ShieldCheck,Users} from "lucide-react";
import { calendarCoverUrl,isCalendarCoverId } from "../../calendar-cover/model";
import { useRouter } from "next/navigation";
import { initialCalendarDraft,resolveCalendarCopy,hasCalendarCopy,writeCalendarCopy,defaultRsvpFields,rsvpFieldKeys,rsvpFieldLabels,type CalendarDraft,type CalendarRow,type Occurrence,type RsvpDetails } from "../../calendar/model";
import {useLocale,useInstallation} from "../../locale-provider";
import {ContentLanguage} from "../../builder-languages";
import {useCalendarText} from "../../calendar/ui-text";
import type {InstallationLocale as Locale} from "../../installation-model";
type Attendee={contact:string;createdAt:string;consent?:ConsentEvidence}&RsvpDetails;
export function CalendarEditor({initial,occurrences:initialOccurrences,initialNextCursor=null,token,onDirtyChange,onBusyChange}:{initial:CalendarRow[];occurrences:Occurrence[];initialNextCursor?:string|null;token:string;onDirtyChange:(v:boolean)=>void;onBusyChange:(v:boolean)=>void}){
 const router=useRouter(),t=useCalendarText();
 const {locale}=useLocale(),{defaultLocale,timeZone}=useInstallation();
 const emptyDraft={...initialCalendarDraft,timeZone:timeZone??legacyTimeZone,contentLocale:defaultLocale,translations:{}};
 const [editLocale,setEditLocale]=useState<Locale>(defaultLocale);
 const [panel,setPanel]=useState<"editor"|"attendees">("editor");
 const [query,setQuery]=useState("");
 const [pageTrail,setPageTrail]=useState<(string|null)[]>([null]),[nextCursor,setNextCursor]=useState(initialNextCursor),[pageBusy,setPageBusy]=useState(false),[pageError,setPageError]=useState(false);
 const pageLock=useRef(false),requestedTrail=useRef<(string|null)[]>([null]);
 const pageCopy=calendarPagingCopy(locale);
 const [dates,setDates]=useState<{key:string;items:Occurrence[];error:boolean}>(),[dateAttempt,setDateAttempt]=useState(0);

 const auth={authorization:`Bearer ${token}`};
 const lock=useRef(false);

 const [rows,setRows]=useState(initial),[document,setDraft]=useState<CalendarDraft>(emptyDraft),[selected,setSelected]=useState<CalendarRow|null>(null);
 const [busy,setBusy]=useState(false),[message,setMessage]=useState(""),[error,setError]=useState("");
 const [coverBusy,setCoverBusy]=useState(false),[rights,setRights]=useState(false);
 const [occurrenceId,setOccurrenceId]=useState(""),[attendees,setAttendees]=useState<Attendee[]|null>(null),[attendeeError,setAttendeeError]=useState("");
 const [attendeeBusy,setAttendeeBusy]=useState(false);
 const [attendeeCursor,setAttendeeCursor]=useState<string|null>(null);
 const resolved=resolveCalendarCopy(document,editLocale,defaultLocale),draft={...document,...resolved.copy};
 const hasTranslation=hasCalendarCopy(document,editLocale,defaultLocale);
 const dirty=JSON.stringify(document)!==JSON.stringify(selected?.draft??emptyDraft);
 useEffect(()=>{onDirtyChange(dirty);return()=>onDirtyChange(false);},[dirty,onDirtyChange]);
 useEffect(()=>{onBusyChange(busy||coverBusy||attendeeBusy||pageBusy);return()=>onBusyChange(false);},[busy,coverBusy,attendeeBusy,pageBusy,onBusyChange]);
 const set=<K extends keyof CalendarDraft>(key:K,value:CalendarDraft[K])=>setDraft(q=>["title","description","location"].includes(key)?writeCalendarCopy(q,editLocale,{...resolveCalendarCopy(q,editLocale,defaultLocale).copy,[key]:value}):({...q,[key]:value}));
 async function uploadCover(file:File){
  setCoverBusy(true);setError("");setMessage("");
  try{
   const form=new FormData();form.set("file",file);form.set("rightsConfirmed","true");
   const r=await fetch("/api/calendar-cover",{method:"POST",headers:auth,body:form});
   const data=await r.json() as {coverId?:unknown;error?:string};
   if(!r.ok||!isCalendarCoverId(data.coverId))throw Error(data.error??t("Nie udało się wgrać okładki."));
   set("coverId",data.coverId);setRights(false);setMessage(selected?.publishedAt?t("Zdjęcie wgrano. Zapisz zmiany w wydarzeniu."):t("Zdjęcie wgrano. Zapisz szkic lub opublikuj wydarzenie."));
  }catch(e){setError(e instanceof Error?e.message:t("Nie udało się wgrać okładki."));}
  finally{setCoverBusy(false);}
 }
 async function save(form:FormEvent<HTMLFormElement>){
  form.preventDefault();
  if(coverBusy||busy||lock.current||pageLock.current)return;
  const action=selected?.publishedAt?"update_published":(form.nativeEvent as SubmitEvent).submitter?.getAttribute("value")==="publish"?"publish":"draft";
  if(action==="publish"&&!window.confirm(t("Opublikować terminy wydarzenia? Opublikowanego harmonogramu nie można jeszcze edytować w pilocie.")))return;
  if(action==="update_published"&&!window.confirm(t("Zapisać zmiany we wszystkich terminach tego wydarzenia? Terminy i zgłoszenia pozostaną bez zmian.")))return;
  const event=action==="update_published"?{title:document.title,description:document.description,location:document.location,coverId:document.coverId,contentLocale:document.contentLocale,translations:document.translations,...(document.rsvpEnabled?{registration:{closed:document.registrationClosed??false,capacity:document.capacity}}:{})}:document;
  lock.current=true;setBusy(true);setMessage("");setError("");
  try{
   const r=await fetch("/api/calendar",{method:"PUT",headers:{"content-type":"application/json",...auth},body:JSON.stringify({id:selected?.id??null,revision:selected?.revision??0,action,event})});
   const data=await r.json() as {event?:CalendarRow;error?:string};
   if(r.status===409&&data.error!=="Limit nie może być niższy niż liczba aktywnych zapisów w którymkolwiek terminie.")throw Error(t("Ktoś zmienił wydarzenie w innym oknie. Skopiuj swoje poprawki, odśwież stronę i sprawdź najnowszą wersję."));
   if(!r.ok||!data.event)throw Error(data.error??t("Zmiany nie zostały zapisane."));
   const saved=data.event;setRows(old=>old.map(row=>row.id===saved.id?saved:row));setSelected(saved);setDraft(saved.draft);
   setMessage(action==="update_published"?t("Zapisano zmiany we wszystkich terminach. Zgłoszenia są bez zmian."):action==="publish"?t("Wydarzenie opublikowano."):t("Szkic zapisany. Nie jest publiczny."));
   setOccurrenceId("");setAttendees(null);setAttendeeCursor(null);
   if(action!=="draft")router.refresh();
  }catch(e){setError(e instanceof Error?e.message:t("Zmiany nie zostały zapisane."));}
  finally{lock.current=false;setBusy(false);}
 }
 async function loadAttendees(cursor:string|null=null){
  if(!occurrenceId||pending||pageLock.current)return;
  if(!cursor)setAttendees(null);setAttendeeError("");setAttendeeBusy(true);
  try{
   const r=await fetch("/api/calendar?scope=attendees&occurrenceId="+encodeURIComponent(occurrenceId)+(cursor?"&cursor="+encodeURIComponent(cursor):""),{cache:"no-store",headers:auth});
   const data=await r.json() as {attendees?:Attendee[];nextCursor?:string|null;error?:string};
   if(!r.ok||!Array.isArray(data.attendees))throw Error(data.error??t("Nie można odczytać uczestników."));
   const page=data.attendees;setAttendees(old=>cursor?[...(old??[]),...page]:page);setAttendeeCursor(data.nextCursor??null);
  }catch(e){setAttendeeError(e instanceof Error?e.message:t("Nie można odczytać uczestników."));}
  finally{setAttendeeBusy(false);}
 }
 const coverUrl=calendarCoverUrl(draft.coverId),pending=busy||coverBusy||attendeeBusy||pageBusy,published=Boolean(selected?.publishedAt);
 const datesKey=selected?.publishedAt?selected.id+":"+selected.revision+":"+dateAttempt:"";
 const occurrences=datesKey?(dates?.key===datesKey?dates.items:[]):initialOccurrences;
 const datesLoading=!!datesKey&&dates?.key!==datesKey,datesError=dates?.key===datesKey&&dates.error;
 useEffect(()=>{
  if(!selected?.publishedAt)return;
  const controller=new AbortController(),key=datesKey;
  fetch("/api/calendar?scope=event_dates&eventId="+encodeURIComponent(selected.id),{headers:{authorization:`Bearer ${token}`},cache:"no-store",signal:AbortSignal.any([controller.signal,AbortSignal.timeout(10000)])}).then(async response=>{if(!response.ok)throw Error();return response.json();}).then(data=>{if(!controller.signal.aborted)setDates({key,items:data.occurrences,error:false});}).catch(()=>{if(!controller.signal.aborted)setDates({key,items:[],error:true});});
  return()=>controller.abort();
 },[selected?.id,selected?.publishedAt,datesKey,token]);
 async function loadPage(trail:(string|null)[]){
  if(pending||pageLock.current||lock.current||dirty&&!window.confirm(t("Porzucić niezapisane zmiany?")))return;
  pageLock.current=true;requestedTrail.current=trail;setPageBusy(true);setPageError(false);
  try{
   const cursor=trail[trail.length-1],r=await fetch("/api/calendar?scope=editor"+(cursor?"&cursor="+encodeURIComponent(cursor):""),{headers:auth,cache:"no-store",signal:AbortSignal.timeout(10000)});
   if(!r.ok)throw Error();const value=await r.json();
   setRows(value.events);setNextCursor(value.nextCursor);setPageTrail(trail);setSelected(null);setDraft(emptyDraft);setQuery("");setPanel("editor");setOccurrenceId("");setAttendees(null);setAttendeeCursor(null);setAttendeeError("");setMessage("");setError("");
  }catch{setPageError(true);}finally{pageLock.current=false;setPageBusy(false);}
 }
 const selectedOccurrence=occurrences.find(item=>item.id===occurrenceId);
 const displayRows=selected&&!rows.some(row=>row.id===selected.id)?[selected,...rows]:rows;
 const visibleRows=displayRows.filter(row=>resolveCalendarCopy(row.draft,editLocale,defaultLocale).copy.title.toLocaleLowerCase().includes(query.toLocaleLowerCase()));
 function choose(row:CalendarRow|null){
  if(pending||pageLock.current||lock.current||dirty&&!window.confirm(t("Porzucić niezapisane zmiany?")))return;
  setOccurrenceId("");setAttendees(null);setAttendeeCursor(null);setAttendeeError("");setSelected(row);setDraft(row?.draft??emptyDraft);setRights(false);setMessage("");setError("");setPanel("editor");
 }
 function showParticipants(){setPanel("attendees");setAttendees(null);setAttendeeError("");}
 return <>
 <div className="ca-toolbar"><div className="ca-view-switch"><button type="button" disabled={pending} aria-pressed={panel==="editor"} onClick={()=>setPanel("editor")}><CalendarDays aria-hidden="true"/>{t("Wydarzenia")}</button><button type="button" disabled={pending} aria-pressed={panel==="attendees"} onClick={showParticipants}><Users aria-hidden="true"/>{t("Uczestnicy")}</button></div><button type="button" className="ca-primary" disabled={pending} onClick={()=>choose(null)}><Plus aria-hidden="true"/>{t("Nowe wydarzenie")}</button></div>
 <ContentLanguage value={editLocale} source={document.contentLocale??defaultLocale} fallback={resolved.locale} disabled={pending} onChange={value=>{if(!selected&&!document.title.trim()&&!Object.keys(document.translations??{}).length)setDraft(old=>({...old,contentLocale:value}));setEditLocale(value);}} onCreate={!hasTranslation?()=>setDraft(old=>writeCalendarCopy(old,editLocale,structuredClone(resolved.copy))):undefined} onRemove={editLocale!==(document.contentLocale??defaultLocale)&&hasTranslation?()=>setDraft(old=>{const translations={...old.translations};delete translations[editLocale];return {...old,translations};}):undefined}/>
 <CalendarPager page={pageTrail.length} next={!!nextCursor} previous={pageTrail.length>1} loading={pageBusy} error={pageError} disabled={pending} onNext={()=>{if(nextCursor)void loadPage([...pageTrail,nextCursor]);}} onPrevious={()=>void loadPage(pageTrail.slice(0,-1))} onReload={()=>void loadPage([null])} onRetry={()=>void loadPage(requestedTrail.current)}/>
 {panel==="editor"?<div className="ca-workspace"><aside className="ca-sidebar" aria-label={t("Lista wydarzeń")}><div className="ca-list-heading"><h2>{t("Twoje wydarzenia")}</h2><span>{rows.length}</span></div>
 <div className="ca-mobile-select"><label>{t("Wybierz wydarzenie")}<select disabled={pending} value={selected?.id??""} onChange={event=>choose(rows.find(row=>row.id===event.target.value)??null)}><option value="">{t("Nowe wydarzenie")}</option>{displayRows.map(row=><option key={row.id} value={row.id}>{resolveCalendarCopy(row.draft,editLocale,defaultLocale).copy.title} · {row.publishedAt?t("Opublikowane"):t("Szkic")}</option>)}</select></label></div>
 <div className="ca-desktop-list"><label className="sr-only" htmlFor="calendar-event-search">{pageCopy.filter}</label><input id="calendar-event-search" type="search" placeholder={pageCopy.filter} value={query} onChange={event=>setQuery(event.target.value)}/><ul>{visibleRows.map(row=><li key={row.id}><button type="button" disabled={pending} aria-pressed={selected?.id===row.id} onClick={()=>choose(row)}><span className={`ca-list-status${row.publishedAt?" ca-is-published":""}`}>{row.publishedAt?t("Opublikowane"):t("Szkic")}</span><strong>{resolveCalendarCopy(row.draft,editLocale,defaultLocale).copy.title}</strong><span className="ca-list-date">{row.draft.localStart.replace("T"," · ")}</span></button></li>)}</ul>{visibleRows.length===0&&<p className="ca-empty-list">{rows.length?t("Brak pasujących wydarzeń."):t("Utwórz pierwsze wydarzenie.")}</p>}</div></aside>
 <form className="ca-editor" onSubmit={save} aria-busy={busy||coverBusy}><div className="ca-editor-heading"><div><span className={`ca-badge${published?" ca-badge-published":""}`}>{published?<Check aria-hidden="true"/>:<LockKeyhole aria-hidden="true"/>}{published?t("Opublikowane"):t("Prywatny szkic")}</span><h2>{selected?draft.title||t("Bez tytułu"):t("Nowe wydarzenie")}</h2></div><span className="ca-save-state">{dirty?t("Niezapisane zmiany"):selected?t("Zapisano"):t("Jeszcze niezapisane")}</span></div>
 {message&&<p className="ca-notice ca-success" role="status"><Check aria-hidden="true"/>{message}</p>}{error&&<p className="ca-notice ca-error" role="alert">{t(error)}</p>}
 <fieldset className="ca-card" disabled={busy||coverBusy||pageBusy||!hasTranslation}><legend>{t("O wydarzeniu")}</legend><p className="ca-help">{t("Te informacje zobaczą odwiedzający po publikacji.")}</p>
 <label>{t("Tytuł")}<input required maxLength={120} value={draft.title} placeholder={t("Nazwa spotkania")} onChange={event=>set("title",event.target.value)}/></label>
 <label>{t("Opis")}<textarea rows={4} maxLength={2000} value={draft.description} placeholder={t("Co warto wiedzieć przed spotkaniem?")} onChange={event=>set("description",event.target.value)}/></label>
 <label>{t("Miejsce lub adres")}<input maxLength={250} value={draft.location} placeholder={t("Sala, budynek lub adres")} onChange={event=>set("location",event.target.value)}/></label></fieldset>
 <fieldset className="ca-card" disabled={busy||coverBusy||pageBusy||published}><legend><CalendarDays aria-hidden="true"/>{t("Termin spotkania")}</legend><p className="ca-help"><Clock3 aria-hidden="true"/>{t("Strefa wydarzenia")}: {draft.timeZone??legacyTimeZone}</p><p className="ca-help">{t("Strefa zostaje przypisana przy tworzeniu wydarzenia. Zmiana ustawień strony nie przesuwa jego terminów.")}</p><div className="ca-field-grid"><label>{t("Początek")}<input type="datetime-local" required value={draft.localStart} onChange={event=>set("localStart",event.target.value)}/></label><label>{t("Koniec")}<input type="datetime-local" required value={draft.localEnd} onChange={event=>set("localEnd",event.target.value)}/></label></div>
 <div className="ca-field-grid"><label>{t("Powtarzanie")}<select value={draft.recurrence} onChange={event=>{const recurrence=event.target.value as CalendarDraft["recurrence"];setDraft(old=>({...old,recurrence,recurrenceCount:recurrence==="none"?1:Math.max(2,old.recurrenceCount)}));}}><option value="none">{t("Jednorazowe")}</option><option value="weekly">{t("Co tydzień")}</option><option value="monthly">{t("Co miesiąc")}</option></select></label>{draft.recurrence!=="none"&&<label>{t("Liczba wystąpień")}<input type="number" min="2" max="52" required value={draft.recurrenceCount} onChange={event=>set("recurrenceCount",Number(event.target.value))}/></label>}</div></fieldset>
 <fieldset className="ca-card" disabled={busy||coverBusy||pageBusy}><legend><Users aria-hidden="true"/>{t("Zapisy i miejsca")}</legend><label className="ca-check ca-enrollment"><input type="checkbox" disabled={published} checked={draft.rsvpEnabled} onChange={event=>{const rsvpEnabled=event.target.checked;setDraft(old=>({...old,rsvpEnabled,capacity:rsvpEnabled?(old.capacity??10):null,rsvpFields:rsvpEnabled?old.rsvpFields:{...defaultRsvpFields}}));}}/><span><strong>{t("Włącz zapisy")}</strong><small>{t("Rezerwacja miejsca bez zakładania konta")}</small></span></label>
 {draft.rsvpEnabled?<>{published&&<label className="ca-check"><input type="checkbox" checked={draft.registrationClosed??false} onChange={event=>set("registrationClosed",event.target.checked)}/><span>{t("Zamknij zapisy")}</span></label>}
 <label>{t("Liczba miejsc")}<select value={draft.capacity===null?"unlimited":"limited"} onChange={event=>set("capacity",event.target.value==="unlimited"?null:10)}><option value="limited">{t("Z limitem miejsc")}</option><option value="unlimited">{t("Bez limitu miejsc")}</option></select></label>
 {draft.capacity!==null&&<label className="ca-capacity">{t("Limit miejsc na termin")}<input type="number" min="1" max="200" required value={draft.capacity??""} onChange={event=>set("capacity",Number(event.target.value))}/><small>{t("Każdy termin ma osobny limit. Odwołanie zapisu zwalnia miejsce.")}</small></label>}<div className="ca-form-fields"><h3>{t("Dane w formularzu")}</h3><p className="ca-help">{t("E-mail jest zawsze wymagany. Zaznaczone pola również będą obowiązkowe.")}</p><div className="ca-field-options">{rsvpFieldKeys.map(key=><label className="ca-check" key={key}><input type="checkbox" disabled={published} checked={draft.rsvpFields[key]} onChange={event=>set("rsvpFields",{...draft.rsvpFields,[key]:event.target.checked})}/><span>{t(rsvpFieldLabels[key])}</span></label>)}</div></div></>:<p className="ca-help">{t("Spotkanie będzie dostępne bez formularza zapisu.")}</p>}</fieldset>
 {published&&<p className="ca-notice ca-locked"><LockKeyhole aria-hidden="true"/>{t("Daty i pola formularza pozostają ustalone. Zmiany zapisów i limitu obejmują całą serię. Istniejące zgłoszenia i zgody zostają zachowane.")}</p>}
 <details className="ca-cover"><summary><span><ImagePlus aria-hidden="true"/>{t("Zdjęcie okładki")}<small>{t("Opcjonalne")}</small></span><ChevronRight aria-hidden="true"/></summary><fieldset disabled={busy||coverBusy||pageBusy}><legend className="sr-only">{t("Zdjęcie okładki")}</legend>{coverUrl&&<div className="ca-cover-preview"><Image src={coverUrl} width={640} height={360} alt={t("Podgląd okładki wydarzenia")} unoptimized/><button type="button" className="ca-text-button" onClick={()=>set("coverId",null)}>{t("Usuń okładkę z wydarzenia")}</button></div>}<p className="ca-help">{t("JPG, PNG, WebP lub AVIF · do 8 MiB. Przesłanie zdjęcia nie publikuje wydarzenia.")}</p><label className="ca-check"><input type="checkbox" checked={rights} onChange={event=>setRights(event.target.checked)}/><span>{t("Mam prawo opublikować to zdjęcie")}</span></label><label>{t("Wybierz zdjęcie")}<input type="file" accept="image/jpeg,image/png,image/webp,image/avif" disabled={!rights} onChange={event=>{const file=event.target.files?.[0];event.target.value="";if(file&&rights)void uploadCover(file);}}/></label>{coverBusy&&<p role="status">{t("Przesyłanie zdjęcia…")}</p>}</fieldset></details>
 <div className="ca-actions"><p>{message||t(error)||(published?t("Zmiany obejmą całą serię"):dirty?t("Zapisz szkic lub udostępnij wydarzenie"):t("Szkic jest widoczny tylko w redakcji"))}</p><div>{published?<button className="ca-primary" type="submit" value="update_published" disabled={busy||coverBusy||pageBusy}>{busy?t("Zapisywanie…"):t("Zapisz zmiany")}<Check aria-hidden="true"/></button>:<><button type="submit" value="draft" disabled={busy||coverBusy||pageBusy}>{busy?t("Zapisywanie…"):t("Zapisz szkic")}</button><button className="ca-primary" type="submit" value="publish" disabled={busy||coverBusy||pageBusy}>{t("Opublikuj wydarzenie")}<ArrowUpRight aria-hidden="true"/></button></>}</div></div>
 </form></div>:<section className="ca-attendees"><div className="ca-attendee-heading"><div><h2>{t("Uczestnicy spotkania")}</h2><p>{t("Wybierz konkretny termin, aby zobaczyć aktywne zapisy.")}</p></div><span className="ca-private"><ShieldCheck aria-hidden="true"/>{t("Tylko administrator")}</span></div>{!selected&&<p role="status">{pageCopy.chooseEvent}</p>}{datesLoading&&<p role="status">{pageCopy.loading}</p>}{datesError&&<p role="alert">{pageCopy.error} <button type="button" onClick={()=>setDateAttempt(n=>n+1)}>{pageCopy.retry}</button></p>}<div className="ca-attendee-controls"><label>{t("Termin z zapisami")}<select disabled={attendeeBusy||datesLoading||!selected} value={occurrenceId} onChange={event=>{setOccurrenceId(event.target.value);setAttendees(null);setAttendeeError("");}}><option value="">{t("Wybierz termin")}</option>{occurrences.filter(item=>item.rsvpEnabled).map(item=><option key={item.id} value={item.id}>{resolveCalendarCopy(item,editLocale,defaultLocale).copy.title} · {new Intl.DateTimeFormat(({PL:"pl",UA:"uk",EN:"en",DE:"de",ES:"es"})[locale],{timeZone:item.timeZone??legacyTimeZone,dateStyle:"medium",timeStyle:"short"}).format(new Date(item.startsAt))}</option>)}</select></label><button type="button" className="ca-primary" onClick={()=>void loadAttendees()} disabled={!occurrenceId||pending||datesLoading||datesError}>{attendeeBusy?t("Wczytywanie…"):attendees?t("Odśwież listę"):t("Pokaż zapisanych")}<Users aria-hidden="true"/></button></div>
 {attendeeError&&<p className="ca-notice ca-error" role="alert">{t(attendeeError)}</p>}
 {attendees?<><div className="ca-attendee-summary"><span>{attendees.length}<small> / {selectedOccurrence?.capacity??t("Bez limitu miejsc")} {selectedOccurrence?.capacity!==null?t("miejsc"):""}</small></span><p>{selectedOccurrence?resolveCalendarCopy(selectedOccurrence,editLocale,defaultLocale).copy.title:""}<time dateTime={selectedOccurrence?.startsAt}>{selectedOccurrence?zonedLocal(selectedOccurrence.startsAt,selectedOccurrence.timeZone??legacyTimeZone).replace("T"," · "):""}</time></p></div>{attendees.length?<ul className="ca-attendee-list">{attendees.map(person=><li key={person.contact}><div className="ca-attendee-person"><span className="ca-person-mark" aria-hidden="true">{(person.firstName||person.lastName||person.contact).slice(0,1).toLocaleUpperCase()}</span><div><strong>{[person.firstName,person.lastName].filter(Boolean).join(" ")||t("Uczestnik")}</strong><span>{person.contact}</span>{person.phone&&<span>{person.phone}</span>}</div></div><AttendeeConsent evidence={person.consent}/><span className="ca-attendee-active"><Check aria-hidden="true"/>{t("Aktywny zapis")}</span></li>)}</ul>:<div className="ca-attendee-empty"><Users aria-hidden="true"/><h3>{t("Brak aktywnych zapisów")}</h3><p>{t("Nowe zgłoszenia pojawią się tutaj po odświeżeniu listy.")}</p></div>}{attendeeCursor&&<button type="button" className="ca-primary" disabled={attendeeBusy} onClick={()=>void loadAttendees(attendeeCursor)}>{t("Wczytaj kolejnych uczestników")}</button>}</>:!attendeeBusy&&<div className="ca-attendee-empty"><ShieldCheck aria-hidden="true"/><h3>{t("Lista uczestników jest prywatna")}</h3><p>{t("Dane wczytamy dopiero po wybraniu terminu i kliknięciu „Pokaż zapisanych”.")}</p></div>}
 </section>}
 </>;
}

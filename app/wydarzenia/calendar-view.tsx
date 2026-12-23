"use client";
import {CalendarPager,type CalendarPageControls} from "../calendar/paging-controls";
import {calendarPagingCopy} from "../calendar/paging-messages";
import {legacyTimeZone,zonedLocal} from "../time-zone";
import {rsvpRetryMessage} from "../rsvp-rate-limit/public-copy";
import {useEffect,useId,useRef,useState,type FormEvent} from "react";
import Image from "next/image";
import {ArrowUpRight,Check,ChevronLeft,ChevronRight,Clock3,Copy,MapPin,ShieldCheck,Users} from "lucide-react";
import {useLocale,useInstallation} from "../locale-provider";
import {localeTag} from "../i18n";
import {calendarCoverUrl} from "../calendar-cover/model";
import {resolveCalendarCopy,canRsvp,rsvpFieldKeys,type Occurrence,type RsvpDetails,type RsvpFields} from "../calendar/model";
import {PageLanguageNote} from "../builder-languages";
import Link from "../localized-link";
import {useRsvpConsent} from "../rsvp-consent/context";
import {consentPublicCopy} from "../rsvp-consent/public-copy";
import {privacyPath} from "../privacy/model";
import {privacyPublicCopy} from "../privacy/public-copy";
import {calendarCopy} from "../calendar/copy";
import {monthWeeks,shiftMonth} from "../calendar/view-model";
import "../calendar/calendar.css";
import "../privacy/privacy.css";
import "../rsvp-consent/consent.css";

type PublicPaging=CalendarPageControls&{mode:"list"|"calendar";month:string;day:string;onRange:(mode:"list"|"calendar",month:string,day:string)=>void};
export function CalendarView({occurrences,rsvpAvailable,pagination,days}:{occurrences:Occurrence[];rsvpAvailable:boolean;pagination?:PublicPaging;days?:{day:string;count:number}[]|null}){
 const {locale}=useLocale(),copy=calendarCopy(locale),tag=localeTag(locale);
 const {timeZone}=useInstallation();
 const today=zonedLocal(new Date().toISOString(),timeZone??legacyTimeZone).slice(0,10);
 const [localMode,setMode]=useState<"list"|"calendar">("calendar"),[localMonth,setMonth]=useState(()=>occurrences[0]?zonedLocal(occurrences[0].startsAt,occurrences[0].timeZone??legacyTimeZone).slice(0,7):today.slice(0,7)),[localDay,setDay]=useState("");
 const mode=pagination?.mode??localMode,month=pagination?.month??localMonth,day=pagination?.day??localDay,pageCopy=calendarPagingCopy(locale);
 const pagePending=!!pagination?.loading||!!pagination?.error;
 function changeRange(nextMode:typeof mode,nextMonth:string,nextDay=""){
  if(pagination){pagination.onRange(nextMode,nextMonth,nextDay);return;}
  setMode(nextMode);setMonth(nextMonth);setDay(nextDay);
 }
 const [receipts,setReceipts]=useState<Record<string,string>>({});
 const months=new Intl.DateTimeFormat(tag,{timeZone:"UTC",month:"long",year:"numeric"});
 const dayLabel=(key:string)=>new Intl.DateTimeFormat(tag,{timeZone:"UTC",dateStyle:"full"}).format(new Date(key+"T12:00:00Z"));
 const byDay=new Map<string,number>(days?.map(item=>[item.day,item.count]));if(!days)for(const event of occurrences){const key=zonedLocal(event.startsAt,event.timeZone??legacyTimeZone).slice(0,10);byDay.set(key,(byDay.get(key)??0)+1);}
 const total=days?(day?(days.find(item=>item.day===day)?.count??0):days.reduce((sum,item)=>sum+item.count,0)):occurrences.length;
 const shown=mode==="list"?occurrences:occurrences.filter(event=>zonedLocal(event.startsAt,event.timeZone??legacyTimeZone).startsWith(day||month));
 function navigate(step:number){const next=shiftMonth(month,step);if(/^[1-9]\d{3}-/.test(next))changeRange(mode,next);}
 function cancelled(token:string){setReceipts(old=>Object.fromEntries(Object.entries(old).filter(([,value])=>value!==token)));}
 return <div className={`calendar-public calendar-view-${mode}`}>
  <div className="calendar-toolbar"><p><Clock3 aria-hidden="true"/>{copy.timezone}</p><div className="calendar-view-switch"><button type="button" aria-pressed={mode==="calendar"} disabled={pagination?.loading} onClick={()=>changeRange("calendar",month)}>{copy.calendar}</button><button type="button" aria-pressed={mode==="list"} disabled={pagination?.loading} onClick={()=>changeRange("list",month)}>{copy.list}</button></div></div>
  <div className="calendar-layout">
   {mode==="calendar"&&<aside className="calendar-month" aria-label={copy.calendar}>
    <div className="calendar-month-heading"><h2 aria-live="polite">{months.format(new Date(month+"-01T12:00:00Z"))}</h2><div><button className="calendar-icon-button" type="button" aria-label={copy.previous} disabled={pagination?.loading} onClick={()=>navigate(-1)}><ChevronLeft aria-hidden="true"/></button><button className="calendar-icon-button" type="button" aria-label={copy.next} disabled={pagination?.loading} onClick={()=>navigate(1)}><ChevronRight aria-hidden="true"/></button></div></div>
    <label className="calendar-month-picker"><span className="sr-only">{copy.calendar}</span><input type="month" min="1000-01" max="9999-12" value={month} disabled={pagination?.loading} onChange={event=>{if(/^[1-9]\d{3}-(0[1-9]|1[0-2])$/.test(event.target.value))changeRange(mode,event.target.value);}}/></label>
    <table className="calendar-month-table"><caption className="sr-only">{months.format(new Date(month+"-01T12:00:00Z"))}</caption><thead><tr>{Array.from({length:7},(_,i)=><th scope="col" key={i}>{new Intl.DateTimeFormat(tag,{timeZone:"UTC",weekday:"short"}).format(new Date(Date.UTC(2027,0,4+i)))}</th>)}</tr></thead>
     <tbody>{monthWeeks(month).map((week,index)=><tr key={index}>{week.map(cell=>{const count=byDay.get(cell.key)??0;return <td key={cell.key}><button type="button" className={`calendar-day${cell.inside?"":" calendar-day-outside"}${count?" calendar-day-event":""}`} aria-pressed={day===cell.key} aria-current={cell.key===today?"date":undefined} aria-label={`${dayLabel(cell.key)}${cell.inside?` · ${pagePending?pageCopy.loading:copy.dayEvents+": "+count}`:""}`} disabled={pagination?.loading} onClick={()=>changeRange(mode,cell.key.slice(0,7),cell.key)}><span>{cell.day}</span>{count>0&&<span className="calendar-day-dots" aria-hidden="true">{Array.from({length:Math.min(count,3)},(_,i)=><i key={i}/>)}</span>}</button></td>;})}</tr>)}</tbody>
    </table>
    <div className="calendar-month-footer"><span><i/>{copy.marked}</span><button type="button" disabled={pagination?.loading} onClick={()=>changeRange(mode,today.slice(0,7),today)}>{copy.today}</button></div>
   </aside>}
   <section className="calendar-agenda" aria-label={copy.allEvents}>
    <div className="calendar-agenda-heading"><div><p>{mode==="list"?copy.allEvents:day?dayLabel(day):copy.monthEvents}</p><span aria-label={`${copy.dayEvents}: ${total}`}>{pagePending?"—":pagination?total:shown.length}</span></div>{day&&mode==="calendar"&&<button type="button" disabled={pagination?.loading} onClick={()=>changeRange(mode,month)}>{copy.reset}</button>}</div>
    {pagePending?<p role="status">{pagination?.loading?pageCopy.loading:pageCopy.error}</p>:shown.length===0?<div className="calendar-empty"><h3>{day?copy.empty:copy.emptyMonth}</h3>{day&&<button type="button" disabled={pagination?.loading} onClick={()=>changeRange(mode,month)}>{copy.reset}<ArrowUpRight aria-hidden="true"/></button>}</div>:<div className="calendar-event-list">{shown.map(event=><EventCard key={event.id} event={event} rsvpAvailable={rsvpAvailable} receipt={receipts[event.id]??""} onRegistered={token=>setReceipts(old=>({...old,[event.id]:token}))}/>)}</div>}
    {pagination?.next&&!pagePending&&<p className="calendar-page-note">{pageCopy.partial}</p>}{pagination&&<CalendarPager {...pagination}/>}
   </section>
  </div>
  <Cancellation onCancelled={cancelled}/>
 </div>;
}
function EventCard({event,rsvpAvailable,receipt,onRegistered}:{event:Occurrence;rsvpAvailable:boolean;receipt:string;onRegistered:(token:string)=>void}){
 const {locale}=useLocale(),{defaultLocale}=useInstallation(),copy=calendarCopy(locale),tag=localeTag(locale),cover=calendarCoverUrl(event.coverId);
 const resolved=resolveCalendarCopy(event,locale,defaultLocale),content=resolved.copy;
 const date=new Date(event.startsAt),end=new Date(event.endsAt),format=(options:Intl.DateTimeFormatOptions,value=date)=>new Intl.DateTimeFormat(tag,{timeZone:event.timeZone??legacyTimeZone,...options}).format(value);
 const open=event.rsvpEnabled&&rsvpAvailable&&canRsvp(event);
 return <article className="calendar-event-card">
  <div className="calendar-event-date" aria-hidden="true"><span>{format({month:"short"}).replace(".","")}</span><strong>{format({day:"numeric"})}</strong><small>{format({weekday:"short"})}</small></div>
  <div className="calendar-event-content">{cover&&<Image className="calendar-event-cover" src={cover} alt="" width={960} height={540} unoptimized/>}
   <PageLanguageNote locale={resolved.locale}/><h3 lang={localeTag(resolved.locale)}>{content.title}</h3><div className="calendar-event-meta"><span><Clock3 aria-hidden="true"/><time dateTime={event.startsAt}>{format({hour:"2-digit",minute:"2-digit"})}–{format({hour:"2-digit",minute:"2-digit"},end)}</time><span className="sr-only">{format({dateStyle:"full"})}</span></span>{content.location&&<span lang={localeTag(resolved.locale)}><MapPin aria-hidden="true"/>{content.location}</span>}</div>
   {content.description&&<p lang={localeTag(resolved.locale)} className="calendar-event-description">{content.description}</p>}
   <p className="calendar-event-zone">{copy.timezone}: {event.timeZone??legacyTimeZone}</p><div className="calendar-event-status">{!event.rsvpEnabled?<span className="calendar-free"><Check aria-hidden="true"/>{copy.free}</span>:<span><Users aria-hidden="true"/>{event.capacity===null?copy.unlimited:<>{copy.capacity}: {event.capacity}</>}</span>}{event.rsvpEnabled&&!open&&<span>{!rsvpAvailable?copy.disabled:copy.closed}</span>}</div>
   {open&&<Registration id={event.id} fields={event.rsvpFields} receipt={receipt} onRegistered={onRegistered}/>}
  </div>
 </article>;
}
async function rsvp(body:unknown){
 const response=await fetch("/api/event-rsvp",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify(body),signal:AbortSignal.timeout(15000)});
 return response.json() as Promise<{status?:string;error?:string;cancelToken?:string;retryAfter?:number}>;
}
function Registration({id,fields,receipt,onRegistered}:{id:string;fields:RsvpFields;receipt:string;onRegistered:(token:string)=>void}){
 const {locale}=useLocale(),copy=calendarCopy(locale),formId=useId();
 const consentState=useRsvpConsent(),consent=consentState.consent,consentCopy=consentPublicCopy[locale];
 const [acceptedFor,setAcceptedFor]=useState("");
 const [consentStatus,setConsentStatus]=useState<"required"|"changed"|"unavailable"|"">("");
 const consentKey=consent?.required?[consent.revision,consent.policyVersion,consent.locale,consent.textLocale,consent.policyLocale].join(":"):"";
 const receiptRef=useRef<HTMLDivElement>(null),hadReceipt=useRef(Boolean(receipt));
 useEffect(()=>{if(receipt&&!hadReceipt.current)receiptRef.current?.focus();hadReceipt.current=Boolean(receipt);},[receipt]);
 const [retryAfter,setRetryAfter]=useState(60);
 const [details,setDetails]=useState<RsvpDetails>({}),[contact,setContact]=useState(""),[status,setStatus]=useState<keyof ReturnType<typeof calendarCopy>|"rateLimited"|"">(""),[working,setWorking]=useState(false),[copied,setCopied]=useState<"copied"|"copyFailed"|"">("");
 async function register(event:FormEvent<HTMLFormElement>){
  event.preventDefault();if(working)return;
  if(!consent){setConsentStatus("unavailable");return;}
  if(consent.required&&acceptedFor!==consentKey){setConsentStatus("required");return;}
  setWorking(true);setStatus("");setConsentStatus("");
  try{const result=await rsvp({action:"register",occurrenceId:id,contact,details:Object.fromEntries(rsvpFieldKeys.filter(k=>fields[k]).map(k=>[k,details[k]??""])),...(consent.required?{consent:{accepted:true,revision:consent.revision,policyVersion:consent.policyVersion,locale:consent.locale,textLocale:consent.textLocale,policyLocale:consent.policyLocale}}:{})});if(result.status==="registered"&&result.cancelToken){onRegistered(result.cancelToken);setContact("");setDetails({});setAcceptedFor("");}else if(result.status==="rate_limited"){setRetryAfter(result.retryAfter??60);setStatus("rateLimited");}else if(["consent_required","consent_changed","consent_unavailable"].includes(result.status??"")){setAcceptedFor("");setConsentStatus(result.status==="consent_required"?"required":result.status==="consent_changed"?"changed":"unavailable");consentState.reload();}else setStatus(result.status==="full"?"full":result.status==="closed"?"closed":result.status==="unavailable"?"duplicate":result.status==="disabled"?"disabled":result.status==="invalid_fields"?"invalidFields":"error");}
  catch{setStatus("error");}finally{setWorking(false);}
 }
 async function copyCode(){try{await navigator.clipboard.writeText(receipt);setCopied("copied");}catch{setCopied("copyFailed");}}
 if(receipt)return <div ref={receiptRef} tabIndex={-1} className="calendar-receipt" role="status"><h4><Check aria-hidden="true"/>{copy.confirmed}</h4><p>{copy.keep}</p><span>{copy.code}</span><code>{receipt}</code><button type="button" className="calendar-copy-button" onClick={()=>void copyCode()}><Copy aria-hidden="true"/>{copied?copy[copied]:copy.copy}</button></div>;
 return <details className="calendar-registration"><summary>{copy.register}<ArrowUpRight aria-hidden="true"/></summary><form onSubmit={register} aria-busy={working}>
  <h4>{copy.register}</h4><fieldset disabled={working}><label htmlFor={formId+"-email"}>{copy.email}</label><input id={formId+"-email"} type="email" autoComplete="email" required maxLength={254} value={contact} onChange={e=>setContact(e.target.value)}/>
  <div className="calendar-fields">{rsvpFieldKeys.filter(key=>fields[key]).map(key=><div key={key}><label htmlFor={formId+key}>{copy[key]}</label><input id={formId+key} type={key==="phone"?"tel":"text"} autoComplete={key==="phone"?"tel":key==="firstName"?"given-name":"family-name"} required maxLength={80} value={details[key]??""} onChange={e=>setDetails(old=>({...old,[key]:e.target.value}))}/></div>)}</div>
  {!consent&&<div className="calendar-consent-state" role="status">{consentState.error?consentCopy.unavailable:consentCopy.loading}{consentState.error&&<button type="button" onClick={()=>consentState.reload()}>{consentCopy.retry}</button>}</div>}
  {consent?.required&&<div className="calendar-consent"><PageLanguageNote locale={consent.textLocale}/><label className="calendar-consent-label"><input type="checkbox" required checked={acceptedFor===consentKey} onInvalid={event=>event.currentTarget.setCustomValidity(consentCopy.required)} onChange={event=>{event.currentTarget.setCustomValidity("");setAcceptedFor(event.target.checked?consentKey:"");}}/><span lang={localeTag(consent.textLocale)}>{consent.text}</span></label><p lang={localeTag(consent.policyLocale)}>{consent.policyTitle}</p><PageLanguageNote locale={consent.policyLocale}/></div>}
  <p className="calendar-privacy"><ShieldCheck aria-hidden="true"/>{copy.privacy}</p><p className="calendar-policy-link"><Link href={privacyPath} target="_blank" rel="noopener noreferrer">{privacyPublicCopy[locale].link}</Link></p><button className="calendar-primary" type="submit" disabled={!consent||consentState.error}>{working?copy.working:copy.submit}<ArrowUpRight aria-hidden="true"/></button></fieldset><p className="calendar-form-status" role="status">{consentStatus?consentCopy[consentStatus]:status==="rateLimited"?rsvpRetryMessage(locale,retryAfter):status?copy[status]:""}</p>
 </form></details>;
}
function Cancellation({onCancelled}:{onCancelled:(token:string)=>void}){
 const {locale}=useLocale(),copy=calendarCopy(locale),inputId=useId();
 const [retryAfter,setRetryAfter]=useState(60);
 const [token,setToken]=useState(""),[status,setStatus]=useState<keyof ReturnType<typeof calendarCopy>|"rateLimited"|"">(""),[working,setWorking]=useState(false);
 async function cancel(event:FormEvent<HTMLFormElement>){
  event.preventDefault();if(working)return;setWorking(true);setStatus("");
  try{const value=token.trim(),result=await rsvp({action:"cancel",token:value});if(result.status==="cancelled"){onCancelled(value);setToken("");setStatus("cancelled");}else if(result.status==="rate_limited"){setRetryAfter(result.retryAfter??60);setStatus("rateLimited");}else setStatus(result.status==="not_found"?"notFound":"error");}
  catch{setStatus("error");}finally{setWorking(false);}
 }
 return <details className="calendar-cancellation"><summary><span><strong>{copy.cancelTitle}</strong><span>{copy.cancelIntro}</span></span><ChevronRight aria-hidden="true"/></summary><form onSubmit={cancel} aria-busy={working}><label htmlFor={inputId}>{copy.cancelCode}</label><div><input id={inputId} type="text" autoComplete="off" required minLength={43} maxLength={43} value={token} onChange={e=>setToken(e.target.value)}/><button type="submit" disabled={working}>{working?copy.working:copy.cancelButton}</button></div><p role="status">{status==="rateLimited"?rsvpRetryMessage(locale,retryAfter):status?copy[status]:""}</p></form></details>;
}

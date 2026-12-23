import {isInstallationLocale,type InstallationLocale as Locale} from "../installation-model";
import { isCalendarCoverId } from "../calendar-cover/model";
import {legacyTimeZone,parseTimeZone,zonedLocal,zonedUtc} from "../time-zone";
import type { EventRecurrence } from "../event-model";

export const rsvpFieldKeys = ["firstName","lastName","phone"] as const;
export type RsvpField = (typeof rsvpFieldKeys)[number];
export type RsvpFields = Record<RsvpField,boolean>;
export type RsvpDetails = Partial<Record<RsvpField,string>>;
export const defaultRsvpFields:RsvpFields={firstName:false,lastName:false,phone:false};
export const rsvpFieldLabels:Record<RsvpField,string>={firstName:"Imię",lastName:"Nazwisko",phone:"Telefon"};
export function parseRsvpFields(input:unknown):RsvpFields{
 if(input===undefined)return {...defaultRsvpFields};
 if(!input||typeof input!=="object"||Array.isArray(input))throw Error("Nieprawidłowe pola zapisów.");
 const x=input as Record<string,unknown>;
 if(Object.keys(x).length!==3||rsvpFieldKeys.some(k=>typeof x[k]!=="boolean"))throw Error("Nieprawidłowe pola zapisów.");
 return {firstName:x.firstName===true,lastName:x.lastName===true,phone:x.phone===true};
}
export function normalizeRsvpDetails(input:unknown):RsvpDetails{
 if(input===undefined)return {};
 if(!input||typeof input!=="object"||Array.isArray(input))throw Error("Sprawdź dane zapisu.");
 const out:RsvpDetails={};
 for(const [key,value] of Object.entries(input)){
  if(!rsvpFieldKeys.includes(key as RsvpField)||typeof value!=="string"||value.length>80||/[\u0000-\u001F\u007F]/.test(value))throw Error("Sprawdź dane zapisu.");
  const text=value.trim();
  if(!text)throw Error("Uzupełnij wymagane pola.");
  if(key==="phone"){
   if(!/^\+?[0-9 ().-]+$/.test(text))throw Error("Podaj prawidłowy numer telefonu.");
   const phone=text.replace(/[ ().-]/g,"");
   if(!/^\+?[0-9]{7,15}$/.test(phone))throw Error("Podaj prawidłowy numer telefonu.");
   out.phone=phone;
  }else out[key as "firstName"|"lastName"]=text;
 }
 return out;
}
export type CalendarCopy={title:string;description:string;location:string};
export type CalendarLanguages={contentLocale?:Locale;translations?:Partial<Record<Locale,CalendarCopy>>};
export type CalendarDraft = CalendarLanguages & {registrationClosed?:boolean;timeZone?:string;title:string;description:string;location:string;localStart:string;localEnd:string;recurrence:EventRecurrence;recurrenceCount:number;rsvpEnabled:boolean;capacity:number|null;rsvpFields:RsvpFields;coverId:string|null};
export type CalendarRow = {id:string;draft:CalendarDraft;revision:number;publishedAt:string|null};
export type Occurrence = CalendarLanguages & {registrationClosed?:boolean;timeZone?:string;id:string;eventId:string;title:string;description:string;location:string;startsAt:string;endsAt:string;rsvpEnabled:boolean;capacity:number|null;rsvpFields:RsvpFields;coverId:string|null};
export const initialCalendarDraft:CalendarDraft={title:"",description:"",location:"",localStart:"",localEnd:"",recurrence:"none",recurrenceCount:1,rsvpEnabled:false,capacity:null,rsvpFields:{...defaultRsvpFields},coverId:null};
export const isCalendarId = (v:unknown):v is string => typeof v==="string"&&/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(v);
export const warsawLocal=(iso:string)=>zonedLocal(iso,legacyTimeZone);
export const warsawUtc=(local:string)=>zonedUtc(local,legacyTimeZone);
function field(value:unknown,label:string,max:number,required=false){
 if(typeof value!=="string"||value.length>max||required&&!value.trim())throw Error("Sprawdź pole: "+label);
 return value.trim();
}
export type RegistrationSettings={closed:boolean;capacity:number|null};
function validCapacity(value:unknown){return value===null||typeof value==="number"&&Number.isInteger(value)&&value>=1&&value<=200;}
export function parseRegistrationSettings(value:unknown):RegistrationSettings{
 if(!value||typeof value!=="object"||Array.isArray(value))throw Error("Sprawdź ustawienia zapisów.");
 const x=value as Record<string,unknown>;
 if(Object.keys(x).sort().join()!=="capacity,closed"||typeof x.closed!=="boolean"||!validCapacity(x.capacity))throw Error("Sprawdź ustawienia zapisów.");
 return {closed:x.closed,capacity:x.capacity as number|null};
}
export type CalendarMetadata=Pick<CalendarDraft,"title"|"description"|"location"|"coverId"|"contentLocale"|"translations">&{registration?:RegistrationSettings};
export function parseCalendarMetadata(input:unknown):CalendarMetadata{
 if(!input||typeof input!=="object"||Array.isArray(input))throw Error("Nieprawidłowe dane wydarzenia.");
 const x=input as Record<string,unknown>;
 if(Object.keys(x).some(k=>!["title","description","location","coverId","contentLocale","translations","registration"].includes(k)))throw Error("Można zmienić tylko informacje opisowe.");
 const {coverId}=x;
 if(coverId!==null&&!isCalendarCoverId(coverId))throw Error("Nieprawidłowe zdjęcie okładki.");
 return {...readCalendarCopy(x),coverId,...readCalendarLanguages(x),...(x.registration!==undefined?{registration:parseRegistrationSettings(x.registration)}:{})};
}
export function parseCalendarDraft(input:unknown,defaultTimeZone=legacyTimeZone):CalendarDraft{
 if(!input||typeof input!=="object"||Array.isArray(input))throw Error("Nieprawidłowe wydarzenie.");
 const x=input as Record<string,unknown>;
 if(Object.keys(x).some(k=>!Object.hasOwn(initialCalendarDraft,k)&&!["contentLocale","translations","timeZone","registrationClosed"].includes(k)))throw Error("Nieobsługiwane pola wydarzenia.");
 const title=field(x.title,"tytuł",120,true),description=field(x.description,"opis",2000),location=field(x.location,"miejsce",250);
 const localStart=field(x.localStart,"początek",16,true),localEnd=field(x.localEnd,"koniec",16,true);
 const timeZone=parseTimeZone(x.timeZone??defaultTimeZone);
 const start=zonedUtc(localStart,timeZone),end=zonedUtc(localEnd,timeZone);
 if(end<=start || Date.parse(end)-Date.parse(start)>7*86400000)throw Error("Koniec musi być po początku, maksymalnie 7 dni później.");
 const {recurrence,recurrenceCount,rsvpEnabled,capacity}=x;
 if(recurrence!=="none"&&recurrence!=="weekly"&&recurrence!=="monthly")throw Error("Nieobsługiwany sposób powtarzania.");
 if(typeof recurrenceCount!=="number"||!Number.isInteger(recurrenceCount)||(recurrence==="none"?recurrenceCount!==1:recurrenceCount<2||recurrenceCount>52))
  throw Error("Ustaw liczbę wystąpień: 2–52 lub jedno dla wydarzenia jednorazowego.");
 if(typeof rsvpEnabled!=="boolean"||(rsvpEnabled?!validCapacity(capacity):capacity!==null))throw Error("Ustaw limit 1–200 miejsc albo wybierz brak limitu.");
 if(x.registrationClosed!==undefined&&(typeof x.registrationClosed!=="boolean"||x.registrationClosed&&!rsvpEnabled))throw Error("Sprawdź ustawienia zapisów.");
 const rsvpFields=parseRsvpFields(x.rsvpFields);
 if(!rsvpEnabled&&rsvpFieldKeys.some(k=>rsvpFields[k]))throw Error("Włącz zapisy przed wyborem dodatkowych pól.");
 const coverId=x.coverId??null;
 if(coverId!==null&&!isCalendarCoverId(coverId))throw Error("Nieprawidłowe zdjęcie okładki.");
 return {...(x.registrationClosed!==undefined?{registrationClosed:x.registrationClosed as boolean}:{}),timeZone,title,description,location,localStart,localEnd,recurrence,recurrenceCount,rsvpEnabled,capacity:capacity as number|null,rsvpFields,coverId,...readCalendarLanguages(x)};
}
export function calendarOccurrences(draft:CalendarDraft){
 const zone=draft.timeZone??legacyTimeZone,start=zonedUtc(draft.localStart,zone),end=zonedUtc(draft.localEnd,zone),duration=Date.parse(end)-Date.parse(start);
 return Array.from({length:draft.recurrence==='none'?1:draft.recurrenceCount},(_,index)=>{
  const date=new Date(draft.localStart+':00Z');
  if(draft.recurrence==='weekly')date.setUTCDate(date.getUTCDate()+7*index);
  if(draft.recurrence==='monthly'){const day=date.getUTCDate();date.setUTCDate(1);date.setUTCMonth(date.getUTCMonth()+index);const last=new Date(Date.UTC(date.getUTCFullYear(),date.getUTCMonth()+1,0)).getUTCDate();date.setUTCDate(Math.min(day,last));}
  const startsAt=zonedUtc(date.toISOString().slice(0,16),zone),endsAt=new Date(Date.parse(startsAt)+duration).toISOString();
  if(zonedUtc(zonedLocal(endsAt,zone),zone)!==endsAt)throw Error('Jedno z wystąpień wpada w zmianę czasu. Wybierz inną godzinę.');
  return {startsAt,endsAt};
 });
}
export function cleanContact(value:unknown):string|null{
 if(typeof value!=="string")return null;
 const x=value.trim().toLowerCase();
 return x.length<=254&&/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(x)?x:null;
}
export function canRsvp(o:Pick<Occurrence,"startsAt"|"rsvpEnabled"|"registrationClosed">,now=Date.now()){return o.rsvpEnabled&&!o.registrationClosed&&Date.parse(o.startsAt)>now;}

function readCalendarCopy(x:Record<string,unknown>):CalendarCopy{
 return {title:field(x.title,"tytuł",120,true),description:field(x.description,"opis",2000),location:field(x.location,"miejsce",250)};
}
function readCalendarLanguages(x:Record<string,unknown>):CalendarLanguages{
 const result:CalendarLanguages={};
 if(x.contentLocale!==undefined){if(!isInstallationLocale(x.contentLocale))throw Error("Nieprawidłowy język wydarzenia.");result.contentLocale=x.contentLocale;}
 if(x.translations!==undefined){
  if(!result.contentLocale||!x.translations||typeof x.translations!=="object"||Array.isArray(x.translations))throw Error("Nieprawidłowe tłumaczenia wydarzenia.");
  result.translations={};
  for(const [locale,raw] of Object.entries(x.translations)){
   if(!isInstallationLocale(locale)||locale===result.contentLocale||!raw||typeof raw!=="object"||Array.isArray(raw)||Object.keys(raw).sort().join()!=="description,location,title")throw Error("Nieprawidłowe tłumaczenia wydarzenia.");
   result.translations[locale]=readCalendarCopy(raw as Record<string,unknown>);
  }
 }
 return result;
}
export function hasCalendarCopy(event:CalendarCopy&CalendarLanguages,locale:Locale,defaultLocale:Locale){return locale===(event.contentLocale??defaultLocale)||!!event.translations?.[locale];}
export function resolveCalendarCopy(event:CalendarCopy&CalendarLanguages,locale:Locale,defaultLocale:Locale){
 const source=event.contentLocale??defaultLocale;
 const actual=hasCalendarCopy(event,locale,defaultLocale)?locale:hasCalendarCopy(event,defaultLocale,defaultLocale)?defaultLocale:source;
 const copy=actual===source?{title:event.title,description:event.description,location:event.location}:event.translations![actual]!;
 return {copy,locale:actual,fallback:actual!==locale};
}
export function writeCalendarCopy<T extends CalendarCopy&CalendarLanguages>(event:T,locale:Locale,copy:CalendarCopy):T{
 return locale===event.contentLocale?{...event,...copy}:{...event,translations:{...event.translations,[locale]:{...copy}}};
}

export class CalendarCapacityError extends Error{constructor(){super("Limit nie może być niższy niż liczba aktywnych zapisów w którymkolwiek terminie.");}}

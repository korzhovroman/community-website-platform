import {CalendarPageError} from "../../calendar/pagination";
import {legacyTimeZone} from "../../time-zone";
import {configuredInstallation} from "../../locale-server";
import { homepageReadBody,HomepageSizeError } from "../../homepage-server";
import { sameOriginPrayerRequest } from "../../prayer-request";
import { verifyAdministrator } from "../../supabase-server";
import { CalendarCapacityError,calendarOccurrences,isCalendarId,parseCalendarDraft,parseCalendarMetadata,type CalendarDraft } from "../../calendar/model";
import { calendarCoverExists } from "../../calendar-cover/storage";
import { getCalendarEvent,listCalendarEventDates,listAttendees,listCalendar,listCalendarEditor,saveCalendar,updateCalendarMetadata } from "../../calendar/server";
export const dynamic="force-dynamic";
const reply=(body:unknown,status=200)=>Response.json(body,{status,headers:{"cache-control":"private, no-store"}});
const denied=()=>reply({error:"Brak uprawnień administratora."},403);
export async function GET(req:Request){
 const query=new URL(req.url).searchParams;
 try{
  const scope=query.get("scope");
  if(scope===null)return reply({...await listCalendar(query.get("cursor"),query.get("month"),query.get("day")),rsvpAvailable:process.env.CHURCH_RSVP_ENABLED==="1"});
  if(scope!=="editor"&&scope!=="attendees"&&scope!=="event_dates")return reply({error:"Nieobsługiwany zakres."},400);
  if(!await verifyAdministrator(req).catch(()=>null))return denied();
  if(scope==="editor")return reply(await listCalendarEditor(query.get("cursor")));
  if(scope==="event_dates"){const id=query.get("eventId");return isCalendarId(id)?reply({occurrences:await listCalendarEventDates(id)}):reply({error:"Nieprawidłowy identyfikator wystąpienia."},400);}
  const id=query.get("occurrenceId");
  const cursor=query.get("cursor");
  return isCalendarId(id)&&(cursor===null||isCalendarId(cursor))?reply(await listAttendees(id,cursor)):reply({error:"Nieprawidłowy identyfikator wystąpienia."},400);
 }catch(e){return e instanceof CalendarPageError?reply({error:e.message},400):reply({error:"Kalendarz jest chwilowo niedostępny."},503);}
}
export async function PUT(req:Request){
 if(!sameOriginPrayerRequest(req))return denied();
 const admin=await verifyAdministrator(req).catch(()=>null); if(!admin)return denied();
 if(!/^application\/json(?:\s*;|$)/i.test(req.headers.get("content-type")??""))return reply({error:"Nieprawidłowy format."},415);
 let id:string|null,revision:number,publish:boolean,draft:CalendarDraft,occurrences:ReturnType<typeof calendarOccurrences>;
 try{
  const input:unknown=JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(await homepageReadBody(req,64*1024)));
  if(!input||typeof input!=="object"||Array.isArray(input))throw Error("Nieprawidłowy formularz.");
  const x=input as Record<string,unknown>;
  if(x.action==="update_published"){
   if(Object.keys(x).length!==4||!isCalendarId(x.id)||typeof x.revision!=="number"||!Number.isSafeInteger(x.revision)||x.revision<1)throw Error("Nieprawidłowa wersja wydarzenia.");
   const metadata=parseCalendarMetadata(x.event);
   try{
    const conflict=await languageGuard(x.id,metadata);if(conflict)return conflict;
    if(metadata.coverId&&!await calendarCoverExists(metadata.coverId))return reply({error:"Nie znaleziono zdjęcia okładki. Wgraj je ponownie albo usuń."},400);
    const saved=await updateCalendarMetadata(x.id,x.revision,metadata,admin.id);
    return saved?reply({event:saved}):reply({error:"Nie znaleziono opublikowanego wydarzenia lub zapisano już inną wersję."},409);
   }catch(e){return e instanceof CalendarCapacityError?reply({error:e.message},409):reply({error:"Kalendarz jest chwilowo niedostępny."},503);}
  }
  if(Object.keys(x).length!==4||typeof x.revision!=="number"||!Number.isSafeInteger(x.revision)||x.revision<0||(x.revision===0?x.id!==null:!isCalendarId(x.id))||
   (x.action!=="publish"&&x.action!=="draft"))throw Error("Nieprawidłowa wersja lub operacja.");
  id=x.id as string|null;revision=x.revision;publish=x.action==="publish";
  let zone:string;
  try{const previous=id?await getCalendarEvent(id):null;zone=id?(previous?.draft.timeZone??legacyTimeZone):((await configuredInstallation()).timeZone??legacyTimeZone);}catch{return reply({error:"Kalendarz jest chwilowo niedostępny."},503);}
  draft=parseCalendarDraft(x.event,zone);
  if(id&&draft.timeZone!==zone)return reply({error:"Nie można zmienić strefy istniejącego wydarzenia."},400);
  occurrences=calendarOccurrences(draft);
 }catch(e){return e instanceof HomepageSizeError?reply({error:"Formularz przekracza 64 KiB."},413):reply({error:e instanceof SyntaxError?"Nieprawidłowy JSON.":e instanceof Error?e.message:"Nieprawidłowe wydarzenie."},400);}
 try{
  const conflict=await languageGuard(id,draft);if(conflict)return conflict;
  if(draft.coverId&&!await calendarCoverExists(draft.coverId))return reply({error:"Nie znaleziono zdjęcia okładki. Wgraj je ponownie albo usuń."},400);
  const saved=await saveCalendar(draft,occurrences,id,revision,publish,admin.id);
  return saved?reply({event:saved}):reply({error:"Wydarzenie już opublikowano lub zmieniono w innym oknie."},409);
 }catch{return reply({error:"Kalendarz jest chwilowo niedostępny."},503);}
}

async function languageGuard(id:string|null,event:{contentLocale?:CalendarDraft["contentLocale"];translations?:CalendarDraft["translations"]}){
 const previous=id?await getCalendarEvent(id):null;
 if(previous?.draft.contentLocale&&event.contentLocale&&previous.draft.contentLocale!==event.contentLocale)return reply({error:"Nie można zmienić języka źródłowego wydarzenia."},400);
 if(Object.keys(previous?.draft.translations??{}).length&&event.translations===undefined)return reply({error:"Wczytaj wydarzenie wraz z tłumaczeniami."},409);
 event.contentLocale??=previous?.draft.contentLocale??(await configuredInstallation()).defaultLocale;
 return null;
}

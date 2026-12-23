import {calendarCursor,readCalendarCursor,validCalendarMonth,validCalendarDay,CalendarPageError,publicPageSize,editorPageSize} from "./pagination";
import {legacyTimeZone} from "../time-zone";
import "server-only";
import type {ConsentEvidence,ConsentProof} from "../rsvp-consent/model";
import { supabaseRest } from "../supabase-server";
import { CalendarCapacityError,calendarOccurrences,parseRsvpFields,type CalendarDraft,type CalendarMetadata,type CalendarRow,type Occurrence,type RsvpDetails } from "./model";
const timeout=()=>AbortSignal.timeout(3500);
const occurrenceColumns="id,event_id,title,description,location,starts_at,ends_at,rsvp_enabled,capacity,rsvp_fields,cover_id,content_locale,translations,time_zone,registration_closed";
type Row={registration_closed?:boolean;time_zone?:string;id:string;event_id:string;title:string;description:string;location:string;starts_at:string;ends_at:string;rsvp_enabled:boolean;capacity:number|null;rsvp_fields?:unknown;cover_id?:string|null;content_locale?:CalendarDraft["contentLocale"];translations?:CalendarDraft["translations"]};
type EventRow={id:string;draft:Omit<CalendarDraft,"coverId">&{coverId?:string|null};revision:number;published_at:string|null};
const eventRow=(x:EventRow):CalendarRow=>({id:x.id,draft:{...x.draft,timeZone:x.draft.timeZone??legacyTimeZone,rsvpFields:parseRsvpFields(x.draft.rsvpFields),coverId:x.draft.coverId??null},revision:x.revision,publishedAt:x.published_at});
const occurrenceRow=(x:Row):Occurrence=>({registrationClosed:x.registration_closed??false,timeZone:x.time_zone??legacyTimeZone,id:x.id,eventId:x.event_id,title:x.title,description:x.description,location:x.location,startsAt:x.starts_at,endsAt:x.ends_at,rsvpEnabled:x.rsvp_enabled,capacity:x.capacity,rsvpFields:parseRsvpFields(x.rsvp_fields),coverId:x.cover_id??null,...(x.content_locale?{contentLocale:x.content_locale,translations:x.translations??{}}:{})});
async function rest(path:string,init:RequestInit={}){
 const response=await supabaseRest(path,{signal:timeout(),...init});
 if(!response.ok){const error=await response.json().catch(()=>({}));if(error.code==="P0002")throw new CalendarCapacityError();throw Error("Kalendarz jest chwilowo niedostępny.");}
 return response.json();
}
function rpc(path:string,body:unknown){return rest("rpc/"+path,{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify(body)});}
export async function listCalendar(cursor:string|null=null,month:string|null=null,day:string|null=null){
 if(month!==null&&!validCalendarMonth(month)||day!==null&&(!validCalendarDay(day)||!month||!day.startsWith(month+"-")))throw new CalendarPageError();
 const after=readCalendarCursor(cursor,"public",month,day),since=after?.since??new Date().toISOString();
 const [rows,days]=await Promise.all([
  rest("rpc/calendar_public_page?select="+occurrenceColumns,{method:"POST",cache:"no-store",headers:{"content-type":"application/json"},body:JSON.stringify({p_since:since,p_month:month?month+"-01":null,p_day:day,p_after_start:after?.start??null,p_after_id:after?.id??null})}) as Promise<Row[]>,
  month?rpc("calendar_public_days",{p_since:since,p_month:month+"-01"}) as Promise<{day:string;count:number}[]>:Promise.resolve(null)
 ]);
 const last=rows[publicPageSize-1];
 return {occurrences:rows.slice(0,publicPageSize).map(occurrenceRow),nextCursor:rows.length>publicPageSize?calendarCursor({scope:"public",month,day,since,id:last.id,start:last.starts_at}):null,days};
}
export async function listCalendarEditor(cursor:string|null=null){
 const after=readCalendarCursor(cursor,"editor",null),since=after?.since??new Date().toISOString();
 const query=new URLSearchParams({select:"id,draft,revision,published_at",order:"id.asc",limit:String(editorPageSize+1),...(after?{id:"gt."+after.id}:{})});
 const rows=await rest("church_calendar_events?"+query) as EventRow[],last=rows[editorPageSize-1];
 return {events:rows.slice(0,editorPageSize).map(eventRow),nextCursor:rows.length>editorPageSize?calendarCursor({scope:"editor",month:null,day:null,since,id:last.id,start:null}):null};
}
export async function listCalendarEventDates(eventId:string){
 const rows=await rest("church_calendar_occurrences?"+new URLSearchParams({select:occurrenceColumns,event_id:"eq."+eventId,order:"starts_at.asc,id.asc",limit:"53"})) as Row[];
 if(rows.length>52)throw Error("Unexpected occurrence count");
 return rows.map(occurrenceRow);
}
export async function saveCalendar(draft:CalendarDraft,occurrences:ReturnType<typeof calendarOccurrences>,id:string|null,revision:number,publish:boolean,actor:string){
 const event=await rpc("save_church_calendar_event",{p_id:id,p_revision:revision,p_event:draft,p_occurrences:occurrences,p_publish:publish,p_actor:actor}) as EventRow|null;
 return event===null?null:eventRow(event);
}
export async function updateCalendarMetadata(id:string,revision:number,metadata:CalendarMetadata,actor:string){
 const {registration,...descriptions}=metadata;
 const event=await rpc("update_church_calendar_published",{p_id:id,p_revision:revision,p_metadata:descriptions,p_registration:registration??null,p_actor:actor}) as EventRow|null;
 return event===null?null:eventRow(event);
}
export async function listAttendees(id:string,cursor:string|null=null){
 const rows=await rest("church_calendar_rsvps?select=id,contact,created_at,first_name,last_name,phone,consent_policy_version,consent_settings_revision,consent_confirmed_at,consent_locale,consent_text_locale,consent_policy_locale,consent_text&occurrence_id=eq."+encodeURIComponent(id)+"&cancelled_at=is.null&order=id.asc&limit=201"+(cursor?"&id=gt."+encodeURIComponent(cursor):"")) as {id:string;contact:string;created_at:string;first_name:string|null;last_name:string|null;phone:string|null;consent_policy_version:string|null;consent_settings_revision:number;consent_confirmed_at:string;consent_locale:ConsentEvidence["locale"];consent_text_locale:ConsentEvidence["locale"];consent_policy_locale:ConsentEvidence["locale"];consent_text:string}[];
 return {nextCursor:rows.length>200?rows[199].id:null,attendees:rows.slice(0,200).map(x=>({contact:x.contact,createdAt:x.created_at,...(x.first_name!==null&&x.first_name!==undefined?{firstName:x.first_name}:{}),...(x.last_name!==null&&x.last_name!==undefined?{lastName:x.last_name}:{}),...(x.phone!==null&&x.phone!==undefined?{phone:x.phone}:{}),...(x.consent_policy_version?{consent:{policyVersion:x.consent_policy_version,settingsRevision:x.consent_settings_revision,confirmedAt:x.consent_confirmed_at,locale:x.consent_locale,textLocale:x.consent_text_locale,policyLocale:x.consent_policy_locale,text:x.consent_text} satisfies ConsentEvidence}:{})}))};
}
export async function registerOccurrence(id:string,contact:string,hash:string,details:RsvpDetails,consent:ConsentProof|null=null){
 const status=await rpc("register_church_calendar_rsvp_v3",{p_occurrence:id,p_contact:contact,p_token_hash:hash,p_details:details,p_consent:consent});
 if(!["registered","already_registered","full","closed","invalid_fields","consent_required","consent_changed","consent_unavailable"].includes(status))throw Error("Unknown RSVP status");
 return status as "registered"|"already_registered"|"full"|"closed"|"invalid_fields"|"consent_required"|"consent_changed"|"consent_unavailable";
}
export async function cancelOccurrence(hash:string){
 const status=await rpc("cancel_church_calendar_rsvp",{p_token_hash:hash});
 if(status!=="cancelled"&&status!=="not_found")throw Error("Unknown RSVP cancellation status");
 return status as "cancelled"|"not_found";
}

export async function getCalendarEvent(id:string):Promise<CalendarRow|null>{
 const rows=await rest("church_calendar_events?select=id,draft,revision,published_at&id=eq."+encodeURIComponent(id)+"&limit=1") as EventRow[];
 return rows[0]?eventRow(rows[0]):null;
}

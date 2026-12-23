import "server-only";
import {supabaseRest,supabaseStorage} from "../supabase-server";
import {isCalendarCoverId} from "./model";
const key=(id:string)=>`event-media/calendar-covers/${id}.webp`;

export function fetchCalendarCover(id:string,signal:AbortSignal=AbortSignal.timeout(5500)){
 if(!isCalendarCoverId(id))throw new Error("Nieprawidłowy identyfikator okładki.");
 return supabaseStorage(key(id),{signal,redirect:"error"});
}

export async function putCalendarCover(id:string,bytes:Uint8Array,signal:AbortSignal){
 if(!isCalendarCoverId(id))throw new Error("Nieprawidłowy identyfikator okładki.");
 const response=await supabaseStorage(key(id),{method:"POST",signal,redirect:"error",headers:{"content-type":"image/webp","x-upsert":"false"},body:new Uint8Array(bytes)});
 await response.body?.cancel().catch(()=>{});
 if(!response.ok)throw new Error("Nie udało się przesłać okładki.");
}

export async function calendarCoverExists(id:string,signal:AbortSignal=AbortSignal.timeout(5500)):Promise<boolean>{
 if(!isCalendarCoverId(id))return false;
 const response=await supabaseStorage(key(id),{method:"HEAD",signal,redirect:"error"});
 if(response.ok)return true;
 if([400,404].includes(response.status))return false;
 throw new Error("Nie można zweryfikować zapisu okładki.");
}

export async function isPublishedCalendarCover(id:string,signal:AbortSignal=AbortSignal.timeout(5500)){
 if(!isCalendarCoverId(id))return false;
 const query=new URLSearchParams({select:"cover_id",cover_id:`eq.${id}`,limit:"1"});
 const response=await supabaseRest(`church_calendar_occurrences?${query}`,{signal,redirect:"error"});
 if(!response.ok)throw new Error("Nie można sprawdzić publikacji okładki.");
 const entries=await response.json() as {cover_id:string|null}[];
 return entries.some(row=>row.cover_id===id);
}

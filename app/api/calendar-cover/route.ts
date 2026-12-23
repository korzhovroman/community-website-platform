import {sameOriginPrayerRequest} from "../../prayer-request";
import {verifyAdministrator} from "../../supabase-server";
import {withImageUpload,normalizedImageFile} from "../../site-image-upload";
import {calendarCoverUrl} from "../../calendar-cover/model";
import {putCalendarCover} from "../../calendar-cover/storage";
export const runtime="nodejs";
export const dynamic="force-dynamic";
const reply=(body:unknown,status=200)=>Response.json(body,{status,headers:{"cache-control":"private, no-store"}});
export async function POST(request:Request){
 if(!sameOriginPrayerRequest(request)||!await verifyAdministrator(request).catch(()=>null))return reply({error:"Brak uprawnień."},403);
 return withImageUpload(request,async(form,signal)=>{
  const file=form.get("file");if(!(file instanceof File)||form.getAll("file").length!==1||form.getAll("rightsConfirmed").length!==1||form.get("rightsConfirmed")!=="true")return reply({error:"Wybierz zdjęcie i potwierdź prawo do użycia."},400);
  const bytes=await normalizedImageFile(file);signal.throwIfAborted();const coverId=crypto.randomUUID();await putCalendarCover(coverId,new Uint8Array(bytes),signal);
  return reply({coverId,url:calendarCoverUrl(coverId)},201);
 });
}

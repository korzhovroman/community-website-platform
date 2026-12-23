import {verifyAdministrator} from "../../../supabase-server";
import {optimizedSiteImage,privateImageHeaders} from "../../../site-image-server";
import {isCalendarCoverId} from "../../../calendar-cover/model";
import {isPublishedCalendarCover} from "../../../calendar-cover/storage";
export const runtime="nodejs";
export const dynamic="force-dynamic";
const empty=(status:number)=>new Response(null,{status,headers:privateImageHeaders});
export async function GET(request:Request,{params}:{params:Promise<{coverId:string}>}){
 const {coverId}=await params;if(!isCalendarCoverId(coverId))return empty(404);
 try{
  const admin=await verifyAdministrator(request).catch(()=>null);
  if(!admin&&!await isPublishedCalendarCover(coverId,AbortSignal.any([request.signal,AbortSignal.timeout(5000)])))return empty(404);
  return optimizedSiteImage(request,`event-media/calendar-covers/${coverId}.webp`,Boolean(admin));
 }catch{return empty(503);}
}

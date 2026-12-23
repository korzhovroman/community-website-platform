import { verifyAdministrator, supabaseStorage } from "../../supabase-server";
import { sameOriginPrayerRequest } from "../../prayer-request";
import { withImageUpload, normalizedImageFile } from "../../site-image-upload";
import { pageCoverKey } from "../../page-cover/server";
import { pageCoverUrl } from "../../page-cover/model";
export const runtime="nodejs";
export const dynamic="force-dynamic";
const reply=(body:unknown,status=200)=>Response.json(body,{status,headers:{"cache-control":"private, no-store"}});
export async function POST(request:Request){
 if(!sameOriginPrayerRequest(request)||!await verifyAdministrator(request).catch(()=>null))return reply({error:"Brak uprawnień."},403);
 return withImageUpload(request,async(form,signal)=>{
  const file=form.get("file");
  if(!(file instanceof File)||form.getAll("file").length!==1||form.getAll("rightsConfirmed").length!==1||form.get("rightsConfirmed")!=="true")return reply({error:"Wybierz zdjęcie i potwierdź prawo do użycia."},400);
  const image=await normalizedImageFile(file);signal.throwIfAborted();const imageId=crypto.randomUUID();
  const result=await supabaseStorage(pageCoverKey(imageId),{method:"POST",headers:{"content-type":"image/webp","x-upsert":"false"},body:new Uint8Array(image),signal});
  await result.body?.cancel().catch(()=>{});
  return result.ok?reply({imageId,url:pageCoverUrl(imageId)},201):reply({error:"Nie można zapisać obrazu."},503);
 });
}

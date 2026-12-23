import { verifyAdministrator } from "../../../supabase-server";
import { optimizedSiteImage, privateImageHeaders } from "../../../site-image-server";
import { isPageCoverId } from "../../../page-cover/model";
import { pageCoverKey, publishedPageCover } from "../../../page-cover/server";
export const runtime="nodejs";
export const dynamic="force-dynamic";
const empty=(status:number)=>new Response(null,{status,headers:privateImageHeaders});
export async function GET(request:Request,{params}:{params:Promise<{imageId:string}>}){
 const {imageId}=await params;if(!isPageCoverId(imageId))return empty(404);
 try{
  const admin=await verifyAdministrator(request).catch(()=>null);
  if(!admin&&!await publishedPageCover(imageId,AbortSignal.any([request.signal,AbortSignal.timeout(5000)])))return empty(404);
  return optimizedSiteImage(request,pageCoverKey(imageId),Boolean(admin));
 }catch{return empty(503);}
}

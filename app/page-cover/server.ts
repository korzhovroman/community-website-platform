import "server-only";
import {isPageCoverId} from "./model";
import {supabaseStorage,supabaseRest} from "../supabase-server";
export function pageCoverKey(id:string){if(!isPageCoverId(id))throw Error('Invalid image ID');return 'site-media/page-covers/'+id+'.webp';}
export async function pageCoverExists(id:string){const r=await supabaseStorage(pageCoverKey(id),{method:'HEAD',signal:AbortSignal.timeout(5000),redirect:'error'});if([400,404].includes(r.status))return false;if(!r.ok)throw Error('Storage unavailable');return true;}
export async function publishedPageCover(id:string,signal:AbortSignal){const r=await supabaseRest('rpc/is_published_page_cover',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({p_id:id}),signal,redirect:'error'});if(!r.ok)throw Error('Publication unavailable');return await r.json()===true;}

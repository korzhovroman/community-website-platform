import "server-only";
import {installationState} from "../installation-server";
import {cache} from "react";
import {supabaseRest,supabaseStorage} from "../supabase-server";
import {defaultProfile,parseProfile,isProfileLogoId,type CommunityProfile,type ProfileEntry} from "./model";
const timeout=()=>AbortSignal.timeout(5000);
export async function getProfileEntry():Promise<ProfileEntry>{
 const response=await supabaseRest('church_site_profile?select=draft,published,revision&id=eq.site&limit=1',{signal:timeout()});
 if(!response.ok)throw Error('Nie można odczytać profilu.');
 const [row]=await response.json();return row?{draft:parseProfile(row.draft),published:row.published?parseProfile(row.published):null,revision:row.revision}:{draft:{...defaultProfile,name:(await installationState()).settings?.siteName ?? defaultProfile.name},published:null,revision:0};
}
export const getPublicProfile=cache(async():Promise<CommunityProfile | null>=>{
 if(!(process.env.SUPABASE_URL||process.env.NEXT_PUBLIC_SUPABASE_URL)||!process.env.SUPABASE_SERVICE_ROLE_KEY)return null;
 try{
 const response=await supabaseRest('church_site_profile?select=published&id=eq.site&limit=1',{signal:timeout()});if(!response.ok)return null;
 const [row]=await response.json();return row?.published?parseProfile(row.published):null;
 }catch{return null;}
});
export async function saveProfile(profile:CommunityProfile,revision:number,publish:boolean,actor:string):Promise<ProfileEntry|null>{
 const response=await supabaseRest('rpc/save_church_site_profile',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({p_profile:profile,p_revision:revision,p_publish:publish,p_actor:actor}),signal:timeout()});
 if(!response.ok)throw Error('Nie można zapisać profilu.');
 const row=await response.json();return row?{draft:parseProfile(row.draft),published:row.published?parseProfile(row.published):null,revision:row.revision}:null;
}
export function logoStoragePath(id:string){if(!isProfileLogoId(id))throw Error('Nieprawidłowe logo.');return 'site-media/profile-logos/'+id+'.webp';}
export async function profileLogoExists(id:string){const r=await supabaseStorage(logoStoragePath(id),{method:'HEAD',signal:timeout()});if([400,404].includes(r.status))return false;if(!r.ok)throw Error('Storage unavailable');return true;}

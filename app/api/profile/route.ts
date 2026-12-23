import {verifyAdministrator} from "../../supabase-server";
import {sameOriginPrayerRequest} from "../../prayer-request";
import {homepageReadBody,HomepageSizeError} from "../../homepage-server";
import {parseProfile} from "../../profile/model";
import {getProfileEntry,saveProfile,profileLogoExists} from "../../profile/server";
export const dynamic='force-dynamic';
const reply=(body:unknown,status=200)=>Response.json(body,{status,headers:{'cache-control':'private, no-store'}});
export async function GET(req:Request){
 if(!await verifyAdministrator(req).catch(()=>null))return reply({error:'Dostęp tylko dla administratora.'},403);
 try{return reply({profile:await getProfileEntry()});}catch{return reply({error:'Nie można odczytać profilu. Sprawdź migrację i bazę.'},503);}
}
export async function PUT(req:Request){
 if(!sameOriginPrayerRequest(req))return reply({error:'Niedozwolone źródło formularza.'},403);
 const admin=await verifyAdministrator(req).catch(()=>null);if(!admin)return reply({error:'Dostęp tylko dla administratora.'},403);
 if(!/^application\/json(?:\s*;|$)/i.test(req.headers.get('content-type')??''))return reply({error:'Nieprawidłowy format.'},415);
 let profile,revision,publish;
 try{const x=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(await homepageReadBody(req,16384)));
 if(!x||typeof x!=='object'||Array.isArray(x)||Object.keys(x).sort().join(',')!=='action,profile,revision'||!Number.isSafeInteger(x.revision)||x.revision<0||!['draft','publish'].includes(x.action))throw Error('Nieprawidłowa operacja lub wersja.');
 profile=parseProfile(x.profile);revision=x.revision;publish=x.action==='publish';
 }catch(e){return reply({error:e instanceof Error?e.message:'Nieprawidłowy profil.'},e instanceof HomepageSizeError?413:400);}
 try{
 if(!Object.hasOwn(profile,'mapPoint')){const previous=await getProfileEntry();if(previous.draft.mapPoint!==undefined)profile.mapPoint=previous.draft.mapPoint;}
 if(profile.logoId&&!await profileLogoExists(profile.logoId))return reply({error:'Nie znaleziono logo w tym egzemplarzu witryny.'},400);
 const saved=await saveProfile(profile,revision,publish,admin.id);
 return saved?reply({profile:saved}):reply({error:'Profil zmieniono w innym oknie. Wczytaj aktualną wersję.'},409);
 }catch{return reply({error:'Nie można potwierdzić zapisu profilu.'},503);}
}

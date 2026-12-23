import {configuredInstallation} from "../../locale-server";
import {verifyAdministrator} from "../../supabase-server";
import {sameOriginPrayerRequest} from "../../prayer-request";
import {homepageReadBody,HomepageSizeError} from "../../homepage-server";
import {designHistory,designVersion,getDesignEntry,storedDesign,saveDesign} from "../../design/server";
import {parseDesign,validateDesign} from "../../design/model";
import {listPublishedPages} from "../../site-pages/server";
export const dynamic="force-dynamic";
const reply=(body:unknown,status=200)=>Response.json(body,{status,headers:{'cache-control':'private, no-store','x-robots-tag':'noindex'}});
export async function GET(request:Request){if(!await verifyAdministrator(request).catch(()=>null))return reply({error:'Brak uprawnień administratora.'},403);try{const query=new URL(request.url).searchParams;const scope=query.get('scope');
 if(scope==='history'){const before=query.has('before')?Number(query.get('before')):null;if(before!==null&&(!Number.isSafeInteger(before)||before<1))return reply({error:'Nieprawidłowa wersja historii.'},400);return reply(await designHistory(before));}
 if(scope==='version'){const version=Number(query.get('version'));if(!Number.isSafeInteger(version)||version<1)return reply({error:'Nieprawidłowa wersja historii.'},400);const row=await designVersion(version);return row?reply({version:row}):reply({error:'Nie znaleziono wersji projektu.'},404);}
 if(scope!==null)return reply({error:'Nieprawidłowa wersja historii.'},400);
 const [design,pages]=await Promise.all([getDesignEntry(),listPublishedPages()]);return reply({design,pages});}catch{return reply({error:'Nie można wczytać projektu. Spróbuj ponownie.'},503);}}
export async function PUT(request:Request){
 if(!sameOriginPrayerRequest(request))return reply({error:'Niedozwolone źródło formularza.'},403);
 const user=await verifyAdministrator(request).catch(()=>null);if(!user)return reply({error:'Brak uprawnień administratora.'},403);
 if(!/^application\/json(?:\s*;|$)/i.test(request.headers.get('content-type')??''))return reply({error:'Wymagany JSON.'},415);
 let design,revision,publish;
 try{const x=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(await homepageReadBody(request,327680)));if(!x||typeof x!=='object'||Array.isArray(x)||Object.keys(x).sort().join()!=='action,design,revision'||!Number.isSafeInteger(x.revision)||x.revision<0||!['draft','publish'].includes(x.action))throw Error('Nieprawidłowy formularz.');design=parseDesign(x.design);revision=x.revision;publish=x.action==='publish';if(publish)validateDesign(design);}catch(e){return reply({error:e instanceof Error?e.message:'Nieprawidłowy projekt.'},e instanceof HomepageSizeError?413:400);}
 try{const previous=await storedDesign();if(previous?.draft.contentLocale&&design.contentLocale&&previous.draft.contentLocale!==design.contentLocale)return reply({error:'Nie można zmienić języka źródłowego dokumentu.'},400);if(Object.keys(previous?.draft.translations??{}).length&&design.translations===undefined)return reply({error:'Wczytaj dokument wraz z tłumaczeniami.'},409);if(!design.contentLocale)design.contentLocale=previous?.draft.contentLocale??(await configuredInstallation()).defaultLocale;
 const saved=await saveDesign(design,revision,publish,user.id);return saved?reply({design:saved}):reply({error:'Projekt zmieniono w innym oknie. Twoje poprawki pozostały w formularzu; wczytaj aktualną wersję.'},409);}catch{return reply({error:'Nie można potwierdzić zapisu projektu.'},503);}
}

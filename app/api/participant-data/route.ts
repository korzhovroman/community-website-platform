import {verifyAdministrator} from '../../supabase-server';
import {sameOriginPrayerRequest} from '../../prayer-request';
import {homepageReadBody,HomepageSizeError} from '../../homepage-server';
import {parseDataQuery,parseDeletion,parseRetention} from '../../participant-data/model';
import {readParticipantData,saveRetention,deleteParticipants,exportParticipantPage} from '../../participant-data/server';
export const dynamic='force-dynamic';
const headers={'cache-control':'private, no-store','x-content-type-options':'nosniff'};
const reply=(body:unknown,status=200)=>Response.json(body,{status,headers});
async function body(req:Request){
 if(!/^application\/json(?:\s*;|$)/i.test(req.headers.get('content-type')??''))throw Error('Nieprawidłowy format.');
 return JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(await homepageReadBody(req,8192)));
}
export async function GET(req:Request){
 if(!await verifyAdministrator(req).catch(()=>null))return reply({error:'Dostęp tylko dla administratora.'},403);
 let query;
 try{query=parseDataQuery(new URL(req.url).searchParams);}catch{return reply({error:'Nieprawidłowy format.'},400);}
 try{
  const page=await readParticipantData(query);
  if(new URL(req.url).searchParams.get('export')==='1')return Response.json(await exportParticipantPage(page),{headers:{...headers,'content-disposition':'attachment; filename="participants-page.json"'}});
  return reply(page);
 }catch{return reply({error:'Dane uczestników są chwilowo niedostępne.'},503);}
}
export async function PUT(req:Request){
 if(!sameOriginPrayerRequest(req))return reply({error:'Niedozwolone źródło formularza.'},403);
 const admin=await verifyAdministrator(req).catch(()=>null);if(!admin)return reply({error:'Dostęp tylko dla administratora.'},403);
 let settings,revision;
 try{const x=await body(req);if(!x||Object.keys(x).sort().join()!=='revision,settings'||!Number.isSafeInteger(x.revision)||x.revision<0)throw Error();settings=parseRetention(x.settings);revision=x.revision;}
 catch(e){return reply({error:'Nieprawidłowy okres przechowywania.'},e instanceof HomepageSizeError?413:400);}
 try{const retention=await saveRetention(settings,revision,admin.id);return retention?reply({retention}):reply({error:'Dane zmieniono. Wczytaj aktualną wersję.'},409);}
 catch{return reply({error:'Dane uczestników są chwilowo niedostępne.'},503);}
}
export async function DELETE(req:Request){
 if(!sameOriginPrayerRequest(req))return reply({error:'Niedozwolone źródło formularza.'},403);
 if(!await verifyAdministrator(req).catch(()=>null))return reply({error:'Dostęp tylko dla administratora.'},403);
 let input;
 try{input=parseDeletion(await body(req));}catch(e){return reply({error:'Nieprawidłowe usuwanie danych.'},e instanceof HomepageSizeError?413:400);}
 try{const result=await deleteParticipants(input);return result.status==='deleted'?reply(result):reply({error:'Dane zmieniono. Wczytaj aktualną wersję.'},409);}
 catch{return reply({error:'Dane uczestników są chwilowo niedostępne.'},503);}
}

import {verifyAdministrator,supabaseAuth} from "../../supabase-server";
import {sameOriginPrayerRequest} from "../../prayer-request";
import {homepageReadBody} from "../../homepage-server";
import {getSmtp,publicSmtp,saveSmtp,changeSmtp,sendSmtpCode} from "../../smtp/server";
import {parseSmtp} from "../../smtp/model";
export const runtime="nodejs";
export const dynamic="force-dynamic";
const reply=(body:unknown,status=200)=>Response.json(body,{status,headers:{"cache-control":"private, no-store"}});
export async function GET(req:Request){
 if(!await verifyAdministrator(req).catch(()=>null))return reply({error:"Brak uprawnień."},403);
 try{return reply({settings:publicSmtp(await getSmtp())});}catch{return reply({error:"Nie można odczytać ustawień SMTP."},503);}
}
export async function POST(req:Request){
 if(!sameOriginPrayerRequest(req))return reply({error:"Niedozwolone źródło formularza."},403);
 const admin=await verifyAdministrator(req).catch(()=>null);if(!admin)return reply({error:"Brak uprawnień."},403);
 if(!/^application\/json(?:\s*;|$)/i.test(req.headers.get("content-type")??""))return reply({error:"Nieprawidłowy format."},415);
 let x:Record<string,unknown>;
 try{x=JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(await homepageReadBody(req,4096)));if(!x||typeof x!=="object"||Array.isArray(x)||typeof x.revision!=="number"||!Number.isSafeInteger(x.revision)||x.revision<0||typeof x.action!=="string"||!['save','test','verify','enable','disable'].includes(x.action))throw Error();
 const allowed=x.action==='save'?['action','revision','smtp']:x.action==='verify'?['action','revision','testId','code']:['action','revision'];if(Object.keys(x).some(k=>!allowed.includes(k)))throw Error();
 }catch{return reply({error:"Nieprawidłowy formularz."},400);}
 const revision=x.revision as number;
 try{
 let saved;
 if(x.action==='save'){let smtp;try{smtp=parseSmtp(x.smtp,process.env.LOCAL_ONLY==="1");}catch{return reply({error:'Sprawdź host, port, zabezpieczenie, dane logowania i adres nadawcy.'},400);}saved=await saveSmtp(smtp,revision,admin.id);}
 else if(x.action==='test'){
  const test=await changeSmtp('test',revision,admin.id);if(!test)return reply({error:"Zapisz SMTP lub odczekaj minutę przed kolejnym testem."},409);
  await sendSmtpCode(test,admin.email!);
  saved=await changeSmtp('sent',revision,admin.id,{testId:test.test_id});
 }else if(x.action==='verify'){
  if(typeof x.code!=='string'||!/^\d{6,10}$/.test(x.code)||typeof x.testId!=='string')return reply({error:"Wpisz kod z wiadomości."},400);
  const attempt=await changeSmtp('attempt',revision,admin.id,{testId:x.testId});if(!attempt)return reply({error:"Test wygasł lub przekroczono limit prób."},409);
  const proof=await supabaseAuth('verify',{method:'POST',body:JSON.stringify({email:admin.email,token:x.code,type:'email'})});if(!proof.ok)return reply({error:"Nieprawidłowy lub wygasły kod."},400);
  const session=await proof.json();
  try{if(session.user?.id!==admin.id)return reply({error:"Nieprawidłowy odbiorca kodu."},400);saved=await changeSmtp('verified',revision,admin.id,{testId:x.testId});}
  finally{if(session.access_token)await supabaseAuth('logout?scope=local',{method:'POST',headers:{authorization:'Bearer '+session.access_token}}).catch(()=>null);}
 }else saved=await changeSmtp(x.action as string,revision,admin.id);
 if (saved && x.action === "enable") {
 const result = reply({settings:publicSmtp(saved),reauthenticate:true});
 result.headers.append("set-cookie", "news_author_session=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0");
 return result;
 }
 return saved?reply({settings:publicSmtp(saved)}):reply({error:"Ustawienia zmieniono lub SMTP nie ma potwierdzonego testu. Odśwież i sprawdź kod."},409);
 }catch{return reply({error:"Operacja SMTP nie powiodła się. Sprawdź ustawienia i dostępność serwera poczty."},503);}
}

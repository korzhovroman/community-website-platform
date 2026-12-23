import {consumeRsvpAttempt} from "../../rsvp-rate-limit/server";
import {parseConsentProof,type ConsentProof} from "../../rsvp-consent/model";
import { createHash,randomBytes } from "node:crypto";
import { homepageReadBody,HomepageSizeError } from "../../homepage-server";
import { sameOriginPrayerRequest } from "../../prayer-request";
import { cleanContact,isCalendarId,normalizeRsvpDetails,type RsvpDetails } from "../../calendar/model";
import { cancelOccurrence,registerOccurrence } from "../../calendar/server";
export const runtime="nodejs";
const reply=(body:unknown,status=200,extra:Record<string,string>={})=>Response.json(body,{status,headers:{"cache-control":"private, no-store",...extra}});
async function attempt(req:Request,body:unknown){
 try{const value=await consumeRsvpAttempt(req,body);return value.allowed?null:reply({status:"rate_limited",retryAfter:value.retryAfter},429,{"retry-after":String(value.retryAfter)});}
 catch{return reply({error:"Zapisy są chwilowo niedostępne."},503);}
}
const hash=(token:string)=>createHash("sha256").update(token).digest("hex");
export async function POST(req:Request){

 if(!sameOriginPrayerRequest(req))return reply({error:"Niedozwolone źródło formularza."},403);
 if(!/^application\/json(?:\s*;|$)/i.test(req.headers.get("content-type")??""))return reply({error:"Nieprawidłowy format."},415);
 let body:unknown;
 try{body=JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(await homepageReadBody(req,2048)));}
 catch(e){const limited=await attempt(req,null);return limited??reply({error:"Nieprawidłowy formularz."},e instanceof HomepageSizeError?413:400);}
 const limited=await attempt(req,body);if(limited)return limited;
 if(!body||typeof body!=="object"||Array.isArray(body))return reply({error:"Nieprawidłowy formularz."},400);
 const x=body as Record<string,unknown>;
 try{
  if(x.action==="register"&&Object.keys(x).every(k=>["action","occurrenceId","contact","details","consent"].includes(k))&&isCalendarId(x.occurrenceId)){
   if(process.env.CHURCH_RSVP_ENABLED!=="1")return reply({status:"disabled"},503);
   const contact=cleanContact(x.contact);
   if(!contact)return reply({error:"Podaj prawidłowy adres e-mail."},400);
   let details:RsvpDetails;
   let consent:ConsentProof|null;
   try{consent=parseConsentProof(x.consent);}catch{return reply({status:"consent_required"},400);}
   try{details=normalizeRsvpDetails(x.details);}catch(e){return reply({status:"invalid_fields",error:e instanceof Error?e.message:"Sprawdź dane zapisu."},400);}
   const token=randomBytes(32).toString("base64url");
   const status=await registerOccurrence(x.occurrenceId,contact,hash(token),details,consent);
   if(status==="registered")return reply({status,cancelToken:token},201);
   if(status==="invalid_fields")return reply({status,error:"Uzupełnij wymagane pola tego wydarzenia. Odśwież formularz, jeśli został zmieniony."},400);
   if(status==="already_registered")return reply({status:"unavailable"},409);
   return reply({status},409);
  }
  if(x.action==="cancel"&&Object.keys(x).length===2&&typeof x.token==="string"&&/^[A-Za-z0-9_-]{43}$/.test(x.token))
   return reply({status:await cancelOccurrence(hash(x.token))});
 }catch{return reply({error:"Zapisy są chwilowo niedostępne."},503);}
 return reply({error:"Nieprawidłowy formularz."},400);
}

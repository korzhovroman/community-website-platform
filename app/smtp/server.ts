import "server-only";
import {createCipheriv,createDecipheriv,randomBytes} from "node:crypto";
import {smtpTransport} from "./transport";
import {supabaseRest,supabaseAuthAdmin} from "../supabase-server";
import {parseSmtp,validateSmtpRecipient,type Smtp} from "./model";
export type SmtpRow={revision:number;config:(Omit<Smtp,"password"|"security">&{security?:Smtp["security"]})|null;secret:string|null;enabled:boolean;verified_revision:number|null;test_id:string|null};
function key(){const s=process.env.SMTP_SETTINGS_KEY??"";if(!/^[a-f0-9]{64}$/i.test(s))throw Error("Brak klucza SMTP_SETTINGS_KEY.");return Buffer.from(s,"hex");}
function seal(password:string){
 const iv=randomBytes(12),cipher=createCipheriv("aes-256-gcm",key(),iv);
 const bytes=Buffer.concat([cipher.update(password,"utf8"),cipher.final()]);
 return Buffer.concat([iv,cipher.getAuthTag(),bytes]).toString("base64");
}
function unseal(secret:string){const b=Buffer.from(secret,"base64"),cipher=createDecipheriv("aes-256-gcm",key(),b.subarray(0,12));cipher.setAuthTag(b.subarray(12,28));return Buffer.concat([cipher.update(b.subarray(28)),cipher.final()]).toString("utf8");}
export async function getSmtp():Promise<SmtpRow>{
 const r=await supabaseRest("editorial_smtp?select=*&id=eq.true",{signal:AbortSignal.timeout(4000)});if(!r.ok)throw Error("Brak migracji SMTP lub połączenia z bazą.");
 const rows=await r.json();if(!rows[0])throw Error("Brak ustawień SMTP.");return rows[0];
}
export function publicSmtp(s:SmtpRow){return {revision:s.revision,config:s.config?{...s.config,security:s.config.security??"local"}:null,localOnly:process.env.LOCAL_ONLY==="1",hasPassword:!!s.secret,enabled:s.enabled,verified:s.verified_revision===s.revision,testId:s.test_id};}
export type PublicSmtp = ReturnType<typeof publicSmtp>;
export async function changeSmtp(action:string,revision:number,actor:string,data:object={}):Promise<SmtpRow|null>{
 const r=await supabaseRest("rpc/editorial_smtp_change",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({p_action:action,p_revision:revision,p_actor:actor,p_data:data}),signal:AbortSignal.timeout(5000)});if(!r.ok)throw Error("Nie udało się zapisać ustawień SMTP.");return r.json();
}
export async function saveSmtp(value:unknown,revision:number,actor:string){const {password,...config}=parseSmtp(value,process.env.LOCAL_ONLY==="1");return changeSmtp("save",revision,actor,{config,secret:seal(password)});}
export async function sendSmtpCode(s:SmtpRow,email:string){
 if(!s.config||!s.secret)throw Error("Brak konfiguracji SMTP.");
 const smtp=parseSmtp({...s.config,password:unseal(s.secret)},process.env.LOCAL_ONLY==="1");
 validateSmtpRecipient(smtp,email,process.env.LOCAL_ONLY==="1");
 const generated=await supabaseAuthAdmin("generate_link",{method:"POST",body:JSON.stringify({type:"magiclink",email}),signal:AbortSignal.timeout(5000)});if(!generated.ok)throw Error("Nie udało się utworzyć kodu.");
 const result=await generated.json();if(!/^\d{6,10}$/.test(result.email_otp??""))throw Error("Brak kodu Supabase.");
 const transport=smtpTransport(smtp);
 try{const sent=await transport.sendMail({from:smtp.from,to:email,subject:"Kod logowania",text:"Kod: "+result.email_otp+"\nWażny przez 5 minut."});if(!sent.accepted.includes(email))throw Error("Odbiorca odrzucony.");}finally{transport.close();}
}

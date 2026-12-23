export type SmtpSecurity='local'|'starttls'|'tls';
export type Smtp = {host:string;port:number;security:SmtpSecurity;user:string;password:string;from:string};
const mailbox=(value:unknown):value is string=>typeof value==='string'&&value.length<=254&&/^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z0-9](?:[a-z0-9-]*[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]*[a-z0-9])?)+$/i.test(value);
const fictional=(value:string)=>/@example\.invalid$/i.test(value);
export function parseSmtp(value:unknown,localOnly=false):Smtp {
 if(!value||typeof value!=="object"||Array.isArray(value))throw Error("Nieprawidłowe ustawienia SMTP.");
 const x=value as Record<string,unknown>,keys=Object.keys(x).sort().join(',');
 const security=x.security??(keys==='from,host,password,port,user'?'local':null);
 if(!['from,host,password,port,security,user','from,host,password,port,user'].includes(keys)||!['local','starttls','tls'].includes(String(security))||typeof x.host!=='string'||x.host.length>253||! /^(?:localhost|[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+)$/i.test(x.host)||typeof x.port!=="number"||!Number.isInteger(x.port)||x.port<1||x.port>65535||typeof x.user!=="string"||x.user.length>254||typeof x.password!=="string"||x.password.length>512||/[\r\n\x00]/.test(x.user+x.password)||!mailbox(x.from))throw Error("Nieprawidłowe ustawienia SMTP.");
 if(security==='local'&&(x.host!=='127.0.0.1'||x.port<1024||!fictional(x.from)))throw Error("Nieprawidłowy lokalny odbiornik SMTP.");
 if(security!=='local'&&Boolean(x.user)!==Boolean(x.password))throw Error("Podaj użytkownika i hasło SMTP albo pozostaw oba puste.");
 if(localOnly&&(!['127.0.0.1','localhost'].includes(x.host)||!fictional(x.from)))throw Error("Tryb lokalny wymaga lokalnego odbiornika i fikcyjnego adresu.");
 return {host:x.host,port:x.port,security:security as SmtpSecurity,user:x.user,password:x.password,from:x.from};
}
export function validateSmtpRecipient(smtp:Smtp,email:string,localOnly:boolean){
 if(!mailbox(email)||(localOnly||smtp.security==='local')&&!fictional(email))throw Error("Nieprawidłowy odbiorca SMTP.");
}

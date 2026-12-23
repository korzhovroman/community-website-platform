import test from 'node:test';
import assert from 'node:assert/strict';
import {loadServer} from './load-server.mjs';
const model=()=>loadServer(new URL('../app/smtp/model.ts',import.meta.url));
const config={host:'smtp.example.invalid',port:587,security:'starttls',user:'fictional-user',password:'fictional-password',from:'website@example.invalid'};
test('SMTP accepts mandatory STARTTLS and implicit TLS, retaining legacy local settings',()=>{
 const {parseSmtp}=model();assert.deepEqual(parseSmtp(config),config);assert.equal(parseSmtp({...config,from:'website@example.com'}).from,'website@example.com');assert.equal(parseSmtp({...config,security:'tls',port:465}).security,'tls');
 const old={host:'127.0.0.1',port:55885,user:'',password:'',from:'website@example.invalid'};assert.deepEqual(parseSmtp(old),{...old,security:'local'});
 for(const patch of [{security:'none'},{host:'smtp://smtp.example.invalid'},{host:'host\r\nDATA'},{port:0},{from:'Name <website@example.invalid>'},{user:'',password:'orphan'},{password:'',user:'orphan'},{rejectUnauthorized:false}])assert.throws(()=>parseSmtp({...config,...patch}));
 assert.equal(parseSmtp({...config,user:'',password:''}).user,'','TLS relay without authentication is supported');
});
test('local-only mode rejects external SMTP and real addresses before any delivery',()=>{
 const {parseSmtp,validateSmtpRecipient}=model();assert.throws(()=>parseSmtp(config,true));
 const local=parseSmtp({...config,host:'localhost'},true);assert.throws(()=>validateSmtpRecipient(local,'someone@example.com',true));
 assert.doesNotThrow(()=>validateSmtpRecipient(local,'someone@example.invalid',true));
 assert.doesNotThrow(()=>validateSmtpRecipient(config,'someone@example.com',false));
 assert.throws(()=>validateSmtpRecipient(config,'other@example.com\r\nBcc:x@example.com',false));
 assert.throws(()=>parseSmtp({...config,host:'localhost',from:'real@example.com'},true));
});
test('SMTP transport requires TLS and certificate validation without opportunistic downgrade',()=>{
 const options=[];const {smtpTransport}=loadServer(new URL('../app/smtp/transport.ts',import.meta.url),{nodemailer:{createTransport:value=>{options.push(value);return{};}}});
 smtpTransport(config);smtpTransport({...config,security:'tls'});smtpTransport({...config,security:'local',host:'127.0.0.1'});
 assert.equal(options[0].requireTLS,true);assert.equal(options[0].secure,false);assert.equal(options[1].secure,true);
 for(const x of options.slice(0,2)){assert.equal(x.tls.rejectUnauthorized,true);assert.equal(x.tls.minVersion,'TLSv1.2');assert.notEqual(x.ignoreTLS,true);assert.notEqual(x.opportunisticTLS,true);assert.equal(x.disableFileAccess,true);assert.equal(x.disableUrlAccess,true);assert.equal(x.debug,false);assert.equal(x.logger,false);assert.ok(x.connectionTimeout<=10000);}
 assert.equal(options[2].ignoreTLS,true);assert.equal(options[2].secure,false);
});
test('SMTP mode labels and errors are translated in all five interfaces',()=>{
 const {smtpMessages}=loadServer(new URL('../app/smtp/messages.ts',import.meta.url));
 for(const key of ['Zabezpieczenie połączenia','STARTTLS (wymagany)','TLS od początku','Lokalny odbiornik — bez TLS','Sprawdź host, port, zabezpieczenie, dane logowania i adres nadawcy.','Operacja SMTP nie powiodła się. Sprawdź ustawienia i dostępność serwera poczty.']){assert.equal(smtpMessages[key]?.length,4);assert.ok(smtpMessages[key].every(x=>x.length>3));}
});

test('SMTP form renders named TLS choices and default-off policy in five languages',async()=>{
 const React=await import('react'),{renderToStaticMarkup}=await import('react-dom/server');
 const {translate}=loadServer(new URL('../app/i18n.ts',import.meta.url));
 for(const locale of ['PL','UA','EN','DE','ES']){
  const {SmtpAdmin}=loadServer(new URL('../app/smtp-admin.tsx',import.meta.url),{'./locale-provider':{useLocale:()=>({t:s=>translate(s,locale)})}});
  const html=renderToStaticMarkup(React.createElement(SmtpAdmin,{token:'fictional',onDirtyChange(){},onBusyChange(){},onSessionReset(){}}));
  assert.ok(html.includes(translate('Zabezpieczenie połączenia',locale)));assert.ok(html.includes('value="starttls" selected=""'));assert.ok(html.includes('value="tls"'));assert.ok(html.includes('value="local"'));assert.ok(html.includes('type="password"'));assert.ok(html.includes('autoComplete="new-password"'));assert.ok(html.includes('disabled=""'));
 }
});

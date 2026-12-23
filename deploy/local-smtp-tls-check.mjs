import assert from 'node:assert/strict';
import {mkdtempSync,rmSync} from 'node:fs';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {fileURLToPath} from 'node:url';
import {loadServer} from './load-server.mjs';
import {certificates,localTlsMail} from './local-tls-mail.mjs';
if(!process.env.SMTP_TLS_WORKER){
 const directory=mkdtempSync('/tmp/community-smtp-tls-check.');
 try{certificates(directory);const child=spawn(process.execPath,[fileURLToPath(import.meta.url)],{stdio:'inherit',env:{...process.env,SMTP_TLS_WORKER:directory,NODE_EXTRA_CA_CERTS:directory+'/ca.pem'}});const[code]=await once(child,'exit');assert.equal(code,0);}finally{rmSync(directory,{recursive:true,force:true});}
}else{
 const directory=process.env.SMTP_TLS_WORKER;assert.ok(directory.startsWith('/tmp/community-smtp-tls-check.'));
 process.env.SMTP_SETTINGS_KEY='ab'.repeat(32);process.env.LOCAL_ONLY='1';
 let row,generated=0;
 const {saveSmtp,sendSmtpCode,publicSmtp}=loadServer(new URL('../app/smtp/server.ts',import.meta.url),{'../supabase-server':{supabaseRest:async(path,init)=>{assert.equal(path,'rpc/editorial_smtp_change');const body=JSON.parse(init.body);row={revision:1,config:body.p_data.config,secret:body.p_data.secret,enabled:false,verified_revision:null,test_id:null};return Response.json(row);},supabaseAuthAdmin:async()=>{generated++;return Response.json({email_otp:'123456'});}}});
 const base={host:'localhost',security:'starttls',port:0,user:'fictional-user',password:'fictional-password',from:'website@example.invalid'};
 for(const mode of ['starttls','tls']){
  const receiver=await localTlsMail({directory,mode});try{
   await saveSmtp({...base,security:mode,port:receiver.port},0,'fictional-admin');assert.ok(!row.secret.includes(base.password));assert.ok(!JSON.stringify(publicSmtp(row)).includes(base.password));
   await sendSmtpCode(row,'owner@example.invalid');assert.equal(receiver.messages.length,1);assert.equal(receiver.messages[0].encrypted,true);assert.equal(receiver.messages[0].authenticated,true);assert.match(receiver.messages[0].text,/123456/);assert.deepEqual(receiver.auth,[{encrypted:true,accepted:true}]);
   console.log('PASS:',mode,'real TLS, authenticated local delivery, encrypted saved password');
  }finally{await receiver.close();}
 }
 for(const mode of ['local','starttls']){
  const receiver=await localTlsMail({directory,mode:mode==='local'?'plain':mode,requireAuth:false});try{
   const smtp={...base,host:mode==='local'?'127.0.0.1':'localhost',port:receiver.port,user:'',password:''};if(mode==='starttls')smtp.security=mode;else delete smtp.security;
   await saveSmtp(smtp,0,'fictional-admin');await sendSmtpCode(row,'owner@example.invalid');assert.equal(receiver.messages.length,1);assert.equal(receiver.messages[0].encrypted,mode!=='local');assert.equal(receiver.auth.length,0);console.log('PASS:',mode,'legacy/local or TLS relay without authentication');
  }finally{await receiver.close();}
 }
 for(const options of [{mode:'plain'},{mode:'starttls',certificate:'wrong.invalid'},{mode:'tls',certificate:'untrusted'},{mode:'starttls',password:'different-password'},{mode:'tls',rejectRecipient:true}]){
  const receiver=await localTlsMail({directory,...options});try{await saveSmtp({...base,security:options.mode==='tls'?'tls':'starttls',port:receiver.port},0,'fictional-admin');await assert.rejects(sendSmtpCode(row,'owner@example.invalid'));assert.equal(receiver.messages.length,0);if(options.mode==='plain'||options.certificate)assert.equal(receiver.auth.length,0,'no credentials before verified TLS');console.log('PASS: rejected',JSON.stringify(options));}finally{await receiver.close();}
 }
 const before=generated;await assert.rejects(saveSmtp({...base,host:'smtp.example.invalid',port:587},0,'fictional-admin'));await assert.rejects(sendSmtpCode(row,'real@example.com'));assert.equal(generated,before,'local guard acts before code generation or connection');
 console.log('PASS: local-only guard, no external mail, no certificate-validation bypass');
}

import assert from 'node:assert/strict';
import {localTlsMail} from './local-tls-mail.mjs';
import {readFileSync,writeFileSync} from 'node:fs';
import {randomBytes,randomUUID} from 'node:crypto';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {setTimeout as delay} from 'node:timers/promises';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url),dir=process.env.LOCAL_SMTP_TLS_AUTH_DIR;
if(!dir?.startsWith('/tmp/community-smtp-live-check.'))throw Error('Use a dedicated local SMTP fixture.');
const config=JSON.parse(readFileSync(dir+'/status.json'));assert.equal(config.API_URL,'http://127.0.0.1:56481');
const base='http://127.0.0.1:43916',mail='http://127.0.0.1:56484';
const secret=randomBytes(32).toString('hex'),ownerSecret=randomBytes(32).toString('hex');
const email='owner-'+randomUUID()+'@example.invalid',password='Local-'+randomUUID()+'-Aa1!';
const json=(method,body)=>({method,headers:{'content-type':'application/json'},body:JSON.stringify(body)});
const api=(path,init={},token=config.SERVICE_ROLE_KEY)=>fetch(config.API_URL+path,{...init,headers:{apikey:config.ANON_KEY,authorization:'Bearer '+token,...init.headers},signal:AbortSignal.timeout(15000)});
const request=(path,init={},token)=>fetch(base+path,{...init,headers:{origin:base,...(token?{authorization:'Bearer '+token}:{}),...init.headers},signal:AbortSignal.timeout(20000)});
const receivers=[];
for(const mode of ['starttls','tls'])receivers.push(await localTlsMail({directory:dir+'/certificates',mode}));
const mailbox=async()=>({total:receivers.reduce((n,r)=>n+r.messages.length,0)});
async function codeFor(){const messages=receivers.flatMap(r=>r.messages);const match=messages.findLast(m=>m.recipient===email);assert.ok(match,'local TLS receiver holds owner code');assert.equal(match.encrypted,true);assert.equal(match.authenticated,true);const code=match.text.match(/Kod:\s*(\d{6,10})/);assert.ok(code);return code[1];}
const clearMail=async()=>{for(const r of receivers)r.messages.length=0;};
let child,token,revision=0;
const change=(action,body={})=>request('/api/smtp',json('POST',{action,revision,...body}),token);
async function settings(response,status=200){assert.equal(response.status,status,await response.clone().text());const body=await response.json();if(status===200){assert.equal(body.settings.secret,undefined);assert.equal(body.settings.config?.password,undefined);revision=body.settings.revision;return body.settings;}return body;}
async function login(){const response=await request('/api/auth/login',json('POST',{action:'start',email,password}));assert.equal(response.status,200,await response.clone().text());return response;}
async function prove(){await clearMail();const challenge=await login();const body=await challenge.json();assert.equal(body.requiresEmailCode,true);assert.equal(body.accessToken,undefined);const cookie=challenge.headers.getSetCookie().find(value=>value.startsWith('church_editorial_challenge=')).split(';')[0];const code=await codeFor();const proof=await request('/api/auth/login',{...json('POST',{action:'verify',code}),headers:{'content-type':'application/json',cookie}});assert.equal(proof.status,200,await proof.clone().text());const session=await proof.json();assert.ok(session.accessToken);const replay=await request('/api/auth/login',{...json('POST',{action:'verify',code}),headers:{'content-type':'application/json',cookie}});assert.equal(replay.status,401);return session;}
async function start(){
 child=spawn(process.execPath,[require.resolve('next/dist/bin/next'),'start','-H','127.0.0.1','-p','43916'],{cwd:dir+'/build',stdio:['ignore','pipe','pipe'],env:{...process.env,NEXT_TELEMETRY_DISABLED:'1',LOCAL_ONLY:'1',PUBLIC_SITE_URL:base,SUPABASE_URL:config.API_URL,NEXT_PUBLIC_SUPABASE_URL:config.API_URL,SUPABASE_ANON_KEY:config.ANON_KEY,SUPABASE_SERVICE_ROLE_KEY:config.SERVICE_ROLE_KEY,SMTP_SETTINGS_KEY:secret,SETUP_TOKEN:ownerSecret,EDITORIAL_EMAIL_2FA:'',ADMIN_EMAILS:'',CONTENT_AUTHOR_EMAILS:''}});let log='';child.stdout.on('data',v=>log+=v);child.stderr.on('data',v=>log+=v);let ready=false;for(let i=0;i<80;i++){if(child.exitCode!==null)throw Error(log);try{if(log.includes('Ready in')&&(await request('/install')).ok){ready=true;break;}}catch{}await delay(200);}assert.ok(ready);
}
async function stop(){if(child?.exitCode===null){child.kill('SIGTERM');await Promise.race([once(child,'exit'),delay(4000)]);}child=null;}
try{
 await start();
 const install=await request('/api/setup',{...json('POST',{siteName:'Example SMTP community',siteLanguages:['EN','DE'],defaultLocale:'EN',adminLocale:'DE',email,password}),headers:{'content-type':'application/json','x-setup-token':ownerSecret}});assert.equal(install.status,200,await install.clone().text());
 let session=await (await login()).json();assert.ok(session.accessToken);assert.equal(session.requiresEmailCode,undefined);assert.equal((await mailbox()).total,0);token=session.accessToken;const passwordToken=token;
 assert.equal((await request('/api/smtp')).status,403);
 const authorEmail='author-'+randomUUID()+'@example.invalid';let response=await api('/auth/v1/admin/users',json('POST',{email:authorEmail,password,email_confirm:true,app_metadata:{church_role:'author'}}));assert.equal(response.status,200);response=await api('/auth/v1/token?grant_type=password',json('POST',{email:authorEmail,password}),config.ANON_KEY);const authorToken=(await response.json()).access_token;assert.equal((await request('/api/smtp',{},authorToken)).status,403);
 let current=await settings(await request('/api/smtp',{},token));assert.equal(current.enabled,false);await settings(await change('enable'),409);
 const smtp={host:'localhost',security:'starttls',port:receivers[0].port,user:'fictional-user',password:'fictional-password',from:'website@example.invalid'};
 current=await settings(await change('save',{smtp:{...smtp,port:56486}}));await settings(await change('test'),503);await settings(await change('enable'),409);assert.equal((await mailbox()).total,0);
 const failedRevision=revision;current=await settings(await change('save',{smtp}));assert.equal(current.enabled,false);assert.equal(current.verified,false);
 assert.equal((await request('/api/smtp',json('POST',{action:'enable',revision:failedRevision}),token)).status,409);
 assert.equal((await request('/api/smtp',{...json('POST',{action:'enable',revision}),headers:{'content-type':'application/json',origin:'http://127.0.0.1:1'}},token)).status,403);
 const publicSettings=await (await request('/api/smtp',{},token)).text();assert.ok(!publicSettings.includes(smtp.password));assert.ok(!publicSettings.includes(secret));const stored=await (await api('/rest/v1/editorial_smtp?select=secret')).json();assert.ok(stored[0].secret);assert.ok(!JSON.stringify(stored).includes(smtp.password));
 // The cooldown is enforced by Postgres. Age only this disposable failed test to avoid a long wait.
 await settings(await change('test'),409);assert.ok((await api('/rest/v1/editorial_smtp?id=eq.true',json('PATCH',{test_at:new Date(Date.now()-61000).toISOString()}))).ok);
 current=await settings(await change('test'));assert.ok(current.testId);await settings(await change('enable'),409);
 const firstTest=current.testId,testCode=await codeFor();await settings(await change('verify',{testId:firstTest,code:testCode==='000000'?'111111':'000000'}),400);current=await settings(await change('verify',{testId:firstTest,code:testCode}));assert.equal(current.verified,true);
 await stop();await start();current=await settings(await request('/api/smtp',{},token));assert.equal(current.verified,true,'verified SMTP survives an application restart with the same server key');
 await settings(await change('verify',{testId:firstTest,code:testCode}),409);current=await settings(await change('enable'));assert.equal(current.enabled,true);
 assert.equal((await request('/api/profile',{},passwordToken)).status,403);
 response=await api('/auth/v1/token?grant_type=password',json('POST',{email,password}),config.ANON_KEY);const rawPasswordToken=(await response.json()).access_token;assert.equal((await request('/api/profile',{},rawPasswordToken)).status,403,'ordinary Auth password sessions do not meet enabled email policy');
 session=await prove();token=session.accessToken;assert.equal((await request('/api/profile',{},token)).status,200);
 const loggedOut=await request('/api/auth/session',{method:'DELETE'},token);assert.equal(loggedOut.status,200);assert.equal((await request('/api/profile',{},token)).status,403,'logout revokes the app email proof');
 // Advance only the disposable challenge timestamp, preserving all runtime rate-limit checks.
 assert.ok((await api('/rest/v1/editorial_email_challenges?consumed=eq.true',json('PATCH',{created_at:new Date(Date.now()-61000).toISOString()}))).ok);session=await prove();token=session.accessToken;
 const oldEmailProof=token;current=await settings(await change('disable'));assert.equal(current.enabled,false);const withoutCode=await (await login()).json();assert.ok(withoutCode.accessToken);token=withoutCode.accessToken;
 smtp.security='tls';smtp.port=receivers[1].port;current=await settings(await change('save',{smtp}));assert.equal(current.enabled,false);assert.equal(current.verified,false);await settings(await change('enable'),409);
 assert.ok((await api('/rest/v1/editorial_smtp?id=eq.true',json('PATCH',{test_at:new Date(Date.now()-61000).toISOString()}))).ok);current=await settings(await change('test'));const expiredId=current.testId;assert.ok((await api('/rest/v1/editorial_smtp?id=eq.true',json('PATCH',{test_at:new Date(Date.now()-301000).toISOString()}))).ok);await settings(await change('verify',{testId:expiredId,code:await codeFor()}),409);
 current=await settings(await change('test'));const exhaustedId=current.testId;const correct=await codeFor(),wrong=correct==='000000'?'111111':'000000';for(let n=0;n<5;n++)await settings(await change('verify',{testId:exhaustedId,code:wrong}),400);await settings(await change('verify',{testId:exhaustedId,code:correct}),409);await settings(await change('enable'),409);
 assert.ok((await api('/rest/v1/editorial_smtp?id=eq.true',json('PATCH',{test_at:new Date(Date.now()-61000).toISOString()}))).ok);current=await settings(await change('test'));current=await settings(await change('verify',{testId:current.testId,code:await codeFor()}));current=await settings(await change('enable'));assert.equal((await request('/api/profile',{},oldEmailProof)).status,403,'re-enable requires new proof, not a proof from the previous configuration');
 assert.ok((await api('/rest/v1/editorial_email_challenges?consumed=eq.true',json('PATCH',{created_at:new Date(Date.now()-61000).toISOString()}))).ok);session=await prove();token=session.accessToken;current=await settings(await change('save',{smtp}));assert.equal(current.enabled,false);assert.equal(current.verified,false);token=(await (await login()).json()).accessToken;
 assert.equal((await api('/rest/v1/editorial_smtp?select=*',{},config.ANON_KEY)).status,401);
 assert.ok(receivers.every(r=>r.auth.length>0&&r.auth.every(a=>a.encrypted&&a.accepted)));assert.equal((await (await fetch(mail+'/api/v1/messages')).json()).total,0);
 console.log('PASS: actual STARTTLS and implicit TLS SMTP with real local Supabase Auth;  default off; administrator/CSRF/revision controls; encrypted secret privacy; delivery failure; confirmed-code enable; actual password+code login; direct password sessions refused; replay/logout; disable; reset after edit; expired and exhausted tests.');
 if(process.env.SMTP_BROWSER_CHECK==='1'){writeFileSync(dir+'/browser.json',JSON.stringify({email,password,smtp}),{mode:0o600});console.log('BROWSER READY');process.stdin.resume();await once(process.stdin,'data');process.stdin.pause();}
}finally{await stop();for(const receiver of receivers)await receiver.close();}

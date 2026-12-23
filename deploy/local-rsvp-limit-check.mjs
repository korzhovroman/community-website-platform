import assert from 'node:assert/strict';
import { readFileSync, writeFileSync, copyFileSync } from 'node:fs';
import { spawn, spawnSync } from 'node:child_process';
import { once } from 'node:events';
import { setTimeout as delay } from 'node:timers/promises';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
const require=createRequire(import.meta.url),directory=process.env.LOCAL_RSVP_LIMIT_CHECK_DIR;
if(!directory?.startsWith('/tmp/community-rsvp-limit-check.'))throw Error('Use a dedicated temporary local fixture.');
const instances=['a','b'].map((letter,index)=>{const config=JSON.parse(readFileSync(directory+(index?'/b':'')+'/status.json'));assert.equal(config.API_URL,'http://127.0.0.1:'+(55881+index*100));return {letter,config,base:'http://127.0.0.1:'+(43900+index),port:43900+index,token:'',child:null,secret:crypto.randomUUID()+crypto.randomUUID(),email:'owner-'+crypto.randomUUID()+'@example.invalid',password:'Local-'+crypto.randomUUID()+'-Aa1!'};});
const json=(method,body)=>({method,headers:{'content-type':'application/json'},body:JSON.stringify(body)});
const api=(i,path,init={},token=i.config.SERVICE_ROLE_KEY)=>fetch(i.config.API_URL+path,{...init,headers:{apikey:i.config.ANON_KEY,authorization:'Bearer '+token,...init.headers},signal:AbortSignal.timeout(15000)});
const request=(i,path,init={},token=i.token)=>fetch(i.base+path,{...init,headers:{origin:i.base,...(token?{authorization:'Bearer '+token}:{}),...init.headers},signal:AbortSignal.timeout(15000)});
async function start(i){let log='';i.child=spawn(process.execPath,[require.resolve('next/dist/bin/next'),'start','-H','127.0.0.1','-p',String(i.port)],{cwd:fileURLToPath(new URL('../',import.meta.url)),stdio:['ignore','pipe','pipe'],env:{...process.env,NEXT_TELEMETRY_DISABLED:'1',LOCAL_ONLY:'1',CHURCH_RSVP_ENABLED:i.rsvpOff?'':'1',SMTP_SETTINGS_KEY:'',RSVP_TRUST_PROXY_IP:i.trustProxy?'1':'0',HOMEPAGE_IMAGE_CACHE_DIR:directory+'/'+i.letter+'/image-cache',PUBLIC_SITE_URL:i.base,SUPABASE_URL:i.config.API_URL,NEXT_PUBLIC_SUPABASE_URL:i.config.API_URL,SUPABASE_ANON_KEY:i.config.ANON_KEY,SUPABASE_SERVICE_ROLE_KEY:i.config.SERVICE_ROLE_KEY,SETUP_TOKEN:i.secret,EDITORIAL_EMAIL_2FA:'',ADMIN_EMAILS:'',CONTENT_AUTHOR_EMAILS:''}});i.child.stdout.on('data',c=>log+=c);i.child.stderr.on('data',c=>log+=c);for(let n=0;n<100;n++){if(i.child.exitCode!==null)throw Error(log);try{if(log.includes('Ready in')&&(await request(i,'/install',{},null)).ok)return;}catch{}await delay(200);}throw Error('Local app not ready');}
async function stop(i){if(i.child?.exitCode===null){i.child.kill('SIGTERM');await Promise.race([once(i.child,'exit'),delay(4000)]);}i.child=null;}
async function setup(i){const r=await request(i,'/api/setup',{...json('POST',{siteName:'Initial example '+i.letter,siteLanguages:['PL','UA','EN','DE','ES'],defaultLocale:i.letter==='a'?'EN':'DE',adminLocale:i.letter==='a'?'DE':'ES',email:i.email,password:i.password}),headers:{'content-type':'application/json','x-setup-token':i.secret}},null);assert.equal(r.status,200,await r.clone().text());const login=await request(i,'/api/auth/login',json('POST',{action:'start',email:i.email,password:i.password}),null);assert.equal(login.status,200);i.cookie=login.headers.getSetCookie().find(v=>v.startsWith('news_author_session=')).split(';')[0];i.token=(await login.json()).accessToken;}



const {createHash,randomBytes}=await import('node:crypto');
const {loadServer}=await import('./load-server.mjs');
const {emptyPrivacy}=loadServer(new URL('../app/privacy/model.ts',import.meta.url));
const {initialCalendarDraft}=loadServer(new URL('../app/calendar/model.ts',import.meta.url));
const {emptyConsent}=loadServer(new URL('../app/rsvp-consent/model.ts',import.meta.url));
const locales=['PL','UA','EN','DE','ES'];
const ok=async(r,key)=>{assert.equal(r.status,200,await r.clone().text());const x=await r.json();return key?x[key]:x;};
const state=i=>request(i,'/api/rsvp-consent?scope=editor').then(r=>ok(r,'consent'));
const save=(i,settings,revision)=>request(i,'/api/rsvp-consent',json('PUT',{settings,revision}));
const view=(i,locale)=>request(i,'/api/rsvp-consent?lang='+locale,{},null).then(r=>ok(r,'consent'));
const proof=v=>Object.fromEntries(['revision','policyVersion','locale','textLocale','policyLocale'].map(k=>[k,v[k]]).concat([['accepted',true]]));
const book=(i,event,contact,consent)=>request(i,'/api/event-rsvp',json('POST',{action:'register',occurrenceId:event,contact,details:{},...(consent?{consent}: {})}),null);
const cancel=(i,token)=>request(i,'/api/event-rsvp',json('POST',{action:'cancel',token}),null).then(r=>ok(r));
const attendees=(i,event)=>request(i,'/api/calendar?scope=attendees&occurrenceId='+event).then(r=>ok(r,'attendees'));
async function event(i,capacity){await ok(await request(i,'/api/calendar',json('PUT',{id:null,revision:0,action:'publish',event:{...initialCalendarDraft,title:'Fictional consent event '+capacity+' '+i.letter,localStart:'2090-06-02T10:00',localEnd:'2090-06-02T11:00',rsvpEnabled:true,capacity}})));const calendar=await ok(await request(i,'/api/calendar',{},null));return calendar.occurrences.find(o=>o.capacity===capacity).id;}
async function publish(i,document,action='publish'){const current=await ok(await request(i,'/api/privacy'),'policy');return ok(await request(i,'/api/privacy',json('PUT',{policy:document,revision:current.revision,action})),'policy');}
async function consentSave(i,settings){const current=await state(i);return ok(await save(i,settings,current.revision),'consent');}
function sql(i,text){const name='supabase_db_community-rsvp-limit-'+directory.split('.').at(-1)+'-'+i.letter;const r=spawnSync('docker',['exec','-i',name,'psql','-U','postgres','-d','postgres','-v','ON_ERROR_STOP=1'],{input:text,encoding:'utf8'});assert.equal(r.status,0,r.stderr);}
const expire=i=>sql(i,"update public.church_rsvp_attempts set window_end=clock_timestamp()-interval '1 second';");
const post=(i,body,headers={})=>request(i,'/api/event-rsvp',{...json('POST',body),headers:{'content-type':'application/json',origin:i.base,...headers}},null);
const cancellation=(i,token,headers={})=>post(i,{action:'cancel',token},headers);
const consume=(i,action,target=null,client=null,key=i.config.SERVICE_ROLE_KEY)=>api(i,'/rest/v1/rpc/consume_church_rsvp_attempt',json('POST',{p_action:action,p_target:target,p_client:client}),key);
const blocked=async response=>{assert.equal(response.status,429,await response.clone().text());const x=await response.json();assert.equal(x.status,'rate_limited');assert.ok(x.retryAfter>0&&x.retryAfter<=600);assert.equal(Number(response.headers.get('retry-after')),x.retryAfter);assert.equal(response.headers.get('cache-control'),'private, no-store');assert.deepEqual(Object.keys(x).sort(),['retryAfter','status']);return x;};
async function parallelBudget(count,job){
 const result=new Array(count);let next=0;
 await Promise.all(Array.from({length:16},async()=>{while(next<count){const index=next++;result[index]=await job(index);}}));return result;
}
try{
 for(const i of instances){
  // Preserve a fictional pre-migration booking without opening an application endpoint.
  const legacyEvent=crypto.randomUUID(),legacyDate=crypto.randomUUID();i.legacyCode=randomBytes(32).toString('base64url');
  sql(i,`insert into public.church_calendar_events(id,draft,revision) values('${legacyEvent}','{}',1);insert into public.church_calendar_occurrences(id,event_id,title,description,location,starts_at,ends_at,rsvp_enabled,capacity,rsvp_fields) values('${legacyDate}','${legacyEvent}','Fictional preserved event','','','2090-07-01T10:00Z','2090-07-01T11:00Z',true,1,'{}');insert into public.church_calendar_rsvps(occurrence_id,contact,token_hash) values('${legacyDate}','legacy@example.invalid','${createHash('sha256').update(i.legacyCode).digest('hex')}');`);
  const before=await ok(await api(i,'/rest/v1/church_calendar_rsvps?select=*'));
  const workdir=directory+(i.letter==='b'?'/b':'');copyFileSync(new URL('../supabase/migrations/202612220023_rsvp_rate_limit.sql',import.meta.url),workdir+'/supabase/migrations/202612220023_rsvp_rate_limit.sql');
  const migrated=spawnSync('supabase',['migration','up','--local','--workdir',workdir],{encoding:'utf8'});assert.equal(migrated.status,0,migrated.stderr);
  for(let n=0;;n++){const r=await consume(i,'invalid');if(r.status===200)break;assert.ok(n<40);await delay(150);}
  assert.deepEqual(await ok(await api(i,'/rest/v1/church_calendar_rsvps?select=*')),before);
  await start(i);await setup(i);i.source=i.letter==='a'?'EN':'DE';i.policy=emptyPrivacy(i.source);
  for(const locale of locales)i.policy.translations[locale]={title:'Fictional policy '+locale,body:'<p>Fictional limit test '+i.letter+' '+locale+'</p>'};await publish(i,i.policy);
  i.settings=emptyConsent(i.source);i.settings.enabled=true;for(const locale of locales)i.settings.texts[locale]='Fictional consent '+locale;await consentSave(i,i.settings);
  i.event=await event(i,30);i.smallEvent=await event(i,1);i.confirmed=proof(await view(i,'ES'));
  assert.equal((await ok(await cancellation(i,i.legacyCode))).status,'cancelled');
  expire(i);
  const first=await book(i,i.event,'target@example.invalid',i.confirmed);assert.equal(first.status,201);i.code=(await first.json()).cancelToken;
  const evidence=await attendees(i,i.event);
  for(let n=0;n<4;n++)assert.equal((await post(i,{action:'register',occurrenceId:i.event,contact:'TARGET@example.invalid',details:{},consent:i.confirmed},{'x-real-ip':'203.0.113.'+(n+1),'x-forwarded-for':'203.0.113.'+(n+1)})).status,409);
  await blocked(await book(i,i.event,'target@example.invalid',i.confirmed));assert.deepEqual(await attendees(i,i.event),evidence);
  assert.equal((await ok(await cancellation(i,i.code))).status,'cancelled');
  for(let n=0;n<9;n++)assert.equal((await ok(await cancellation(i,i.code))).status,'not_found');
  await blocked(await cancellation(i,i.code));assert.equal((await ok(await cancellation(i,randomBytes(32).toString('base64url')))).status,'not_found');
  await stop(i);await start(i);await blocked(await book(i,i.event,'target@example.invalid',i.confirmed));await blocked(await cancellation(i,i.code));
  expire(i);assert.equal((await ok(await cancellation(i,i.code))).status,'not_found');
  const retries=await Promise.all(Array.from({length:12},()=>book(i,i.event,'parallel@example.invalid',i.confirmed)));assert.equal(retries.filter(r=>r.status===201).length,1);assert.equal(retries.filter(r=>r.status===409).length,4);assert.equal(retries.filter(r=>r.status===429).length,7);
  expire(i);
  const race=await Promise.all([book(i,i.smallEvent,'last-one@example.invalid',i.confirmed),book(i,i.smallEvent,'last-two@example.invalid',i.confirmed)]);assert.deepEqual(race.map(r=>r.status).sort(),[201,409]);assert.equal((await attendees(i,i.smallEvent)).length,1);
  const winner=(await race.find(r=>r.status===201).json()).cancelToken;assert.equal((await ok(await cancellation(i,winner))).status,'cancelled');
  expire(i);
  const budget=await parallelBudget(125,n=>consume(i,'register',createHash('sha256').update('fictional-'+n).digest('hex')).then(r=>ok(r)));assert.equal(budget.filter(v=>v.allowed).length,120);assert.equal(budget.filter(v=>!v.allowed).length,5);
  await blocked(await book(i,i.event,'global@example.invalid',i.confirmed));assert.equal((await ok(await cancellation(i,randomBytes(32).toString('base64url')))).status,'not_found');
  expire(i);
  const cancelBudget=await parallelBudget(245,n=>consume(i,'cancel',createHash('sha256').update('cancel-'+n).digest('hex')).then(r=>ok(r)));assert.equal(cancelBudget.filter(v=>v.allowed).length,240);await blocked(await cancellation(i,winner));
  const booking=await book(i,i.event,'separate@example.invalid',i.confirmed);assert.equal(booking.status,201);
  expire(i);
  for(let n=0;n<30;n++)assert.equal((await post(i,{action:'unknown'})).status,400);await blocked(await post(i,{action:'unknown'}));assert.equal((await book(i,i.event,'after-invalid@example.invalid',i.confirmed)).status,201);
  sql(i,'revoke execute on function public.consume_church_rsvp_attempt(text,text,text) from service_role;');
  try{const beforeFailure=await attendees(i,i.event);assert.equal((await book(i,i.event,'store-down@example.invalid',i.confirmed)).status,503);assert.equal((await cancellation(i,winner)).status,503);assert.deepEqual(await attendees(i,i.event),beforeFailure);}finally{sql(i,'grant execute on function public.consume_church_rsvp_attempt(text,text,text) to service_role;');}
  assert.equal((await consume(i,'register',null,null,i.config.ANON_KEY)).status,401);assert.equal((await consume(i,'register',null,null,i.token)).status,403);
  assert.equal((await api(i,'/rest/v1/church_rsvp_attempts?select=*',{},i.config.ANON_KEY)).status,401);
  assert.equal((await api(i,'/rest/v1/church_rsvp_attempts?select=*')).status,403);
  await stop(i);i.trustProxy=true;await start(i);expire(i);
  assert.equal((await book(i,i.event,'no-proxy@example.invalid',i.confirmed)).status,503);
  for(let n=0;n<20;n++)assert.equal((await post(i,{action:'register',occurrenceId:'00000000-0000-4000-8000-000000000000',contact:'proxy-'+n+'@example.invalid',details:{},consent:i.confirmed},{'x-real-ip':'203.0.113.8'})).status,409);
  await blocked(await post(i,{action:'register',occurrenceId:i.event,contact:'proxy-blocked@example.invalid',details:{},consent:i.confirmed},{'x-real-ip':'203.0.113.8'}));
  assert.equal((await post(i,{action:'register',occurrenceId:'00000000-0000-4000-8000-000000000000',contact:'proxy-other@example.invalid',details:{},consent:i.confirmed},{'x-real-ip':'203.0.113.9'})).status,409);
  assert.equal((await ok(await cancellation(i,randomBytes(32).toString('base64url'),{'x-real-ip':'203.0.113.8'}))).status,'not_found');
  await stop(i);i.trustProxy=false;await start(i);expire(i);i.rsvpOff=true;await stop(i);await start(i);assert.equal((await cancellation(i,winner)).status,200);assert.equal((await book(i,i.event,'off@example.invalid',i.confirmed)).status,503);i.rsvpOff=false;await stop(i);await start(i);expire(i);
  for(const locale of locales){const r=await book(i,i.event,'language-'+locale.toLowerCase()+'@example.invalid',proof(await view(i,locale)));assert.equal(r.status,201);const cancellationResponse=await cancellation(i,(await r.json()).cancelToken);if(cancellationResponse.status!==200)writeFileSync(directory+'/failed-cancellation.json',JSON.stringify({instance:i.letter,locale,status:cancellationResponse.status,body:await cancellationResponse.clone().text()}),{mode:0o600});assert.equal((await ok(cancellationResponse)).status,'cancelled');}
 }
 const[a,b]=instances;expire(a);expire(b);
 for(let n=0;n<5;n++)await consume(a,'register','a'.repeat(64));assert.equal((await ok(await consume(a,'register','a'.repeat(64)))).allowed,false);assert.equal((await ok(await consume(b,'register','a'.repeat(64)))).allowed,true);
 assert.equal((await request(a,'/api/calendar?scope=attendees&occurrenceId='+a.event,{},b.token)).status,403);
 for(const port of [55884,55984])assert.equal((await(await fetch('http://127.0.0.1:'+port+'/api/v1/messages')).json()).total,0);
 console.log('PASS: migration preservation; atomic target/global/proxy budgets, restart/expiry, no participant changes on 429/503, separate booking/cancellation, last-seat/cancellation/consent/five languages and two-instance privacy; empty local mail.');
 if(process.env.RSVP_LIMIT_BROWSER_CHECK==='1'){expire(a);expire(b);writeFileSync(directory+'/browser.json',JSON.stringify({email:a.email,password:a.password,event:a.event,proof:a.confirmed}),{mode:0o600});console.log('BROWSER READY');process.stdin.resume();await once(process.stdin,'data');process.stdin.pause();}
}finally{for(const i of instances)await stop(i);}

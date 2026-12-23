import assert from 'node:assert/strict';
import { readFileSync, writeFileSync, copyFileSync } from 'node:fs';
import { spawn, spawnSync } from 'node:child_process';
import { once } from 'node:events';
import { setTimeout as delay } from 'node:timers/promises';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
const require=createRequire(import.meta.url),directory=process.env.LOCAL_REGISTRATION_CHECK_DIR;
if(!directory?.startsWith('/tmp/community-registration-check.'))throw Error('Use a dedicated temporary local fixture.');
const instances=['a','b'].map((letter,index)=>{const config=JSON.parse(readFileSync(directory+(index?'/b':'')+'/status.json'));assert.equal(config.API_URL,'http://127.0.0.1:'+(55881+index*100));return {letter,config,base:'http://127.0.0.1:'+(43900+index),port:43900+index,token:'',child:null,secret:crypto.randomUUID()+crypto.randomUUID(),email:'owner-'+crypto.randomUUID()+'@example.invalid',password:'Local-'+crypto.randomUUID()+'-Aa1!'};});
const json=(method,body)=>({method,headers:{'content-type':'application/json'},body:JSON.stringify(body)});
const api=(i,path,init={},token=i.config.SERVICE_ROLE_KEY)=>fetch(i.config.API_URL+path,{...init,headers:{apikey:i.config.ANON_KEY,authorization:'Bearer '+token,...init.headers},signal:AbortSignal.timeout(15000)});
const request=(i,path,init={},token=i.token)=>fetch(i.base+path,{...init,headers:{origin:i.base,...(token?{authorization:'Bearer '+token}:{}),...init.headers},signal:AbortSignal.timeout(15000)});
async function start(i){let log='';i.child=spawn(process.execPath,[require.resolve('next/dist/bin/next'),'start','-H','127.0.0.1','-p',String(i.port)],{cwd:fileURLToPath(new URL('../',import.meta.url)),stdio:['ignore','pipe','pipe'],env:{...process.env,NEXT_TELEMETRY_DISABLED:'1',LOCAL_ONLY:'1',CHURCH_RSVP_ENABLED:i.rsvpOff?'':'1',SMTP_SETTINGS_KEY:'',RSVP_TRUST_PROXY_IP:'0',HOMEPAGE_IMAGE_CACHE_DIR:directory+'/'+i.letter+'/image-cache',PUBLIC_SITE_URL:i.base,SUPABASE_URL:i.config.API_URL,NEXT_PUBLIC_SUPABASE_URL:i.config.API_URL,SUPABASE_ANON_KEY:i.config.ANON_KEY,SUPABASE_SERVICE_ROLE_KEY:i.config.SERVICE_ROLE_KEY,SETUP_TOKEN:i.secret,EDITORIAL_EMAIL_2FA:'',ADMIN_EMAILS:'',CONTENT_AUTHOR_EMAILS:''}});i.child.stdout.on('data',c=>log+=c);i.child.stderr.on('data',c=>log+=c);for(let n=0;n<100;n++){if(i.child.exitCode!==null)throw Error(log);try{if(log.includes('Ready in')&&(await request(i,'/install',{},null)).ok)return;}catch{}await delay(200);}throw Error('Local app not ready');}
async function stop(i){if(i.child?.exitCode===null){i.child.kill('SIGTERM');await Promise.race([once(i.child,'exit'),delay(4000)]);}i.child=null;}
async function setup(i){const r=await request(i,'/api/setup',{...json('POST',{...(i.setupZone?{timeZone:i.setupZone}:{}),siteName:'Initial example '+i.letter,siteLanguages:['PL','UA','EN','DE','ES'],defaultLocale:i.letter==='a'?'EN':'DE',adminLocale:i.letter==='a'?'DE':'ES',email:i.email,password:i.password}),headers:{'content-type':'application/json','x-setup-token':i.secret}},null);assert.equal(r.status,200,await r.clone().text());const login=await request(i,'/api/auth/login',json('POST',{action:'start',email:i.email,password:i.password}),null);assert.equal(login.status,200);i.cookie=login.headers.getSetCookie().find(v=>v.startsWith('news_author_session=')).split(';')[0];i.token=(await login.json()).accessToken;}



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
const cancel=(i,token)=>request(i,'/api/event-rsvp',json('POST',{action:'cancel',token}),null).then(r=>ok(r));
async function publish(i,document,action='publish'){const current=await ok(await request(i,'/api/privacy'),'policy');return ok(await request(i,'/api/privacy',json('PUT',{policy:document,revision:current.revision,action})),'policy');}
async function consentSave(i,settings){const current=await state(i);return ok(await save(i,settings,current.revision),'consent');}
function sql(i,text){const name='supabase_db_community-registration-'+directory.split('.').at(-1)+'-'+i.letter;const r=spawnSync('docker',['exec','-i',name,'psql','-U','postgres','-d','postgres','-v','ON_ERROR_STOP=1'],{input:text,encoding:'utf8'});assert.equal(r.status,0,r.stderr);}
const calendar=i=>request(i,'/api/calendar',{},null).then(r=>ok(r,'occurrences'));
const events=i=>request(i,'/api/calendar?scope=editor').then(r=>ok(r,'events'));
const bookings=i=>api(i,'/rest/v1/church_calendar_rsvps?select=*&order=id.asc').then(r=>ok(r));
const rawOccurrences=i=>api(i,'/rest/v1/church_calendar_occurrences?select=*&order=id.asc').then(r=>ok(r));
async function settings(i,registration,revision){
 const row=(await events(i)).find(row=>row.id===i.event.id);
 const {title,description,location,coverId,contentLocale,translations}=row.draft;
 return request(i,'/api/calendar',json('PUT',{id:row.id,revision:revision??row.revision,action:'update_published',event:{title,description,location,coverId,contentLocale,translations,...(registration?{registration}:{})}}));
}
async function migrate(i){
 const path=directory+(i.letter==='b'?'/b':'');copyFileSync(new URL('../supabase/migrations/202612220025_calendar_registration.sql',import.meta.url),path+'/supabase/migrations/202612220025_calendar_registration.sql');
 const result=spawnSync('supabase',['migration','up','--local','--workdir',path],{encoding:'utf8'});assert.equal(result.status,0,result.stderr);
 for(let n=0;;n++){const r=await api(i,'/rest/v1/church_calendar_occurrences?select=registration_closed&limit=1');if(r.ok){const rpc=await api(i,'/rest/v1/rpc/update_church_calendar_published',json('POST',{p_id:null,p_revision:0,p_metadata:{},p_registration:null,p_actor:null}));if(rpc.ok)break;}assert.ok(n<40);await delay(100);}
}
try{
 for(const i of instances){
  await start(i);await setup(i);i.source=i.letter==='a'?'EN':'DE';
  const policy=emptyPrivacy(i.source);for(const locale of locales)policy.translations[locale]={title:'Fictional policy '+locale,body:'<p>Fictional local policy '+locale+'</p>'};await publish(i,policy);
  const consent=emptyConsent(i.source);consent.enabled=true;for(const lang of locales)consent.texts[lang]='Fictional consent '+lang;await consentSave(i,consent);
  const draft={...initialCalendarDraft,title:'Fictional registration '+i.letter,contentLocale:i.source,translations:Object.fromEntries(locales.filter(l=>l!==i.source).map(l=>[l,{title:'Fictional registration '+l,description:'Fictional details',location:'Fictional room'}])),timeZone:i.letter==='a'?'America/New_York':'Asia/Tokyo',localStart:'2035-03-04T10:00',localEnd:'2035-03-04T11:00',recurrence:'weekly',recurrenceCount:3,rsvpEnabled:true,capacity:2,rsvpFields:{firstName:true,lastName:false,phone:false}};
  const actor=(await ok(await api(i,'/auth/v1/user',{},i.token))).id;
  const {calendarOccurrences}=loadServer(new URL('../app/calendar/model.ts',import.meta.url));
  i.event=await ok(await api(i,'/rest/v1/rpc/save_church_calendar_event',json('POST',{p_id:null,p_revision:0,p_event:draft,p_occurrences:calendarOccurrences(draft),p_publish:true,p_actor:actor})));
  const occurrences=await rawOccurrences(i);i.occurrence=occurrences[0].id;
  i.proof=proof(await view(i,'ES'));
  const register=(email,consent=i.proof)=>request(i,'/api/event-rsvp',json('POST',{action:'register',occurrenceId:i.occurrence,contact:email,details:{firstName:'Fictional'},consent}),null);i.register=register;
  const old=await register('preserved@example.invalid');assert.equal(old.status,201);i.oldCode=(await old.json()).cancelToken;
  const oldBookings=await bookings(i),oldEvent=await events(i);await migrate(i);
  assert.deepEqual(await events(i),oldEvent);assert.deepEqual(await bookings(i),oldBookings);
  assert.deepEqual((await rawOccurrences(i)).map(({registration_closed,...row})=>{assert.equal(registration_closed,false);return row;}),occurrences);
  const unlimited=await ok(await request(i,'/api/calendar',json('PUT',{id:null,revision:0,action:'publish',event:{...draft,title:'Fictional new unlimited '+i.letter,capacity:null}})),'event');assert.equal(unlimited.draft.capacity,null);
  const saved=await ok(await settings(i,{closed:true,capacity:2}),'event');assert.equal(saved.draft.registrationClosed,true);
  assert.deepEqual(await bookings(i),oldBookings);
  for(const locale of locales){const r=await register('closed-'+locale.toLowerCase()+'@example.invalid',proof(await view(i,locale)));assert.equal(r.status,409);assert.equal((await r.json()).status,'closed');}
  assert.equal((await cancel(i,i.oldCode)).status,'cancelled');
  assert.equal((await settings(i,{closed:false,capacity:2},saved.revision-1)).status,409);
  await ok(await settings(i,{closed:false,capacity:2}));
  const race=await Promise.all(['one','two','three'].map(n=>register(n+'@example.invalid')));assert.deepEqual(race.map(r=>r.status).sort(),[201,201,409]);
  const beforeLower=await bookings(i),beforeRejected=await events(i);
  assert.equal((await settings(i,{closed:true,capacity:1})).status,409);assert.deepEqual(await bookings(i),beforeLower);assert.deepEqual(await events(i),beforeRejected);
  await ok(await settings(i,{closed:false,capacity:null}));
  for(const locale of locales){const r=await register('unlimited-'+locale.toLowerCase()+'@example.invalid',proof(await view(i,locale)));assert.equal(r.status,201);assert.equal((await cancel(i,(await r.json()).cancelToken)).status,'cancelled');}
  const snapshot=await bookings(i),beforeClose=(await events(i)).find(row=>row.id===i.event.id);
  const closeRace=await Promise.all([settings(i,{closed:true,capacity:null}),register('race-close@example.invalid')]);assert.equal(closeRace[0].status,200);assert.ok([201,409].includes(closeRace[1].status));
  assert.equal((await register('after-close@example.invalid')).status,409);
  const afterClose=await bookings(i);for(const row of snapshot)assert.deepEqual(afterClose.find(r=>r.id===row.id),row);
  const concurrent=await Promise.all([settings(i,{closed:false,capacity:null},beforeClose.revision+1),settings(i,{closed:false,capacity:null},beforeClose.revision+1)]);assert.deepEqual(concurrent.map(r=>r.status).sort(),[200,409]);
  await ok(await settings(i,null));assert.equal((await events(i)).find(r=>r.id===i.event.id).draft.capacity,null);
  const finalOccurrences=await rawOccurrences(i);for(const before of occurrences){const after=finalOccurrences.find(o=>o.id===before.id);for(const key of Object.keys(before).filter(k=>k!=='capacity'))assert.deepEqual(after[key],before[key]);assert.equal(after.capacity,null);}
  sql(i,`insert into public.church_calendar_rsvps(occurrence_id,contact,token_hash,first_name,consent_policy_version,consent_settings_revision,consent_confirmed_at,consent_locale,consent_text_locale,consent_policy_locale,consent_text) select r.occurrence_id,'page-'||n||'@example.invalid',md5('page-'||n)||md5('token-'||n),'Fictional',r.consent_policy_version,r.consent_settings_revision,r.consent_confirmed_at,r.consent_locale,r.consent_text_locale,r.consent_policy_locale,r.consent_text from generate_series(1,201) n cross join lateral(select * from church_calendar_rsvps where occurrence_id='${i.occurrence}' limit 1) r;`);
  const page=await ok(await request(i,'/api/calendar?scope=attendees&occurrenceId='+i.occurrence));assert.equal(page.attendees.length,200);assert.ok(page.nextCursor);assert.ok(page.attendees.every(row=>!('token_hash' in row)&&!('id' in row)));
  const next=await ok(await request(i,'/api/calendar?scope=attendees&occurrenceId='+i.occurrence+'&cursor='+page.nextCursor));assert.ok(next.attendees.length>=3);assert.equal(next.nextCursor,null);assert.equal(new Set([...page.attendees,...next.attendees].map(r=>r.contact)).size,page.attendees.length+next.attendees.length);
  i.beforeRestart=await calendar(i);await stop(i);await start(i);assert.deepEqual(await calendar(i),i.beforeRestart);
  const published=await events(i);assert.equal((await settings(i,{closed:true,capacity:200})).status,409);assert.deepEqual(await events(i),published);
  const authorEmail='author-'+crypto.randomUUID()+'@example.invalid';await ok(await api(i,'/auth/v1/admin/users',json('POST',{email:authorEmail,password:i.password,email_confirm:true,app_metadata:{church_role:'author'}})));
  const author=await ok(await api(i,'/auth/v1/token?grant_type=password',json('POST',{email:authorEmail,password:i.password})));
  for(const token of [null,author.access_token])for(const path of ['/api/calendar?scope=editor','/api/calendar?scope=attendees&occurrenceId='+i.occurrence])assert.equal((await request(i,path,{},token)).status,403);
  const body=json('PUT',{id:i.event.id,revision:1,action:'update_published',event:{}});for(const token of [null,author.access_token])assert.equal((await request(i,'/api/calendar',body,token)).status,403);
  assert.equal((await api(i,'/rest/v1/rpc/update_church_calendar_published',json('POST',{p_id:i.event.id,p_revision:1,p_metadata:{},p_registration:{closed:true,capacity:null},p_actor:actor}),i.config.ANON_KEY)).status,401);
  assert.equal((await request(i,'/api/calendar?scope=attendees&occurrenceId='+i.occurrence+'&cursor=bad')).status,400);
 }
 const[a,b]=instances;await ok(await settings(a,{closed:true,capacity:null}));assert.equal((await events(b)).find(r=>r.id===b.event.id).draft.registrationClosed,false);
 assert.equal((await request(a,'/api/calendar?scope=attendees&occurrenceId='+a.occurrence,{},b.token)).status,403);
 for(const port of [55884,55984])assert.equal((await(await fetch('http://127.0.0.1:'+port+'/api/v1/messages')).json()).total,0);
 console.log('PASS: migration preservation, close/reopen/unlimited, last-seat/close/save races, low-limit rollback, exact dates/fields/consent preservation, old cancellation, five languages, paged private attendees, authorization, isolation and restart; empty mail.');
 if(process.env.REGISTRATION_BROWSER_CHECK==='1'){writeFileSync(directory+'/browser.json',JSON.stringify({email:a.email,password:a.password,event:a.event.id}),{mode:0o600});console.log('BROWSER READY');process.stdin.resume();await once(process.stdin,'data');process.stdin.pause();}
}finally{for(const i of instances)await stop(i);}

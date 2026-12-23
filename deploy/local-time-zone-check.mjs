import assert from 'node:assert/strict';
import { readFileSync, writeFileSync, copyFileSync } from 'node:fs';
import { spawn, spawnSync } from 'node:child_process';
import { once } from 'node:events';
import { setTimeout as delay } from 'node:timers/promises';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
const require=createRequire(import.meta.url),directory=process.env.LOCAL_TIME_ZONE_CHECK_DIR;
if(!directory?.startsWith('/tmp/community-time-zone-check.'))throw Error('Use a dedicated temporary local fixture.');
const instances=['a','b'].map((letter,index)=>{const config=JSON.parse(readFileSync(directory+(index?'/b':'')+'/status.json'));assert.equal(config.API_URL,'http://127.0.0.1:'+(55881+index*100));return {letter,config,base:'http://127.0.0.1:'+(43900+index),port:43900+index,token:'',child:null,secret:crypto.randomUUID()+crypto.randomUUID(),email:'owner-'+crypto.randomUUID()+'@example.invalid',password:'Local-'+crypto.randomUUID()+'-Aa1!'};});
const json=(method,body)=>({method,headers:{'content-type':'application/json'},body:JSON.stringify(body)});
const api=(i,path,init={},token=i.config.SERVICE_ROLE_KEY)=>fetch(i.config.API_URL+path,{...init,headers:{apikey:i.config.ANON_KEY,authorization:'Bearer '+token,...init.headers},signal:AbortSignal.timeout(15000)});
const request=(i,path,init={},token=i.token)=>fetch(i.base+path,{...init,headers:{origin:i.base,...(token?{authorization:'Bearer '+token}:{}),...init.headers},signal:AbortSignal.timeout(15000)});
async function start(i){let log='';i.child=spawn(process.execPath,[require.resolve('next/dist/bin/next'),'start','-H','127.0.0.1','-p',String(i.port)],{cwd:fileURLToPath(new URL('../',import.meta.url)),stdio:['ignore','pipe','pipe'],env:{...process.env,NEXT_TELEMETRY_DISABLED:'1',LOCAL_ONLY:'1',CHURCH_RSVP_ENABLED:i.rsvpOff?'':'1',SMTP_SETTINGS_KEY:'',RSVP_TRUST_PROXY_IP:'0',HOMEPAGE_IMAGE_CACHE_DIR:directory+'/'+i.letter+'/image-cache',PUBLIC_SITE_URL:i.base,SUPABASE_URL:i.config.API_URL,NEXT_PUBLIC_SUPABASE_URL:i.config.API_URL,SUPABASE_ANON_KEY:i.config.ANON_KEY,SUPABASE_SERVICE_ROLE_KEY:i.config.SERVICE_ROLE_KEY,SETUP_TOKEN:i.secret,EDITORIAL_EMAIL_2FA:'',ADMIN_EMAILS:'',CONTENT_AUTHOR_EMAILS:''}});i.child.stdout.on('data',c=>log+=c);i.child.stderr.on('data',c=>log+=c);for(let n=0;n<100;n++){if(i.child.exitCode!==null)throw Error(log);try{if(log.includes('Ready in')&&(await request(i,'/install',{},null)).ok)return;}catch{}await delay(200);}throw Error('Local app not ready');}
async function stop(i){if(i.child?.exitCode===null){i.child.kill('SIGTERM');await Promise.race([once(i.child,'exit'),delay(4000)]);}i.child=null;}
async function setup(i){const r=await request(i,'/api/setup',{...json('POST',{...(i.setupZone?{timeZone:i.setupZone}:{}),siteName:'Initial example '+i.letter,siteLanguages:['PL','UA','EN','DE','ES'],defaultLocale:i.letter==='a'?'EN':'DE',adminLocale:i.letter==='a'?'DE':'ES',email:i.email,password:i.password}),headers:{'content-type':'application/json','x-setup-token':i.secret}},null);assert.equal(r.status,200,await r.clone().text());const login=await request(i,'/api/auth/login',json('POST',{action:'start',email:i.email,password:i.password}),null);assert.equal(login.status,200);i.cookie=login.headers.getSetCookie().find(v=>v.startsWith('news_author_session=')).split(';')[0];i.token=(await login.json()).accessToken;}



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
function sql(i,text){const name='supabase_db_community-time-zone-'+directory.split('.').at(-1)+'-'+i.letter;const r=spawnSync('docker',['exec','-i',name,'psql','-U','postgres','-d','postgres','-v','ON_ERROR_STOP=1'],{input:text,encoding:'utf8'});assert.equal(r.status,0,r.stderr);}
const installation=i=>request(i,'/api/admin/installation').then(r=>ok(r));
async function changeZone(i,timeZone){const value=await installation(i);return ok(await request(i,'/api/admin/installation',json('PUT',{settings:{...value.settings,timeZone},revision:value.revision})));}
const rawBookings=i=>api(i,'/rest/v1/church_calendar_rsvps?select=*&order=id.asc').then(r=>ok(r));
async function calendarEvent(i,title,overrides={},action='publish'){
 const draft={...initialCalendarDraft,title,localStart:'2035-03-04T10:00',localEnd:'2035-03-04T11:00',rsvpEnabled:true,capacity:1,contentLocale:i.source,translations:Object.fromEntries(locales.filter(l=>l!==i.source).map(l=>[l,{title:title+' '+l,description:'Fictional '+l,location:'Fictional room'}])),...overrides};
 return ok(await request(i,'/api/calendar',json('PUT',{id:null,revision:0,action,event:draft})),'event');
}
const publicCalendar=i=>request(i,'/api/calendar',{},null).then(r=>ok(r,'occurrences'));
async function migrate(i){
 const d=directory+(i.letter==='b'?'/b':'');copyFileSync(new URL('../supabase/migrations/202612220024_time_zones.sql',import.meta.url),d+'/supabase/migrations/202612220024_time_zones.sql');
 const r=spawnSync('supabase',['migration','up','--local','--workdir',d],{encoding:'utf8'});assert.equal(r.status,0,r.stderr);
 for(let n=0;;n++){const r=await api(i,'/rest/v1/church_calendar_occurrences?select=time_zone&limit=1');if(r.status===200)break;assert.ok(n<40);await delay(100);}
}
try{
 const[a,b]=instances;
 await start(a);await setup(a);a.source='EN';a.policy=emptyPrivacy('EN');for(const lang of locales)a.policy.translations[lang]={title:'Fictional policy '+lang,body:'<p>Fictional timezone policy '+lang+'</p>'};await publish(a,a.policy);
 a.settings=emptyConsent('EN');a.settings.enabled=true;for(const lang of locales)a.settings.texts[lang]='Fictional consent '+lang;await consentSave(a,a.settings);
 const legacyDraft={...initialCalendarDraft,title:'Fictional legacy Warsaw',contentLocale:'EN',translations:{},localStart:'2035-03-04T10:00',localEnd:'2035-03-04T11:00',rsvpEnabled:true,capacity:10};
 const old=await ok(await api(a,'/rest/v1/rpc/save_church_calendar_event',json('POST',{p_id:null,p_revision:0,p_event:legacyDraft,p_occurrences:[{startsAt:'2035-03-04T09:00:00Z',endsAt:'2035-03-04T10:00:00Z'}],p_publish:true,p_actor:(await ok(await api(a,'/auth/v1/user',{},a.token))).id})));
 const [oldOccurrence]=await ok(await api(a,'/rest/v1/church_calendar_occurrences?select=*&event_id=eq.'+old.id));a.legacyId=oldOccurrence.id;
 const response=await book(a,a.legacyId,'legacy@example.invalid',proof(await view(a,'ES')));assert.equal(response.status,201);a.legacyCode=(await response.json()).cancelToken;
 const beforeBookings=await rawBookings(a),oldSettings=await installation(a);
 const beforeEvent=await ok(await api(a,'/rest/v1/church_calendar_events?select=*&id=eq.'+old.id));
 b.setupZone='Asia/Tokyo';b.source='DE';const pendingSettings={timeZone:b.setupZone,siteName:'Initial example b',siteLanguages:locales,defaultLocale:'DE',adminLocale:'ES'};
 await ok(await api(b,'/rest/v1/rpc/platform_setup_reserve',json('POST',{p_email:b.email,p_settings:pendingSettings})));
 const pendingBefore=await ok(await api(b,'/rest/v1/platform_installation?select=*'));
 await migrate(a);await migrate(b);
 assert.deepEqual(await rawBookings(a),beforeBookings);
 const [afterOccurrence]=await ok(await api(a,'/rest/v1/church_calendar_occurrences?select=*&id=eq.'+a.legacyId));const{time_zone,...unchanged}=afterOccurrence;assert.equal(time_zone,'Europe/Warsaw');assert.deepEqual(unchanged,oldOccurrence);
 const [afterEvent]=await ok(await api(a,'/rest/v1/church_calendar_events?select=*&id=eq.'+old.id));assert.equal(afterEvent.revision,beforeEvent[0].revision);assert.equal(afterEvent.draft.timeZone,'Europe/Warsaw');const{timeZone,...oldCopy}=afterEvent.draft;assert.deepEqual(oldCopy,beforeEvent[0].draft);
 assert.deepEqual(await ok(await api(b,'/rest/v1/platform_installation?select=*')),pendingBefore);
 const migratedSettings=await installation(a);assert.equal(migratedSettings.settings.timeZone,'Europe/Warsaw');assert.equal(migratedSettings.revision,oldSettings.revision+1);
 assert.equal((await request(a,'/api/admin/installation',json('PUT',{settings:oldSettings.settings,revision:oldSettings.revision}))).status,409);
 await start(b);await setup(b);assert.equal((await installation(b)).settings.timeZone,'Asia/Tokyo');
 await changeZone(a,'America/New_York');
 for(const i of instances){
  const expected=i.letter==='a'?'America/New_York':'Asia/Tokyo';
  const installed=await installation(i);assert.equal(installed.settings.timeZone,expected);
  assert.equal((await request(i,'/api/admin/installation',json('PUT',{settings:{...installed.settings,timeZone:'Not/AZone'},revision:installed.revision}))).status,400);
  const row=await calendarEvent(i,'Fictional pinned '+i.letter,{recurrence:'weekly',recurrenceCount:3});i.event=row;
  assert.equal(row.draft.timeZone,expected);
  const occurrences=(await publicCalendar(i)).filter(o=>o.eventId===row.id);i.occurrences=occurrences;
  assert.equal(occurrences.length,3);assert.ok(occurrences.every(o=>o.timeZone===expected));
  assert.equal(occurrences[0].startsAt,i.letter==='a'?'2035-03-04T15:00:00+00:00':'2035-03-04T01:00:00+00:00');
  assert.equal(occurrences[1].startsAt,i.letter==='a'?'2035-03-11T14:00:00+00:00':'2035-03-11T01:00:00+00:00');
  const missing=await request(i,'/api/calendar',json('PUT',{id:null,revision:0,action:'publish',event:{...row.draft,localStart:i.letter==='a'?'2035-03-11T02:30':'2035-02-30T10:00',localEnd:'2035-03-11T04:30'}}));assert.equal(missing.status,400);
  i.draft=await calendarEvent(i,'Fictional private draft '+i.letter,{},'draft');
  const settingsBefore=await installation(i);await changeZone(i,i.letter==='a'?'Europe/Berlin':'UTC');
  assert.deepEqual((await publicCalendar(i)).filter(o=>o.eventId===row.id),occurrences);
  const oldClientSettings={...settingsBefore.settings};delete oldClientSettings.timeZone;delete oldClientSettings.glassEnabled;
  const current=await installation(i);await ok(await request(i,'/api/admin/installation',json('PUT',{settings:oldClientSettings,revision:current.revision})));assert.equal((await installation(i)).settings.timeZone,i.letter==='a'?'Europe/Berlin':'UTC');
  const draftWithoutZone={...i.draft.draft};delete draftWithoutZone.timeZone;
  const publishedDraft=await ok(await request(i,'/api/calendar',json('PUT',{id:i.draft.id,revision:i.draft.revision,action:'publish',event:draftWithoutZone})),'event');assert.equal(publishedDraft.draft.timeZone,expected);
  const afterChange=await calendarEvent(i,'Fictional new default '+i.letter);assert.equal(afterChange.draft.timeZone,i.letter==='a'?'Europe/Berlin':'UTC');
  const metadata={title:row.draft.title+' updated',description:row.draft.description,location:row.draft.location,coverId:null,contentLocale:row.draft.contentLocale,translations:row.draft.translations};
  assert.equal((await request(i,'/api/calendar',json('PUT',{id:row.id,revision:row.revision,action:'update_published',event:{...metadata,timeZone:'UTC'}}))).status,400);
  await ok(await request(i,'/api/calendar',json('PUT',{id:row.id,revision:row.revision,action:'update_published',event:metadata})));
  const revised=(await publicCalendar(i)).filter(o=>o.eventId===row.id);for(let n=0;n<3;n++){assert.equal(revised[n].id,occurrences[n].id);assert.equal(revised[n].startsAt,occurrences[n].startsAt);assert.equal(revised[n].timeZone,expected);}
  const direct=await api(i,'/rest/v1/church_calendar_events?id=eq.'+row.id,json('PATCH',{draft:{...row.draft,timeZone:'UTC'}}));assert.equal(direct.status,400);
  const dateId=occurrences[0].id,consent=i.letter==='a'?proof(await view(i,'ES')):undefined;
  const race=await Promise.all([book(i,dateId,'race-one@example.invalid',consent),book(i,dateId,'race-two@example.invalid',consent)]);assert.deepEqual(race.map(r=>r.status).sort(),[201,409]);const winner=(await race.find(r=>r.status===201).json()).cancelToken;assert.equal((await cancel(i,winner)).status,'cancelled');
  for(const lang of locales){const p=i.letter==='a'?proof(await view(i,lang)):undefined;const r=await book(i,dateId,'locale-'+lang.toLowerCase()+'@example.invalid',p);assert.equal(r.status,201);assert.equal((await cancel(i,(await r.json()).cancelToken)).status,'cancelled');}
  const preserved=await publicCalendar(i);await stop(i);await start(i);assert.deepEqual(await publicCalendar(i),preserved);
 }
 assert.deepEqual((await publicCalendar(a)).find(o=>o.id===a.legacyId),{id:a.legacyId,eventId:oldOccurrence.event_id,title:oldOccurrence.title,description:oldOccurrence.description,location:oldOccurrence.location,startsAt:oldOccurrence.starts_at,endsAt:oldOccurrence.ends_at,rsvpEnabled:true,capacity:10,rsvpFields:{firstName:false,lastName:false,phone:false},coverId:null,contentLocale:'EN',translations:{},timeZone:'Europe/Warsaw'});
 assert.deepEqual((await rawBookings(a)).find(r=>r.contact==='legacy@example.invalid'),beforeBookings[0]);assert.equal((await cancel(a,a.legacyCode)).status,'cancelled');
 assert.equal((await installation(a)).settings.timeZone,'Europe/Berlin');assert.equal((await installation(b)).settings.timeZone,'UTC');
 assert.equal((await request(a,'/api/admin/installation',{},b.token)).status,403);assert.equal((await request(b,'/api/calendar?scope=attendees&occurrenceId='+a.legacyId,{},a.token)).status,403);
 for(const i of instances){assert.equal((await request(i,'/api/admin/installation',{},null)).status,403);const response=await api(i,'/rest/v1/platform_installation?select=*',{},i.config.ANON_KEY);assert.equal(response.status,401);}
 for(const port of [55884,55984])assert.equal((await(await fetch('http://127.0.0.1:'+port+'/api/v1/messages')).json()).total,0);
 console.log('PASS: timezone setup/resume/settings, legacy UTC/revisions/bookings/consent preservation, DST recurrence, pinned old/new drafts, five languages, last-seat/cancellation/rate limits, two-instance privacy and restart; empty local mail.');
 if(process.env.TIME_ZONE_BROWSER_CHECK==='1'){writeFileSync(directory+'/browser.json',JSON.stringify({email:a.email,password:a.password,event:a.event.id}),{mode:0o600});console.log('BROWSER READY');process.stdin.resume();await once(process.stdin,'data');process.stdin.pause();}
}finally{for(const i of instances)await stop(i);}

import assert from 'node:assert/strict';
import { readFileSync, writeFileSync, copyFileSync } from 'node:fs';
import { spawn, spawnSync } from 'node:child_process';
import { once } from 'node:events';
import { setTimeout as delay } from 'node:timers/promises';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
const require=createRequire(import.meta.url),directory=process.env.LOCAL_PARTICIPANT_CHECK_DIR;
if(!directory?.startsWith('/tmp/community-participant-check.'))throw Error('Use a dedicated temporary local fixture.');
const instances=['a','b'].map((letter,index)=>{const config=JSON.parse(readFileSync(directory+(index?'/b':'')+'/status.json'));assert.equal(config.API_URL,'http://127.0.0.1:'+(55881+index*100));return {letter,config,base:'http://127.0.0.1:'+(43900+index),port:43900+index,token:'',child:null,secret:crypto.randomUUID()+crypto.randomUUID(),email:'owner-'+crypto.randomUUID()+'@example.invalid',password:'Local-'+crypto.randomUUID()+'-Aa1!'};});
const json=(method,body)=>({method,headers:{'content-type':'application/json'},body:JSON.stringify(body)});
const api=(i,path,init={},token=i.config.SERVICE_ROLE_KEY)=>fetch(i.config.API_URL+path,{...init,headers:{apikey:i.config.ANON_KEY,authorization:'Bearer '+token,...init.headers},signal:AbortSignal.timeout(15000)});
const request=(i,path,init={},token=i.token)=>fetch(i.base+path,{...init,headers:{origin:i.base,...(token?{authorization:'Bearer '+token}:{}),...init.headers},signal:AbortSignal.timeout(15000)});
async function start(i){let log='';i.child=spawn(process.execPath,[require.resolve('next/dist/bin/next'),'start','-H','127.0.0.1','-p',String(i.port)],{cwd:fileURLToPath(new URL('../',import.meta.url)),stdio:['ignore','pipe','pipe'],env:{...process.env,NEXT_TELEMETRY_DISABLED:'1',LOCAL_ONLY:'1',CHURCH_RSVP_ENABLED:i.rsvpOff?'':'1',SMTP_SETTINGS_KEY:'',HOMEPAGE_IMAGE_CACHE_DIR:directory+'/'+i.letter+'/image-cache',PUBLIC_SITE_URL:i.base,SUPABASE_URL:i.config.API_URL,NEXT_PUBLIC_SUPABASE_URL:i.config.API_URL,SUPABASE_ANON_KEY:i.config.ANON_KEY,SUPABASE_SERVICE_ROLE_KEY:i.config.SERVICE_ROLE_KEY,SETUP_TOKEN:i.secret,EDITORIAL_EMAIL_2FA:'',ADMIN_EMAILS:'',CONTENT_AUTHOR_EMAILS:''}});i.child.stdout.on('data',c=>log+=c);i.child.stderr.on('data',c=>log+=c);for(let n=0;n<100;n++){if(i.child.exitCode!==null)throw Error(log);try{if(log.includes('Ready in')&&(await request(i,'/install',{},null)).ok)return;}catch{}await delay(200);}throw Error('Local app not ready');}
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
function sql(i,text){const name='supabase_db_community-participant-'+directory.split('.').at(-1)+'-'+i.letter;const r=spawnSync('docker',['exec','-i',name,'psql','-U','postgres','-d','postgres','-v','ON_ERROR_STOP=1'],{input:text,encoding:'utf8'});assert.equal(r.status,0,r.stderr);}
const data=(i,q='')=>request(i,'/api/participant-data'+q).then(r=>ok(r));
const retention=(i,days,revision)=>request(i,'/api/participant-data',json('PUT',{settings:{days},revision}));
const remove=(i,ids,revision,mode='selected')=>request(i,'/api/participant-data',json('DELETE',{ids,revision,mode,confirm:'delete'}));
try{
 for(const i of instances){
  await start(i);await setup(i);i.source=i.letter==='a'?'EN':'DE';i.policy=emptyPrivacy(i.source);
  for(const locale of locales)i.policy.translations[locale]={title:'Fictional policy '+locale,body:'<p>Fictional participant test '+i.letter+' '+locale+'</p>'};
  await publish(i,i.policy);i.settings=emptyConsent(i.source);i.settings.enabled=true;
  for(const locale of locales)i.settings.texts[locale]='Fictional data consent '+i.letter+' '+locale;
  await consentSave(i,i.settings);i.event=await event(i,30);i.smallEvent=await event(i,1);
  i.confirmed=proof(await view(i,'ES'));const booked=await book(i,i.event,'preserved-'+i.letter+'@example.invalid',i.confirmed);assert.equal(booked.status,201);i.preservedCode=(await booked.json()).cancelToken;
  const before=await attendees(i,i.event);
  const workdir=directory+(i.letter==='b'?'/b':'');copyFileSync(new URL('../supabase/migrations/202612220022_participant_data.sql',import.meta.url),workdir+'/supabase/migrations/202612220022_participant_data.sql');
  const migrated=spawnSync('supabase',['migration','up','--local','--workdir',workdir],{encoding:'utf8'});assert.equal(migrated.status,0,migrated.stderr);
  for(let n=0;;n++){const r=await request(i,'/api/participant-data');if(r.status===200)break;assert.ok(n<40);await delay(150);}
  assert.deepEqual(await attendees(i,i.event),before);
  let page=await data(i);assert.equal(page.retention.settings.days,null);assert.equal(page.records.length,1);i.preservedId=page.records[0].id;
  assert.equal(page.records[0].consent_text,i.settings.texts.ES);assert.equal(page.records[0].consent_policy_version,i.confirmed.policyVersion);
  i.old=crypto.randomUUID();i.recent=crypto.randomUUID();
  sql(i,`insert into church_calendar_occurrences(id,event_id,title,description,location,starts_at,ends_at,rsvp_enabled,capacity,rsvp_fields) select '${i.old}',event_id,'Fictional expired event','','',now()-interval '32 days',now()-interval '31 days',true,200,rsvp_fields from church_calendar_occurrences where id='${i.event}'; insert into church_calendar_occurrences(id,event_id,title,description,location,starts_at,ends_at,rsvp_enabled,capacity,rsvp_fields) select '${i.recent}',event_id,'Fictional recent event','','',now()-interval '30 days',now()-interval '29 days',true,200,rsvp_fields from church_calendar_occurrences where id='${i.event}'; insert into church_calendar_rsvps(occurrence_id,contact,token_hash,cancelled_at) select '${i.old}','expired-'||n||'@example.invalid',encode(extensions.digest('old-${i.letter}-'||n,'sha256'),'hex'),case when n%2=0 then now()-interval '30 days' end from generate_series(1,51)n; insert into church_calendar_rsvps(occurrence_id,contact,token_hash) values('${i.recent}','recent@example.invalid',repeat('f',64));`);
  assert.equal((await data(i,'?mode=expired')).records.length,0);
  const current=(await data(i)).retention;
  const saves=await Promise.all([retention(i,30,current.revision),retention(i,30,current.revision)]);assert.deepEqual(saves.map(r=>r.status).sort(),[200,409]);
  page=await data(i,'?mode=expired');assert.equal(page.records.length,50);assert.ok(page.nextCursor);assert.ok(page.records.every(r=>r.occurrence_id===i.old));
  const second=await data(i,'?mode=expired&cursor='+page.nextCursor);assert.equal(second.records.length,1);assert.equal(second.nextCursor,null);assert.equal(new Set([...page.records,...second.records].map(r=>r.id)).size,51);
  const download=await request(i,'/api/participant-data?export=1&occurrence='+i.event);assert.equal(download.status,200);assert.equal(download.headers.get('cache-control'),'private, no-store');assert.match(download.headers.get('content-disposition'),/attachment/);
  const exported=await download.json();assert.equal(exported.records.length,1);assert.equal(exported.records[0].id,i.preservedId);assert.equal(exported.policies[0].id,i.confirmed.policyVersion);assert.ok(exported.policies[0].document.translations.ES.body.includes(i.letter));assert.equal(exported.records[0].consent_text,i.settings.texts.ES);
  assert.ok(!JSON.stringify(exported).includes('token_hash'));assert.ok(!JSON.stringify(exported).includes(i.preservedCode));
  const revision=page.retention.revision;
  await ok(await retention(i,31,revision));assert.equal((await remove(i,[page.records[0].id],revision,'expired')).status,409);assert.equal((await data(i,'?occurrence='+i.old)).records.length,50);
  await ok(await retention(i,30,revision+1));page=await data(i,'?mode=expired');
  const recent=(await data(i,'?occurrence='+i.recent)).records[0];assert.equal((await remove(i,[recent.id],page.retention.revision,'expired')).status,409);
  const deleted=await ok(await remove(i,page.records.map(r=>r.id),page.retention.revision,'expired'));assert.equal(deleted.count,50);assert.equal((await data(i,'?mode=expired')).records.length,1);assert.equal((await attendees(i,i.event)).length,1);
  const remaining=await data(i,'?mode=expired');await ok(await remove(i,remaining.records.map(r=>r.id),remaining.retention.revision,'expired'));assert.equal((await data(i,'?mode=expired')).records.length,0);
  const bookedSmall=await book(i,i.smallEvent,'small@example.invalid',i.confirmed);assert.equal(bookedSmall.status,201);i.smallCode=(await bookedSmall.json()).cancelToken;
  const small=await data(i,'?occurrence='+i.smallEvent);const countBefore=await attendees(i,i.smallEvent);
  assert.equal((await remove(i,[small.records[0].id,crypto.randomUUID()],small.retention.revision)).status,409);assert.deepEqual(await attendees(i,i.smallEvent),countBefore);
  await ok(await remove(i,[small.records[0].id],small.retention.revision));assert.equal((await cancel(i,i.smallCode)).status,'not_found');assert.equal((await attendees(i,i.smallEvent)).length,0);
  const race=await Promise.all([book(i,i.smallEvent,'new-one@example.invalid',i.confirmed),book(i,i.smallEvent,'new-two@example.invalid',i.confirmed)]);assert.deepEqual(race.map(r=>r.status).sort(),[201,409]);assert.equal((await attendees(i,i.smallEvent)).length,1);
  const winner=race.find(r=>r.status===201),code=(await winner.json()).cancelToken;assert.equal((await cancel(i,code)).status,'cancelled');
  const cancelled=await data(i,'?occurrence='+i.smallEvent);assert.ok(cancelled.records[0].cancelled_at);assert.equal((await data(i,'?mode=expired&occurrence='+i.smallEvent)).records.length,0);
  await ok(await remove(i,[i.preservedId],cancelled.retention.revision));assert.equal((await cancel(i,i.preservedCode)).status,'not_found');assert.equal((await attendees(i,i.event)).length,0);
  const archive=await ok(await request(i,'/api/rsvp-consent?policyVersion='+i.confirmed.policyVersion),'policy');assert.equal(archive.id,i.confirmed.policyVersion);
  const beforeRestart=await data(i);await stop(i);await start(i);assert.deepEqual(await data(i),beforeRestart);
  const anonymous=await request(i,'/api/participant-data',{},null);assert.equal(anonymous.status,403);
  for(const method of ['PUT','DELETE'])assert.equal((await request(i,'/api/participant-data',json(method,{}),null)).status,403);
  for(const name of ['read_church_participant_data','delete_church_participant_data','save_church_rsvp_retention']){
   const args=name.startsWith('read')?{p_mode:'all',p_cursor:null,p_occurrence:null}:name.startsWith('delete')?{p_ids:[i.preservedId],p_mode:'selected',p_revision:0}:{p_days:30,p_revision:0,p_actor:i.preservedId};
   assert.equal((await api(i,'/rest/v1/rpc/'+name,json('POST',args),i.config.ANON_KEY)).status,401);
  }
  assert.equal((await api(i,'/rest/v1/church_rsvp_retention?select=*',{},i.config.ANON_KEY)).status,401);
  const email='author-'+crypto.randomUUID()+'@example.invalid',password='Fictional-'+crypto.randomUUID();await ok(await api(i,'/auth/v1/admin/users',json('POST',{email,password,email_confirm:true,app_metadata:{church_role:'author'}})));const author=(await ok(await api(i,'/auth/v1/token?grant_type=password',json('POST',{email,password}),i.config.ANON_KEY))).access_token;
  for(const q of ['','?export=1'])assert.equal((await request(i,'/api/participant-data'+q,{},author)).status,403);
  for(const method of ['PUT','DELETE'])assert.equal((await request(i,'/api/participant-data',json(method,{}),author)).status,403);
  const anonBefore=await data(i);assert.equal((await request(i,'/api/participant-data',{...json('DELETE',{}),headers:{origin:'https://other.invalid','content-type':'application/json'}})).status,403);assert.deepEqual(await data(i),anonBefore);
 }
 const[a,b]=instances;assert.equal((await request(a,'/api/participant-data',{},b.token)).status,403);
 const aPage=await data(a),bPage=await data(b);assert.ok(aPage.records.length);assert.equal((await remove(b,[aPage.records[0].id],bPage.retention.revision)).status,409);assert.deepEqual(await data(a),aPage);
 assert.equal((await data(b,'?occurrence='+a.event)).records.length,0);
 for(const port of [55884,55984])assert.equal((await(await fetch('http://127.0.0.1:'+port+'/api/v1/messages')).json()).total,0);
 console.log('PASS: participant migration preservation, default-off retention, deadlines, 51-row pagination, private exports with immutable consent, stale/atomic deletion, capacity/rebooking/cancellation, author/anonymous/RPC/foreign denial, two-instance isolation and restart; empty local mail.');
 if(process.env.PARTICIPANT_BROWSER_CHECK==='1'){writeFileSync(directory+'/browser.json',JSON.stringify({email:a.email,password:a.password}),{mode:0o600});console.log('BROWSER READY');process.stdin.resume();await once(process.stdin,'data');process.stdin.pause();}
}finally{for(const i of instances)await stop(i);}

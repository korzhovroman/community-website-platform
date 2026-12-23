import assert from 'node:assert/strict';
import { readFileSync, writeFileSync, copyFileSync } from 'node:fs';
import { spawn, spawnSync } from 'node:child_process';
import { once } from 'node:events';
import { setTimeout as delay } from 'node:timers/promises';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
const require=createRequire(import.meta.url),directory=process.env.LOCAL_CONSENT_CHECK_DIR;
if(!directory?.startsWith('/tmp/community-consent-check.'))throw Error('Use a dedicated temporary local fixture.');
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
function sql(i,text){const name='supabase_db_community-consent-'+directory.split('.').at(-1)+'-'+i.letter;const r=spawnSync('docker',['exec','-i',name,'psql','-U','postgres','-d','postgres','-v','ON_ERROR_STOP=1'],{input:text,encoding:'utf8'});assert.equal(r.status,0,r.stderr);}
try{
 for(const i of instances){
  await start(i);await setup(i);i.source=i.letter==='a'?'EN':'DE';
  i.policy=emptyPrivacy(i.source);for(const locale of locales)i.policy.translations[locale]={title:'Fictional policy '+locale,body:'<p>Fictional policy '+i.letter+' '+locale+' — local test only</p>'};
  if(i.letter==='a')await publish(i,i.policy);
  i.event=await event(i,30);i.legacyCode=randomBytes(32).toString('base64url');
  await ok(await api(i,'/rest/v1/rpc/register_church_calendar_rsvp_v2',json('POST',{p_occurrence:i.event,p_contact:'legacy-'+i.letter+'@example.invalid',p_token_hash:createHash('sha256').update(i.legacyCode).digest('hex'),p_details:{}})));
  const workdir=directory+(i.letter==='b'?'/b':'');copyFileSync(new URL('../supabase/migrations/202612220021_rsvp_consent.sql',import.meta.url),workdir+'/supabase/migrations/202612220021_rsvp_consent.sql');
  const migration=spawnSync('supabase',['migration','up','--local','--workdir',workdir],{encoding:'utf8'});writeFileSync(directory+'/migration-'+i.letter+'.log',migration.stdout+migration.stderr,{mode:0o600});assert.equal(migration.status,0,migration.stderr);
  for(let n=0;;n++){const ready=await api(i,'/rest/v1/rpc/register_church_calendar_rsvp_v3',json('POST',{p_occurrence:'00000000-0000-4000-8000-000000000000',p_contact:'readiness@example.invalid',p_token_hash:'c'.repeat(64),p_details:{},p_consent:null}));if(ready.status===200&&await ready.json()==='closed')break;assert.ok(n<30,'New consent RPC not ready after migration');await delay(150);}
  assert.equal((await state(i)).settings.enabled,false);assert.deepEqual(await view(i,'ES'),{required:false});assert.equal((await attendees(i,i.event))[0].consent,undefined);
  const settings=emptyConsent(i.source);settings.enabled=true;for(const locale of locales)settings.texts[locale]='Fictional consent '+i.letter+' '+locale+' — local test only';
  if(i.letter==='b'){assert.equal((await save(i,settings,0)).status,400);await publish(i,i.policy);}
  const invalid=structuredClone(settings);invalid.texts[i.source]='';assert.equal((await save(i,invalid,0)).status,400);
  let off=await book(i,i.event,'before-consent-'+i.letter+'@example.invalid');assert.equal(off.status,201,await off.clone().text());i.offCode=(await off.json()).cancelToken;
  i.settings=settings;await consentSave(i,settings);
  for(const locale of locales){const v=await view(i,locale);assert.equal(v.required,true);assert.equal(v.locale,locale);assert.equal(v.textLocale,locale);assert.equal(v.policyLocale,locale);assert.equal(v.text,settings.texts[locale]);}
  let v=await view(i,'ES');i.oldVersion=v.policyVersion;
  const missing=await book(i,i.event,'missing-'+i.letter+'@example.invalid');assert.equal(missing.status,409);assert.equal((await missing.json()).status,'consent_required');
  let denied=await api(i,'/rest/v1/rpc/register_church_calendar_rsvp_v2',json('POST',{p_occurrence:i.event,p_contact:'bypass-'+i.letter+'@example.invalid',p_token_hash:'a'.repeat(64),p_details:{}}));assert.equal(await denied.json(),'consent_required');const legacy=await api(i,'/rest/v1/rpc/register_church_calendar_rsvp',json('POST',{p_occurrence:i.event,p_contact:'legacy-bypass-'+i.letter+'@example.invalid',p_token_hash:'d'.repeat(64)}));assert.equal(await legacy.json(),'consent_required');
  for(const patch of [{accepted:false},{confirmedAt:'2000-01-01'},{text:'Invented'}])assert.equal((await book(i,i.event,'bad-'+i.letter+'@example.invalid',{...proof(v),...patch})).status,400);
  i.codes=[];const before=Date.now();
  for(const locale of locales){const value=await view(i,locale),r=await book(i,i.event,'consent-'+i.letter+'-'+locale.toLowerCase()+'@example.invalid',proof(value));assert.equal(r.status,201,await r.clone().text());i.codes.push((await r.json()).cancelToken);}
  const rows=await attendees(i,i.event);for(const locale of locales){const item=rows.find(p=>p.contact==='consent-'+i.letter+'-'+locale.toLowerCase()+'@example.invalid');assert.equal(item.consent.policyVersion,i.oldVersion);assert.equal(item.consent.text,settings.texts[locale]);assert.equal(item.consent.locale,locale);assert.ok(Date.parse(item.consent.confirmedAt)>=before-1000&&Date.parse(item.consent.confirmedAt)<=Date.now()+1000);}
  const old=rows.find(p=>p.contact==='consent-'+i.letter+'-es@example.invalid');
  i.policy.translations.EN.body='<p>Fictional revised policy '+i.letter+'</p>';await publish(i,i.policy,'draft');assert.equal((await view(i,'ES')).policyVersion,i.oldVersion);
  await publish(i,i.policy);assert.notEqual((await view(i,'ES')).policyVersion,i.oldVersion);const stalePolicy=await book(i,i.event,'stale-policy-'+i.letter+'@example.invalid',proof(v));assert.equal(stalePolicy.status,409);assert.equal((await stalePolicy.json()).status,'consent_changed');
  const archived=await ok(await request(i,'/api/rsvp-consent?policyVersion='+i.oldVersion),'policy');assert.ok(archived.document.translations.EN.body.includes('Fictional policy '+i.letter+' EN'));
  const immutable=await api(i,'/rest/v1/church_privacy_versions?id=eq.'+i.oldVersion,json('PATCH',{document:archived.document}));assert.equal(immutable.status,403);assert.equal((await immutable.json()).code,'42501');
  const currentProof=proof(await view(i,'ES'));settings.texts.ES+=' changed';await consentSave(i,settings);const staleLabel=await book(i,i.event,'stale-label-'+i.letter+'@example.invalid',currentProof);assert.equal(staleLabel.status,409);assert.equal((await staleLabel.json()).status,'consent_changed');
  assert.deepEqual((await attendees(i,i.event)).find(p=>p.contact===old.contact).consent,old.consent);
  const raceEvent=await event(i,1),p=proof(await view(i,'ES'));const race=await Promise.all([book(i,raceEvent,'race-one-'+i.letter+'@example.invalid',p),book(i,raceEvent,'race-two-'+i.letter+'@example.invalid',p)]);assert.deepEqual(race.map(r=>r.status).sort(),[201,409]);assert.equal((await attendees(i,raceEvent)).length,1);
  const revision=await state(i),races=await Promise.all([save(i,settings,revision.revision),save(i,settings,revision.revision)]);assert.deepEqual(races.map(r=>r.status).sort(),[200,409]);
  sql(i,'revoke select on public.church_rsvp_consent from service_role;');
  try{assert.equal((await request(i,'/api/rsvp-consent?lang=EN',{},null)).status,503);assert.equal((await cancel(i,i.legacyCode)).status,'cancelled');assert.equal((await book(i,i.event,'unavailable-'+i.letter+'@example.invalid',proof(v))).status,503);}finally{sql(i,'grant select on public.church_rsvp_consent to service_role;');}
  const disabled={...settings,enabled:false};await consentSave(i,disabled);assert.equal((await cancel(i,i.offCode)).status,'cancelled');const noProof=await book(i,i.event,'disabled-setting-'+i.letter+'@example.invalid');assert.equal(noProof.status,201);assert.equal((await attendees(i,i.event)).find(p=>p.contact==='disabled-setting-'+i.letter+'@example.invalid').consent,undefined);assert.equal((await cancel(i,(await noProof.json()).cancelToken)).status,'cancelled');
  await consentSave(i,settings);
  for(const table of ['church_rsvp_consent','church_privacy_versions','church_calendar_rsvps']){const r=await api(i,'/rest/v1/'+table+'?select=*',{},i.config.ANON_KEY);assert.equal(r.status,401);assert.equal((await r.json()).code,'42501');}
  assert.equal((await request(i,'/api/rsvp-consent?scope=editor',{},null)).status,403);assert.equal((await request(i,'/api/rsvp-consent?policyVersion='+i.oldVersion,{},null)).status,403);
 }
 const[a,b]=instances;assert.equal((await request(a,'/api/rsvp-consent?scope=editor',{},b.token)).status,403);assert.equal((await request(b,'/api/rsvp-consent?policyVersion='+a.oldVersion)).status,404);assert.equal((await book(b,b.event,'other-proof@example.invalid',proof(await view(a,'ES')))).status,409);
 // Both sources fall back to EN, while the interface remains German.
 const fallbackSettings={...a.settings,texts:{...a.settings.texts,ES:''}};await consentSave(a,fallbackSettings);const fallbackPolicy=structuredClone(a.policy);fallbackPolicy.translations.ES={title:'',body:''};await publish(a,fallbackPolicy);const fallback=await view(a,'ES');assert.equal(fallback.textLocale,'EN');assert.equal(fallback.policyLocale,'EN');const response=await book(a,a.event,'fallback@example.invalid',proof(fallback));assert.equal(response.status,201);assert.equal((await cancel(a,(await response.json()).cancelToken)).status,'cancelled');await consentSave(a,a.settings);await publish(a,a.policy);
 const email='author-'+crypto.randomUUID()+'@example.invalid',password='Local-'+crypto.randomUUID();await ok(await api(a,'/auth/v1/admin/users',json('POST',{email,password,email_confirm:true,app_metadata:{church_role:'author'}})));const authorLogin=await api(a,'/auth/v1/token?grant_type=password',json('POST',{email,password}),a.config.ANON_KEY);const author=(await authorLogin.json()).access_token;assert.ok(author);assert.equal((await request(a,'/api/rsvp-consent?scope=editor',{},author)).status,403);assert.equal((await request(a,'/api/rsvp-consent?policyVersion='+a.oldVersion,{},author)).status,403);
 const evidence=await attendees(a,a.event);await stop(a);a.rsvpOff=true;await start(a);assert.deepEqual(await attendees(a,a.event),evidence);assert.equal((await book(a,a.event,'flag-off@example.invalid',proof(await view(a,'EN')))).status,503);assert.equal((await cancel(a,a.codes[0])).status,'cancelled');await stop(a);a.rsvpOff=false;await start(a);
 for(const port of [55884,55984])assert.equal((await(await fetch('http://127.0.0.1:'+port+'/api/v1/messages')).json()).total,0);
 console.log('PASS: migration preserves old policy/bookings; five languages; explicit consent; immutable policy/text/time evidence; stale policy/settings rejected; old RPC cannot bypass; last-seat race; cancellation with consent unavailable/off; isolation, restart and empty local mail.');
 if(process.env.CONSENT_BROWSER_CHECK==='1'){writeFileSync(directory+'/browser.json',JSON.stringify({email:a.email,password:a.password}),{mode:0o600});console.log('BROWSER READY');process.stdin.resume();await once(process.stdin,'data');process.stdin.pause();}
}finally{for(const i of instances)await stop(i);}

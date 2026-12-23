import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { spawn,spawnSync } from 'node:child_process';
import { once } from 'node:events';
import { setTimeout as delay } from 'node:timers/promises';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
const require=createRequire(import.meta.url),directory=process.env.LOCAL_CALENDAR_LANGUAGE_CHECK_DIR;
if(!directory?.startsWith('/tmp/community-calendar-language-check.'))throw Error('Use a dedicated temporary local fixture.');
const instances=['a','b'].map((letter,index)=>{const config=JSON.parse(readFileSync(directory+(index?'/b':'')+'/status.json'));assert.equal(config.API_URL,'http://127.0.0.1:'+(55881+index*100));return {letter,config,base:'http://127.0.0.1:'+(43900+index),port:43900+index,token:'',child:null,secret:crypto.randomUUID()+crypto.randomUUID(),email:'owner-'+crypto.randomUUID()+'@example.invalid',password:'Local-'+crypto.randomUUID()+'-Aa1!'};});
const json=(method,body)=>({method,headers:{'content-type':'application/json'},body:JSON.stringify(body)});
const api=(i,path,init={},token=i.config.SERVICE_ROLE_KEY)=>fetch(i.config.API_URL+path,{...init,headers:{apikey:i.config.ANON_KEY,authorization:'Bearer '+token,...init.headers},signal:AbortSignal.timeout(15000)});
const request=(i,path,init={},token=i.token)=>fetch(i.base+path,{...init,headers:{origin:i.base,...(token?{authorization:'Bearer '+token}:{}),...init.headers},signal:AbortSignal.timeout(15000)});
async function start(i){let log='';i.child=spawn(process.execPath,[require.resolve('next/dist/bin/next'),'start','-H','127.0.0.1','-p',String(i.port)],{cwd:fileURLToPath(new URL('../',import.meta.url)),stdio:['ignore','pipe','pipe'],env:{...process.env,NEXT_TELEMETRY_DISABLED:'1',LOCAL_ONLY:'1',CHURCH_RSVP_ENABLED:i.rsvp??'1',SMTP_SETTINGS_KEY:'',HOMEPAGE_IMAGE_CACHE_DIR:directory+'/'+i.letter+'/image-cache',PUBLIC_SITE_URL:i.base,SUPABASE_URL:i.config.API_URL,NEXT_PUBLIC_SUPABASE_URL:i.config.API_URL,SUPABASE_ANON_KEY:i.config.ANON_KEY,SUPABASE_SERVICE_ROLE_KEY:i.config.SERVICE_ROLE_KEY,SETUP_TOKEN:i.secret,EDITORIAL_EMAIL_2FA:'',ADMIN_EMAILS:'',CONTENT_AUTHOR_EMAILS:''}});i.child.stdout.on('data',c=>log+=c);i.child.stderr.on('data',c=>log+=c);for(let n=0;n<100;n++){if(i.child.exitCode!==null)throw Error(log);try{if(log.includes('Ready in')&&(await request(i,'/install',{},null)).ok)return;}catch{}await delay(200);}throw Error('Local app not ready');}
async function stop(i){if(i.child?.exitCode===null){i.child.kill('SIGTERM');await Promise.race([once(i.child,'exit'),delay(4000)]);}i.child=null;}
async function setup(i){const r=await request(i,'/api/setup',{...json('POST',{siteName:'Initial example '+i.letter,siteLanguages:['PL','UA','EN','DE','ES'],defaultLocale:i.letter==='a'?'EN':'DE',adminLocale:i.letter==='a'?'DE':'ES',email:i.email,password:i.password}),headers:{'content-type':'application/json','x-setup-token':i.secret}},null);assert.equal(r.status,200,await r.clone().text());const login=await request(i,'/api/auth/login',json('POST',{action:'start',email:i.email,password:i.password}),null);assert.equal(login.status,200);i.cookie=login.headers.getSetCookie().find(v=>v.startsWith('news_author_session=')).split(';')[0];i.token=(await login.json()).accessToken;}

const [a,b]=instances;
const ok=async(response,key)=>{assert.equal(response.status,200,await response.clone().text());const value=await response.json();return key?value[key]:value;};
const put=(i,event,id=null,revision=0,action='draft')=>request(i,'/api/calendar',json('PUT',{event,id,revision,action}));
const occurrences=async i=>(await ok(await request(i,'/api/calendar',{},null))).occurrences;
const attendees=async(i,id)=>ok(await request(i,'/api/calendar?scope=attendees&occurrenceId='+id),'attendees');
const rsvp=(i,body)=>request(i,'/api/event-rsvp',json('POST',body),null);
const register=(i,id,contact,details={})=>rsvp(i,{action:'register',occurrenceId:id,contact,details});
const cancel=(i,token)=>rsvp(i,{action:'cancel',token});
try{
 for(const i of instances){await start(i);await setup(i);}

 // Build valid pre-migration snapshots and a private historical booking.
 for(const i of instances){
  const legacy={title:'LEGACY '+i.letter,description:'Original text',location:'Original room',localStart:'2020-06-03T11:00',localEnd:'2020-06-03T12:00',recurrence:'none',recurrenceCount:1,rsvpEnabled:true,capacity:1,rsvpFields:{firstName:false,lastName:false,phone:false},coverId:null};
  let r=await api(i,'/rest/v1/church_calendar_events',{...json('POST',{draft:legacy,revision:7,published_at:'2020-01-01T00:00:00Z'}),headers:{'content-type':'application/json',prefer:'return=representation'}});assert.equal(r.status,201);const [row]=await r.json();
  r=await api(i,'/rest/v1/church_calendar_occurrences',{...json('POST',{event_id:row.id,title:legacy.title,description:legacy.description,location:legacy.location,starts_at:'2020-06-03T09:00:00Z',ends_at:'2020-06-03T10:00:00Z',rsvp_enabled:true,capacity:1}),headers:{'content-type':'application/json',prefer:'return=representation'}});assert.equal(r.status,201);const [occ]=await r.json();
  r=await api(i,'/rest/v1/church_calendar_rsvps',json('POST',{occurrence_id:occ.id,contact:'historical@example.invalid',token_hash:'0'.repeat(64)}));assert.equal(r.status,201);
  const config=readFileSync(directory+(i.letter==='b'?'/b':'')+'/supabase/config.toml','utf8'),project=config.match(/project_id = "([^"]+)"/)[1];assert.match(project,/^calendar-languages-[a-z0-9]+-[ab]$/);
  const applied=spawnSync('docker',['exec','-i','supabase_db_'+project,'psql','-U','postgres','-d','postgres','-v','ON_ERROR_STOP=1'],{input:readFileSync(new URL('../supabase/migrations/202612220018_calendar_languages.sql',import.meta.url)),encoding:'utf8'});assert.equal(applied.status,0,applied.stderr);
  const [migrated]=await(await api(i,'/rest/v1/church_calendar_events?id=eq.'+row.id)).json();assert.equal(migrated.revision,7);assert.equal(migrated.published_at,row.published_at);for(const key of Object.keys(legacy))assert.deepEqual(migrated.draft[key],legacy[key]);assert.equal(migrated.draft.contentLocale,i.letter==='a'?'EN':'DE');
  const [snapshot]=await(await api(i,'/rest/v1/church_calendar_occurrences?id=eq.'+occ.id)).json();for(const key of Object.keys(occ))assert.deepEqual(snapshot[key],occ[key]);assert.equal(snapshot.content_locale,i.letter==='a'?'EN':'DE');
  assert.equal((await(await api(i,'/rest/v1/church_calendar_rsvps?occurrence_id=eq.'+occ.id)).json()).length,1);
 }
 assert.equal((await occurrences(a)).length,0);assert.equal((await occurrences(b)).length,0);
 const authorEmail='author-'+crypto.randomUUID()+'@example.invalid';let response=await api(a,'/auth/v1/admin/users',json('POST',{email:authorEmail,password:a.password,email_confirm:true,app_metadata:{church_role:'author'}}));assert.equal(response.status,200);
 response=await api(a,'/auth/v1/token?grant_type=password',json('POST',{email:authorEmail,password:a.password}),a.config.ANON_KEY);const author=(await response.json()).access_token;assert.ok(author);
 for(const scope of ['editor','attendees&occurrenceId=00000000-0000-4000-8000-000000000001'])for(const token of [null,author,b.token])assert.equal((await request(a,'/api/calendar?scope='+scope,{},token)).status,403);
 for(const table of ['church_calendar_events','church_calendar_occurrences','church_calendar_rsvps'])for(const token of [a.config.ANON_KEY,author])assert.ok(!(await api(a,'/rest/v1/'+table+'?select=*',{},token)).ok);
 const event={title:'EXAMPLE CALENDAR SERIES',description:'Fictional local calendar entry',location:'Example room',localStart:'2035-06-03T11:00',localEnd:'2035-06-03T12:00',recurrence:'weekly',recurrenceCount:2,rsvpEnabled:true,capacity:1,rsvpFields:{firstName:true,lastName:false,phone:true},coverId:null};
 assert.equal((await request(a,'/api/calendar',json('PUT',{event,id:null,revision:0,action:'publish'}),author)).status,403);
 assert.equal((await request(a,'/api/calendar',{...json('PUT',{event,id:null,revision:0,action:'publish'}),headers:{'content-type':'application/json',origin:b.base}})).status,403);
 const png=readFileSync(new URL('../public/images/logo.png',import.meta.url));
 const upload=(token=a.token,bytes=png,type='image/png')=>{const form=new FormData();form.set('file',new Blob([bytes],{type}),'fictional-calendar.png');form.set('rightsConfirmed','true');return request(a,'/api/calendar-cover',{method:'POST',body:form},token);};
 assert.equal((await upload(author)).status,403);assert.equal((await upload(a.token,Buffer.from('<svg></svg>'),'image/svg+xml')).status,400);
 response=await upload();assert.equal(response.status,201,await response.clone().text());const cover=await response.json();event.coverId=cover.coverId;
 assert.equal((await request(a,cover.url,{},null)).status,404);assert.equal((await request(a,cover.url,{},author)).status,404);assert.equal((await request(a,cover.url)).status,200);assert.equal((await request(b,cover.url,{},null)).status,404);assert.equal((await put(b,event)).status,400);
 let row=await ok(await put(a,event),'event');assert.equal(row.publishedAt,null);assert.equal((await occurrences(a)).length,0);assert.equal((await ok(await request(a,'/api/calendar?scope=editor'),'events'))[0].draft.title,event.title);
 const race=await Promise.all([put(a,event,row.id,row.revision,'publish'),put(a,event,row.id,row.revision,'publish')]);assert.deepEqual(race.map(r=>r.status).sort(),[200,409]);row=(await ok(await request(a,'/api/calendar?scope=editor'),'events')).find(r=>r.id===row.id);
 const entries=await occurrences(a);assert.equal(entries.length,2);assert.equal((await occurrences(b)).length,0);const [one,two]=entries;assert.equal(one.capacity,1);assert.deepEqual(one.rsvpFields,event.rsvpFields);
 response=await request(a,cover.url,{},null);assert.equal(response.status,200);const etag=response.headers.get('etag');assert.ok(etag);assert.equal((await request(a,cover.url,{headers:{'if-none-match':etag}},null)).status,304);
 assert.ok(!(await api(a,'/storage/v1/object/public/event-media/calendar-covers/'+cover.coverId+'.webp',{},a.config.ANON_KEY)).ok);assert.ok(!(await api(a,'/storage/v1/object/authenticated/event-media/calendar-covers/'+cover.coverId+'.webp',{},author)).ok);
 assert.equal((await register(a,one.id,'missing@example.invalid')).status,400);assert.equal((await register(a,one.id,'extra@example.invalid',{firstName:'Example',phone:'+48000000101',lastName:'Unselected'})).status,400);assert.equal((await attendees(a,one.id)).length,0);
 const registrations=await Promise.all(['one@example.invalid','two@example.invalid'].map(contact=>register(a,one.id,contact,{firstName:'Example',phone:'+48 (000) 000-101'})));assert.deepEqual(registrations.map(r=>r.status).sort(),[201,409]);const winner=registrations.findIndex(r=>r.status===201),contact=['one@example.invalid','two@example.invalid'][winner],winnerBody=await registrations[winner].json();assert.ok(winnerBody.cancelToken);assert.match(winnerBody.cancelToken,/^[A-Za-z0-9_-]{43}$/);
 response=await register(a,one.id,contact.toUpperCase(),{firstName:'Example',phone:'+48000000101'});assert.equal(response.status,409);assert.equal((await response.json()).status,'unavailable');
 const samePerson=await register(a,two.id,contact,{firstName:'Example',phone:'+48000000101'});assert.equal(samePerson.status,201);const secondToken=(await samePerson.json()).cancelToken;
 const list=await attendees(a,one.id);assert.equal(list.length,1);assert.equal(list[0].contact,contact);assert.equal(list[0].phone,'+48000000101');assert.equal(list[0].lastName,undefined);assert.equal(list[0].token_hash,undefined);
 for(const lang of ['pl','uk','en','de','es'])assert.equal((await request(a,'/'+lang+'/wydarzenia',{},null)).status,200);
 const publicJson=JSON.stringify(await ok(await request(a,'/api/calendar',{},null)));for(const secret of [contact,winnerBody.cancelToken,'token_hash','first_name'])assert.ok(!publicJson.includes(secret),secret);
 // rsvpFields may include the word phone, but never participant values or rows.
 const stored=await (await api(a,'/rest/v1/church_calendar_rsvps?select=*')).json();assert.equal(stored.length,3);assert.ok(stored.every(r=>r.last_name===null&&r.token_hash!==winnerBody.cancelToken));
 const metadata={title:'UPDATED EXAMPLE SERIES',description:'Updated fictional description',location:'Example room B',coverId:cover.coverId};
 assert.equal((await put(a,{...metadata,capacity:10},row.id,row.revision,'update_published')).status,400);
 const metaRace=await Promise.all([put(a,metadata,row.id,row.revision,'update_published'),put(a,metadata,row.id,row.revision,'update_published')]);assert.deepEqual(metaRace.map(r=>r.status).sort(),[200,409]);row=(await ok(await request(a,'/api/calendar?scope=editor'),'events')).find(r=>r.id===row.id);
 const updated=await occurrences(a);assert.ok(updated.every(r=>r.title===metadata.title));for(let n=0;n<2;n++){for(const key of ['id','startsAt','endsAt','capacity','rsvpFields'])assert.deepEqual(updated[n][key],entries[n][key]);}assert.equal((await attendees(a,one.id)).length,1);assert.equal((await attendees(a,two.id)).length,1);
 assert.equal((await put(a,event,row.id,row.revision,'draft')).status,409,'published schedule/form cannot be rewritten');
 const free={...event,title:'EXAMPLE FREE EVENT',recurrence:'none',recurrenceCount:1,rsvpEnabled:false,capacity:null,rsvpFields:{firstName:false,lastName:false,phone:false}};const shared=await ok(await put(a,free,null,0,'publish'),'event');
 row=await ok(await put(a,{...metadata,coverId:null},row.id,row.revision,'update_published'),'event');assert.equal((await request(a,cover.url,{},null)).status,200);
 await ok(await put(a,{title:free.title,description:free.description,location:free.location,coverId:null},shared.id,shared.revision,'update_published'));assert.equal((await request(a,cover.url,{headers:{'if-none-match':etag}},null)).status,404);
 const freeOccurrence=(await occurrences(a)).find(r=>r.eventId===shared.id);assert.equal((await register(a,freeOccurrence.id,'free@example.invalid')).status,409);
 assert.equal((await cancel(b,winnerBody.cancelToken).then(r=>r.json())).status,'not_found','foreign instance cannot use cancellation code');
 const cancellations=await Promise.all([cancel(a,winnerBody.cancelToken),cancel(a,winnerBody.cancelToken)]);assert.deepEqual((await Promise.all(cancellations.map(r=>r.json()))).map(r=>r.status).sort(),['cancelled','not_found']);assert.equal((await attendees(a,one.id)).length,0);assert.equal((await attendees(a,two.id)).length,1);
 response=await register(a,one.id,'replacement@example.invalid',{firstName:'Replacement',phone:'+48000000102'});assert.equal(response.status,201);const replacementToken=(await response.json()).cancelToken;
 await stop(a);a.rsvp='0';await start(a);assert.equal((await ok(await request(a,'/api/calendar',{},null))).rsvpAvailable,false);assert.equal((await register(a,one.id,'disabled@example.invalid',{firstName:'Example',phone:'+48000000103'})).status,503);assert.equal((await cancel(a,replacementToken).then(r=>r.json())).status,'cancelled');assert.equal((await attendees(a,two.id)).length,1,'participants survive restart');assert.equal((await cancel(a,secondToken).then(r=>r.json())).status,'cancelled');
 const boxes=await Promise.all([55884,55984].map(async port=>(await (await fetch('http://127.0.0.1:'+port+'/api/v1/messages')).json()).total));assert.deepEqual(boxes,[0,0]);
 await stop(a);a.rsvp='1';await start(a);
 const legacyId=crypto.randomUUID();
 const legacy={id:legacyId,slug:'example-legacy-event',status:'Opublikowane',audience:'publiczne',featured:true,archived:false,startsAt:'2035-09-02T09:00:00.000Z',endsAt:'2035-09-02T10:00:00.000Z',locationName:'Example room',address:'Example street',recurrence:'none',recurrenceCount:1,imageUrl:'',imageCredit:'',imageRightsConfirmed:false,registrationEnabled:false,registrationUrl:'',translations:Object.fromEntries(['PL','UA','EN','DE','ES'].map(locale=>[locale,{title:'EXAMPLE LEGACY EVENT',summary:'Fictional existing editorial content',description:'<p>Fictional description</p>',imageAlt:'',status:'gotowe'}]))};
 const countBefore=(await occurrences(a)).length;
 response=await request(a,'/api/events',json('PUT',legacy),author);assert.equal(response.status,200,await response.clone().text());
 const legacyItems=(await ok(await request(a,'/api/events',{},null))).items;assert.ok(legacyItems.some(item=>item.id===legacyId));assert.equal((await occurrences(a)).length,countBefore,'legacy publication does not modify new calendar occurrences');
 assert.equal((await request(a,'/en/wydarzenia/example-legacy-event',{},null)).status,200);assert.equal((await request(a,'/api/events/'+legacyId+'/ics?lang=EN',{},null)).status,200);

 const {loadServer}=await import('./load-server.mjs');const {resolveCalendarCopy}=loadServer(new URL('../app/calendar/model.ts',import.meta.url));
 const translated={...event,coverId:null,title:'SOURCE EN',contentLocale:'EN',translations:Object.fromEntries(['PL','UA','DE','ES'].map(l=>[l,{title:'TITLE '+l,description:'DESCRIPTION '+l,location:'VENUE '+l}]))};
 let multi=await ok(await put(a,translated),'event');assert.ok(!(await occurrences(a)).some(o=>o.eventId===multi.id));assert.deepEqual(multi.draft.translations,translated.translations);
 multi=await ok(await put(a,translated,multi.id,multi.revision,'publish'),'event');let items=(await occurrences(a)).filter(o=>o.eventId===multi.id);assert.equal(items.length,2);
 for(const l of ['PL','UA','EN','DE','ES']){const resolved=resolveCalendarCopy(items[0],l,'EN');assert.equal(resolved.locale,l);assert.equal(resolved.copy.title,l==='EN'?'SOURCE EN':'TITLE '+l);}
 assert.ok(!(await occurrences(b)).some(o=>o.eventId===multi.id));
 let booking=await register(a,items[0].id,'language@example.invalid',{firstName:'Example',phone:'+48000000101'});assert.equal(booking.status,201);const languageToken=(await booking.json()).cancelToken;
 const meta={title:translated.title,description:translated.description,location:translated.location,coverId:null,contentLocale:'EN',translations:structuredClone(translated.translations)};meta.translations.DE.title='UPDATED DE';
 const conflict=await Promise.all([put(a,meta,multi.id,multi.revision,'update_published'),put(a,meta,multi.id,multi.revision,'update_published')]);assert.deepEqual(conflict.map(r=>r.status).sort(),[200,409]);multi=(await ok(await request(a,'/api/calendar?scope=editor'),'events')).find(r=>r.id===multi.id);
 const current=(await occurrences(a)).filter(o=>o.eventId===multi.id);for(let n=0;n<items.length;n++)for(const key of ['id','startsAt','endsAt','capacity','rsvpFields','coverId'])assert.deepEqual(current[n][key],items[n][key]);assert.equal(current[0].translations.DE.title,'UPDATED DE');assert.equal((await attendees(a,items[0].id)).length,1);
 const {translations,...stale}=meta;assert.equal((await put(a,stale,multi.id,multi.revision,'update_published')).status,409);assert.equal((await put(a,{...meta,contentLocale:'DE'},multi.id,multi.revision,'update_published')).status,400);
 assert.equal((await put(a,{...meta,translations:{ES:{title:'Invalid',description:'',location:'',capacity:8}}},multi.id,multi.revision,'update_published')).status,400);
 delete meta.translations.ES;multi=await ok(await put(a,meta,multi.id,multi.revision,'update_published'),'event');
 let settings=await ok(await request(a,'/api/admin/installation'));await ok(await request(a,'/api/admin/installation',json('PUT',{revision:settings.revision,settings:{...settings.settings,defaultLocale:'DE',siteLanguages:['EN','DE','ES']}})));
 const fallback=(await occurrences(a)).find(o=>o.eventId===multi.id);assert.equal(fallback.contentLocale,'EN');assert.equal(resolveCalendarCopy(fallback,'ES','DE').locale,'DE');assert.ok(fallback.translations.PL);
 await stop(a);await start(a);assert.equal((await attendees(a,items[0].id)).length,1);assert.equal((await cancel(b,languageToken).then(r=>r.json())).status,'not_found');assert.equal((await cancel(a,languageToken).then(r=>r.json())).status,'cancelled');
 settings=await ok(await request(a,'/api/admin/installation'));await ok(await request(a,'/api/admin/installation',json('PUT',{revision:settings.revision,settings:{...settings.settings,siteLanguages:['PL','UA','EN','DE','ES']}})));
 console.log('PASS: migration preserves old drafts, occurrences, revisions and registrations; five language copies, private drafts, atomic updates, stale/invalid translations rejected, source preserved after default change, fallback, hidden-language content retained, two-instance isolation and cancellation after restart.');
 console.log('PASS: real local Auth/Postgres/Storage; two instances; admin-only drafts/attendees; RLS/CSRF; atomic last seat and per-date capacity; duplicate privacy; selected fields; opaque cancellation/idempotence/rebooking; publication revisions; metadata preserves dates/forms/registrations; private covers/shared-reference revocation; restart; default-off new bookings with cancellation retained; no email.');
 if(process.env.CALENDAR_LANGUAGE_BROWSER_CHECK==='1'){writeFileSync(directory+'/browser.json',JSON.stringify({email:a.email,password:a.password}),{mode:0o600});console.log('BROWSER READY');process.stdin.resume();await once(process.stdin,'data');process.stdin.pause();}
}finally{for(const i of instances)await stop(i);}

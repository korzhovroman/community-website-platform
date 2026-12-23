import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {setTimeout as delay} from 'node:timers/promises';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
const require=createRequire(import.meta.url),dir=process.env.LOCAL_CALENDAR_ADMIN_CHECK_DIR;
if(!dir?.startsWith('/tmp/community-calendar-admin-check.'))throw Error('Use an isolated calendar-admin fixture');
const config=JSON.parse(readFileSync(dir+'/status.json'));assert.equal(config.API_URL,'http://127.0.0.1:55981');
const base='http://127.0.0.1:43901',email='admin-'+crypto.randomUUID()+'@example.invalid',password='Local-'+crypto.randomUUID()+'-Aa1!',secret=crypto.randomUUID()+crypto.randomUUID();
const json=(method,body)=>({method,headers:{'content-type':'application/json'},body:JSON.stringify(body)});
let token='',child,log='';
const request=(path,init={},auth=token)=>fetch(base+path,{...init,headers:{origin:base,...(auth?{authorization:'Bearer '+auth}:{}),...init.headers},signal:AbortSignal.timeout(20000)});
const api=(path,init={},auth=config.SERVICE_ROLE_KEY)=>fetch(config.API_URL+path,{...init,headers:{apikey:config.ANON_KEY,authorization:'Bearer '+auth,...init.headers},signal:AbortSignal.timeout(15000)});
async function read(response,key){assert.equal(response.status,200,await response.clone().text());const value=await response.json();return key?value[key]:value;}
const events=()=>request('/api/calendar?scope=editor').then(r=>read(r,'events'));
const occurrences=()=>request('/api/calendar',{},null).then(r=>read(r,'occurrences'));
const attendees=id=>request('/api/calendar?scope=attendees&occurrenceId='+id).then(r=>read(r,'attendees'));
const put=(event,id,revision,action)=>request('/api/calendar',json('PUT',{event,id,revision,action}));
const rsvp=body=>request('/api/event-rsvp',json('POST',body),null);
try{
 child=spawn(process.execPath,[require.resolve('next/dist/bin/next'),'start','-H','127.0.0.1','-p','43901'],{cwd:fileURLToPath(new URL('../',import.meta.url)),stdio:['ignore','pipe','pipe'],env:{...process.env,NEXT_TELEMETRY_DISABLED:'1',LOCAL_ONLY:'1',PUBLIC_SITE_URL:base,SUPABASE_URL:config.API_URL,NEXT_PUBLIC_SUPABASE_URL:config.API_URL,SUPABASE_ANON_KEY:config.ANON_KEY,SUPABASE_SERVICE_ROLE_KEY:config.SERVICE_ROLE_KEY,SETUP_TOKEN:secret,SMTP_SETTINGS_KEY:'',EDITORIAL_EMAIL_2FA:'',ADMIN_EMAILS:'',CONTENT_AUTHOR_EMAILS:'',CHURCH_RSVP_ENABLED:'1',HOMEPAGE_IMAGE_CACHE_DIR:dir+'/image-cache'}});
 child.stdout.on('data',v=>log+=v);child.stderr.on('data',v=>log+=v);
 for(let n=0;n<100;n++){if(child.exitCode!==null)throw Error(log);try{if(log.includes('Ready in')&&(await request('/install',{},null)).ok)break;}catch{}await delay(200);}
 await read(await request('/api/setup',{...json('POST',{siteName:'Example calendar administration',siteLanguages:['PL','UA','EN','DE','ES'],defaultLocale:'PL',adminLocale:'PL',email,password}),headers:{'content-type':'application/json','x-setup-token':secret}},null));
 token=(await read(await request('/api/auth/login',json('POST',{action:'start',email,password}),null))).accessToken;assert.ok(token);
 const authorEmail='author-'+crypto.randomUUID()+'@example.invalid';assert.equal((await api('/auth/v1/admin/users',json('POST',{email:authorEmail,password,email_confirm:true,app_metadata:{church_role:'author'}}))).status,200);
 const author=await (await api('/auth/v1/token?grant_type=password',json('POST',{email:authorEmail,password}),config.ANON_KEY)).json();assert.ok(author.access_token);
 for(const auth of [null,author.access_token])for(const scope of ['editor','attendees&occurrenceId=00000000-0000-4000-8000-000000000001'])assert.equal((await request('/api/calendar?scope='+scope,{},auth)).status,403);
 const seed={title:'EXAMPLE PRESERVED SERIES',description:'Fictional existing registrations',location:'Example room',localStart:'2035-06-03T11:00',localEnd:'2035-06-03T12:00',recurrence:'weekly',recurrenceCount:2,rsvpEnabled:true,capacity:1,rsvpFields:{firstName:true,lastName:false,phone:false},coverId:null};
 const saved=await read(await put(seed,null,0,'publish'),'event'),before=(await occurrences()).filter(row=>row.eventId===saved.id);
 const registration=await rsvp({action:'register',occurrenceId:before[0].id,contact:'preserved@example.invalid',details:{firstName:'Preserved'}});assert.equal(registration.status,201);const preservedToken=(await registration.json()).cancelToken;
 assert.equal((await attendees(before[0].id)).length,1);
 writeFileSync(dir+'/browser.json',JSON.stringify({email,password}),{mode:0o600});
 console.log('BROWSER READY: isolated 43901; preserved published series + one fictional participant. Change its description, inspect participants, then create and publish EXAMPLE ADMIN MOBILE with capacity 1 and required first name.');
 if(process.env.CALENDAR_ADMIN_BROWSER_CHECK==='1'){process.stdin.resume();await once(process.stdin,'data');process.stdin.pause();}
 else await read(await put({...seed,title:'EXAMPLE ADMIN MOBILE',recurrence:'none',recurrenceCount:1},null,0,'publish'));
 const after=(await occurrences()).filter(row=>row.eventId===saved.id);assert.equal(after.length,before.length);if(process.env.CALENDAR_ADMIN_BROWSER_CHECK==='1')assert.ok(after.every(row=>row.description==='Updated fictional description from the mobile editor'));for(let n=0;n<before.length;n++)for(const key of ['id','eventId','startsAt','endsAt','capacity','rsvpFields'])assert.deepEqual(after[n][key],before[n][key]);assert.equal((await attendees(before[0].id))[0].contact,'preserved@example.invalid');
 const mobile=(await events()).find(row=>row.draft.title==='EXAMPLE ADMIN MOBILE');assert.ok(mobile?.publishedAt,'browser-created event is published');assert.equal(mobile.draft.capacity,1);assert.equal(mobile.draft.rsvpFields.firstName,true);
 const occurrence=(await occurrences()).find(row=>row.eventId===mobile.id);assert.ok(occurrence);
 const bad=await rsvp({action:'register',occurrenceId:occurrence.id,contact:'missing@example.invalid',details:{}});assert.equal(bad.status,400);
 const race=await Promise.all(['one@example.invalid','two@example.invalid'].map(contact=>rsvp({action:'register',occurrenceId:occurrence.id,contact,details:{firstName:'Example'}})));assert.deepEqual(race.map(r=>r.status).sort(),[201,409]);const receipt=await race.find(r=>r.status===201).json();assert.equal((await attendees(occurrence.id)).length,1);
 const publicJson=JSON.stringify(await read(await request('/api/calendar',{},null)));assert.ok(!publicJson.includes('preserved@example.invalid'));assert.ok(!publicJson.includes(receipt.cancelToken));
 assert.equal((await rsvp({action:'cancel',token:receipt.cancelToken}).then(r=>r.json())).status,'cancelled');assert.equal((await attendees(occurrence.id)).length,0);assert.equal((await attendees(before[0].id)).length,1);
 assert.equal((await rsvp({action:'cancel',token:preservedToken}).then(r=>r.json())).status,'cancelled');
 for(const table of ['church_calendar_events','church_calendar_rsvps'])assert.ok(!(await api('/rest/v1/'+table+'?select=*',{},author.access_token)).ok);
 assert.equal((await (await fetch('http://127.0.0.1:55984/api/v1/messages')).json()).total,0);
 console.log('PASS: administrator-only drafts/attendees; browser publication; dates/limits/registrations preserved; required fields; last-seat race; cancellation; private responses/RLS; no email.');
}catch(error){console.error(error);if(log)console.error(log.slice(-2000));process.exitCode=1;}
finally{if(child?.exitCode===null){child.kill('SIGTERM');await Promise.race([once(child,'exit'),delay(4000)]);}}

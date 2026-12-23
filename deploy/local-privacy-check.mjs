import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { setTimeout as delay } from 'node:timers/promises';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
const require=createRequire(import.meta.url),directory=process.env.LOCAL_PRIVACY_CHECK_DIR;
if(!directory?.startsWith('/tmp/community-privacy-check.'))throw Error('Use a dedicated temporary local fixture.');
const instances=['a','b'].map((letter,index)=>{const config=JSON.parse(readFileSync(directory+(index?'/b':'')+'/status.json'));assert.equal(config.API_URL,'http://127.0.0.1:'+(55881+index*100));return {letter,config,base:'http://127.0.0.1:'+(43900+index),port:43900+index,token:'',child:null,secret:crypto.randomUUID()+crypto.randomUUID(),email:'owner-'+crypto.randomUUID()+'@example.invalid',password:'Local-'+crypto.randomUUID()+'-Aa1!'};});
const json=(method,body)=>({method,headers:{'content-type':'application/json'},body:JSON.stringify(body)});
const api=(i,path,init={},token=i.config.SERVICE_ROLE_KEY)=>fetch(i.config.API_URL+path,{...init,headers:{apikey:i.config.ANON_KEY,authorization:'Bearer '+token,...init.headers},signal:AbortSignal.timeout(15000)});
const request=(i,path,init={},token=i.token)=>fetch(i.base+path,{...init,headers:{origin:i.base,...(token?{authorization:'Bearer '+token}:{}),...init.headers},signal:AbortSignal.timeout(15000)});
async function start(i){let log='';i.child=spawn(process.execPath,[require.resolve('next/dist/bin/next'),'start','-H','127.0.0.1','-p',String(i.port)],{cwd:fileURLToPath(new URL('../',import.meta.url)),stdio:['ignore','pipe','pipe'],env:{...process.env,NEXT_TELEMETRY_DISABLED:'1',LOCAL_ONLY:'1',CHURCH_RSVP_ENABLED:'1',SMTP_SETTINGS_KEY:'',HOMEPAGE_IMAGE_CACHE_DIR:directory+'/'+i.letter+'/image-cache',PUBLIC_SITE_URL:i.base,SUPABASE_URL:i.config.API_URL,NEXT_PUBLIC_SUPABASE_URL:i.config.API_URL,SUPABASE_ANON_KEY:i.config.ANON_KEY,SUPABASE_SERVICE_ROLE_KEY:i.config.SERVICE_ROLE_KEY,SETUP_TOKEN:i.secret,EDITORIAL_EMAIL_2FA:'',ADMIN_EMAILS:'',CONTENT_AUTHOR_EMAILS:''}});i.child.stdout.on('data',c=>log+=c);i.child.stderr.on('data',c=>log+=c);for(let n=0;n<100;n++){if(i.child.exitCode!==null)throw Error(log);try{if(log.includes('Ready in')&&(await request(i,'/install',{},null)).ok)return;}catch{}await delay(200);}throw Error('Local app not ready');}
async function stop(i){if(i.child?.exitCode===null){i.child.kill('SIGTERM');await Promise.race([once(i.child,'exit'),delay(4000)]);}i.child=null;}
async function setup(i){const r=await request(i,'/api/setup',{...json('POST',{siteName:'Initial example '+i.letter,siteLanguages:['PL','UA','EN','DE','ES'],defaultLocale:i.letter==='a'?'EN':'DE',adminLocale:i.letter==='a'?'DE':'ES',email:i.email,password:i.password}),headers:{'content-type':'application/json','x-setup-token':i.secret}},null);assert.equal(r.status,200,await r.clone().text());const login=await request(i,'/api/auth/login',json('POST',{action:'start',email:i.email,password:i.password}),null);assert.equal(login.status,200);i.cookie=login.headers.getSetCookie().find(v=>v.startsWith('news_author_session=')).split(';')[0];i.token=(await login.json()).accessToken;}



const {loadServer}=await import('./load-server.mjs');
const {emptyPrivacy}=loadServer(new URL('../app/privacy/model.ts',import.meta.url));
const {initialCalendarDraft}=loadServer(new URL('../app/calendar/model.ts',import.meta.url));
const locales=['PL','UA','EN','DE','ES'],paths={PL:'pl',UA:'uk',EN:'en',DE:'de',ES:'es'};
const ok=async(r,key)=>{assert.equal(r.status,200,await r.clone().text());const x=await r.json();return key?x[key]:x;};
const get=async i=>ok(await request(i,'/api/privacy'),'policy');
const put=(i,policy,revision,action='draft')=>request(i,'/api/privacy',json('PUT',{policy,revision,action}));
const html=async(i,path,init={})=>{const r=await fetch(i.base+path,{...init,signal:AbortSignal.timeout(15000)});assert.equal(r.status,200);return r.text();};
try {
 for(const i of instances){
  await start(i);await setup(i);i.source=i.letter==='a'?'EN':'DE';
  assert.equal((await get(i)).revision,0);assert.equal((await get(i)).draft.sourceLocale,i.source);
  assert.equal((await request(i,'/api/privacy',{},null)).status,403);
  for(const identity of [i.config.ANON_KEY,i.token]){
   const denied=await api(i,'/rest/v1/church_site_privacy?select=*',{},identity);assert.equal(denied.status,identity===i.config.ANON_KEY?401:403);assert.equal((await denied.json()).code,'42501');
   const rpcDenied=await api(i,'/rest/v1/rpc/save_church_site_privacy',json('POST',{p_document:emptyPrivacy(i.source),p_revision:0,p_publish:false,p_actor:crypto.randomUUID()}),identity);assert.equal(rpcDenied.status,identity===i.config.ANON_KEY?401:403);assert.equal((await rpcDenied.json()).code,'42501');
  }
  let response=await fetch(i.base+'/redakcja/privacy-preview?lang=ES',{redirect:'manual'});assert.equal(response.status,307);
  const policy=emptyPrivacy(i.source);policy.translations[i.source]={title:'Fictional policy '+i.letter,body:'<p>PRIVATE-FIRST-'+i.letter+'</p>'};
  const race=await Promise.all([put(i,policy,0),put(i,policy,0)]);assert.deepEqual(race.map(r=>r.status).sort(),[200,409]);
  let entry=await get(i);assert.equal(entry.revision,1);
  for(const locale of locales){const text=await html(i,'/'+paths[locale]+'/polityka-prywatnosci');assert.ok(!text.includes('PRIVATE-FIRST-'));}
  response=await fetch(i.base+'/redakcja/privacy-preview?lang=ES',{headers:{cookie:i.cookie}});assert.equal(response.status,200);assert.match(response.headers.get('cache-control'),/no-store/);let text=await response.text();assert.ok(text.includes('PRIVATE-FIRST-'+i.letter));assert.match(text,/noindex/);assert.match(text,/<html lang="es"/);assert.match(text,new RegExp('lang="'+(i.source==='EN'?'en':'de')+'"'));
  const partial=structuredClone(policy);partial.translations.ES={title:'Partial',body:''};assert.equal((await put(i,partial,entry.revision,'publish')).status,400);
  const wrongDefault=emptyPrivacy(i.source);wrongDefault.translations.PL={title:'PL only',body:'<p>Not the default</p>'};assert.equal((await put(i,wrongDefault,entry.revision,'publish')).status,400);
  for(const locale of locales)policy.translations[locale]={title:'Fictional policy '+i.letter+' '+locale,body:'<p>PRIVACY-PUBLISHED-'+i.letter+'-'+locale+'</p>'};
  policy.translations.EN.body+='<script>FORBIDDEN-EXECUTION</script><img src="https://remote.example.invalid/no-fetch">';
  entry=await ok(await put(i,policy,entry.revision,'publish'),'policy');assert.ok(!entry.published.translations.EN.body.includes('FORBIDDEN'));assert.ok(!entry.published.translations.EN.body.includes('<img'));
  for(const locale of locales){text=await html(i,'/'+paths[locale]+'/polityka-prywatnosci');assert.ok(text.includes('PRIVACY-PUBLISHED-'+i.letter+'-'+locale));assert.ok(!text.includes('PRIVATE-FIRST-'));assert.ok(!text.includes('PRIVACY-PUBLISHED-'+(i.letter==='a'?'b':'a')));}
  const next=structuredClone(entry.draft);next.translations.ES.body='<p>PRIVATE-NEXT-'+i.letter+'</p>';entry=await ok(await put(i,next,entry.revision),'policy');assert.ok((await html(i,'/es/polityka-prywatnosci')).includes('PRIVACY-PUBLISHED-'+i.letter+'-ES'));assert.ok(!(await html(i,'/es/polityka-prywatnosci')).includes('PRIVATE-NEXT-'));
  text=await html(i,'/redakcja/privacy-preview?lang=ES',{headers:{cookie:i.cookie}});assert.ok(text.includes('PRIVATE-NEXT-'+i.letter));
  assert.equal((await put(i,policy,1,'publish')).status,409);
  const event={...initialCalendarDraft,title:'Fictional policy-link event '+i.letter,localStart:'2090-06-02T10:00',localEnd:'2090-06-02T11:00',rsvpEnabled:true,capacity:2};
  await ok(await request(i,'/api/calendar',json('PUT',{id:null,revision:0,action:'publish',event})));
  const calendar=await ok(await request(i,'/api/calendar',{},null));assert.equal(calendar.rsvpAvailable,true);assert.equal(calendar.occurrences.length,1);
  const registration=await request(i,'/api/event-rsvp',json('POST',{action:'register',occurrenceId:calendar.occurrences[0].id,contact:'attendee-'+i.letter+'@example.invalid',details:{}}),null);assert.equal(registration.status,201);const receipt=await registration.json();assert.equal(receipt.status,'registered');assert.equal((await ok(await request(i,'/api/event-rsvp',json('POST',{action:'cancel',token:receipt.cancelToken}),null))).status,'cancelled');
  const state=await ok(await request(i,'/api/admin/installation'));const hidden={...state.settings,siteLanguages:[i.source]};await ok(await request(i,'/api/admin/installation',json('PUT',{settings:hidden,revision:state.revision})));assert.equal((await get(i)).draft.translations.ES.body,'<p>PRIVATE-NEXT-'+i.letter+'</p>');const current=await ok(await request(i,'/api/admin/installation'));await ok(await request(i,'/api/admin/installation',json('PUT',{settings:state.settings,revision:current.revision})));
  i.entry=await get(i);
 }
 const[a,b]=instances;assert.equal((await request(a,'/api/privacy',{},b.token)).status,403);assert.equal((await request(b,'/api/privacy',{},a.token)).status,403);
 const email='author-'+crypto.randomUUID()+'@example.invalid',password='Local-author-'+crypto.randomUUID();await ok(await api(a,'/auth/v1/admin/users',json('POST',{email,password,email_confirm:true,app_metadata:{church_role:'author'}})));const r=await api(a,'/auth/v1/token?grant_type=password',json('POST',{email,password}),a.config.ANON_KEY);const author=(await r.json()).access_token;assert.ok(author);assert.equal((await request(a,'/api/privacy',{},author)).status,403);assert.equal((await request(a,'/api/privacy',json('PUT',{policy:a.entry.draft,revision:a.entry.revision,action:'publish'}),author)).status,403);assert.equal((await fetch(a.base+'/redakcja/privacy-preview',{headers:{cookie:'news_author_session='+author},redirect:'manual'})).status,307);
 await stop(a);await start(a);assert.deepEqual(await get(a),a.entry);assert.ok((await html(a,'/es/polityka-prywatnosci')).includes('PRIVACY-PUBLISHED-a-ES'));
 for(const port of [55884,55984])assert.equal((await(await fetch('http://127.0.0.1:'+port+'/api/v1/messages')).json()).total,0);
 console.log('PASS: two real local instances; five policy languages, default fallback, private saved preview, publication, revision races, author/anonymous/RLS denial, RSVP registration/cancellation, hidden-language preservation, restart and empty mail.');
 if(process.env.PRIVACY_BROWSER_CHECK==='1'){writeFileSync(directory+'/browser.json',JSON.stringify({email:a.email,password:a.password}),{mode:0o600});console.log('BROWSER READY');process.stdin.resume();await once(process.stdin,'data');process.stdin.pause();}
} finally {for(const i of instances)await stop(i);}

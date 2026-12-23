import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { spawn,spawnSync } from 'node:child_process';
import { once } from 'node:events';
import { setTimeout as delay } from 'node:timers/promises';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
const require=createRequire(import.meta.url),directory=process.env.LOCAL_FEEDS_CHECK_DIR;
if(!directory?.startsWith('/tmp/community-feeds-check.'))throw Error('Use a dedicated temporary local fixture.');
const instances=['a','b'].map((letter,index)=>{const config=JSON.parse(readFileSync(directory+(index?'/b':'')+'/status.json'));assert.equal(config.API_URL,'http://127.0.0.1:'+(55881+index*100));return {letter,config,base:'http://127.0.0.1:'+(43900+index),port:43900+index,token:'',child:null,secret:crypto.randomUUID()+crypto.randomUUID(),email:'owner-'+crypto.randomUUID()+'@example.invalid',password:'Local-'+crypto.randomUUID()+'-Aa1!'};});
const json=(method,body)=>({method,headers:{'content-type':'application/json'},body:JSON.stringify(body)});
const api=(i,path,init={},token=i.config.SERVICE_ROLE_KEY)=>fetch(i.config.API_URL+path,{...init,headers:{apikey:i.config.ANON_KEY,authorization:'Bearer '+token,...init.headers},signal:AbortSignal.timeout(15000)});
const request=(i,path,init={},token=i.token)=>fetch(i.base+path,{...init,headers:{origin:i.base,...(token?{authorization:'Bearer '+token}:{}),...init.headers},signal:AbortSignal.timeout(15000)});
async function start(i){let log='';i.child=spawn(process.execPath,[require.resolve('next/dist/bin/next'),'start','-H','127.0.0.1','-p',String(i.port)],{cwd:fileURLToPath(new URL('../',import.meta.url)),stdio:['ignore','pipe','pipe'],env:{...process.env,NEXT_TELEMETRY_DISABLED:'1',LOCAL_ONLY:'1',CHURCH_RSVP_ENABLED:'1',SMTP_SETTINGS_KEY:'',HOMEPAGE_IMAGE_CACHE_DIR:directory+'/'+i.letter+'/image-cache',PUBLIC_SITE_URL:i.base,SUPABASE_URL:i.config.API_URL,NEXT_PUBLIC_SUPABASE_URL:i.config.API_URL,SUPABASE_ANON_KEY:i.config.ANON_KEY,SUPABASE_SERVICE_ROLE_KEY:i.config.SERVICE_ROLE_KEY,SETUP_TOKEN:i.secret,EDITORIAL_EMAIL_2FA:'',ADMIN_EMAILS:'',CONTENT_AUTHOR_EMAILS:''}});i.child.stdout.on('data',c=>log+=c);i.child.stderr.on('data',c=>log+=c);for(let n=0;n<100;n++){if(i.child.exitCode!==null)throw Error(log);try{if(log.includes('Ready in')&&(await request(i,'/install',{},null)).ok)return;}catch{}await delay(200);}throw Error('Local app not ready');}
async function stop(i){if(i.child?.exitCode===null){i.child.kill('SIGTERM');await Promise.race([once(i.child,'exit'),delay(4000)]);}i.child=null;}
async function setup(i){const r=await request(i,'/api/setup',{...json('POST',{siteName:'Initial example '+i.letter,siteLanguages:['PL','UA','EN','DE','ES'],defaultLocale:i.letter==='a'?'EN':'DE',adminLocale:i.letter==='a'?'DE':'ES',email:i.email,password:i.password}),headers:{'content-type':'application/json','x-setup-token':i.secret}},null);assert.equal(r.status,200,await r.clone().text());const login=await request(i,'/api/auth/login',json('POST',{action:'start',email:i.email,password:i.password}),null);assert.equal(login.status,200);i.cookie=login.headers.getSetCookie().find(v=>v.startsWith('news_author_session=')).split(';')[0];i.token=(await login.json()).accessToken;}



const [a,b]=instances;
const ok=async(r,key)=>{assert.equal(r.status,200,await r.clone().text());const x=await r.json();return key?x[key]:x;};
const locales=['PL','UA','EN','DE','ES'],tags={PL:'pl',UA:'uk',EN:'en',DE:'de',ES:'es'};
const put=(i,page,revision,action='draft',home=false)=>request(i,'/api/site-pages',json('PUT',{slug:home?'strona-glowna':'example-feeds',page,revision,action,...(home?{target:'home'}:{})}));
const html=async(i,path,headers={})=>{const r=await request(i,path,{headers},null);assert.equal(r.status,200,await r.clone().text());return r.text();};
const visible=body=>body.replace(/<script\b[^>]*>[\s\S]*?<\/script>/g,'');
async function insert(i,table,body){const r=await api(i,'/rest/v1/'+table,{...json('POST',body),headers:{'content-type':'application/json',prefer:'return=representation'}});assert.equal(r.status,201,await r.clone().text());return (await r.json())[0];}
async function patch(i,table,id,body){const r=await api(i,'/rest/v1/'+table+'?id=eq.'+id,json('PATCH',body));assert.equal(r.status,204,await r.clone().text());}
try{
 for(const i of instances){await start(i);await setup(i);i.owner=(await(await api(i,'/auth/v1/user',{},i.token)).json()).id;
  i.news=[];
  for(let n=0;n<5;n++){
   const id=crypto.randomUUID();await insert(i,'news_items',{id,slug:'example-'+n,status:'Opublikowane',audience:'publiczne',date_label:'Example',created_by:i.owner,updated_by:i.owner,updated_at:`2026-01-0${n+1}T00:00:00Z`});
   await insert(i,'news_translations',locales.map(locale=>({news_id:id,locale,title:`NEWS ${i.letter} ${locale} ${n}`,excerpt:'Fictional content',translation_status:'gotowe'})));i.news.push(id);
  }
  for(const [suffix,change] of [['DRAFT',{status:'Szkic'}],['PRIVATE',{audience:'członkowie'}],['FUTURE',{publish_at:'2099-01-01T00:00:00Z'}],['EXPIRED',{unpublish_at:'2000-01-01T00:00:00Z'}],['ARCHIVED',{archived:true}]]){
   const id=crypto.randomUUID();await insert(i,'news_items',{id,slug:'hidden-'+suffix.toLowerCase(),status:'Opublikowane',audience:'publiczne',created_by:i.owner,updated_by:i.owner,...change});await insert(i,'news_translations',{news_id:id,locale:'EN',title:'SECRET '+suffix,translation_status:'gotowe'});
  }
  const fallback=crypto.randomUUID();await insert(i,'news_items',{id:fallback,slug:'fallback',status:'Opublikowane',audience:'publiczne',created_by:i.owner,updated_by:i.owner,updated_at:'2026-02-01T00:00:00Z'});
  await insert(i,'news_translations',[{news_id:fallback,locale:'EN',title:'FALLBACK EN '+i.letter,translation_status:'gotowe'},{news_id:fallback,locale:'DE',title:'FALLBACK DE '+i.letter,translation_status:'gotowe'}]);
  for(const locale of locales){await insert(i,'sermons',{id:crypto.randomUUID(),title:`SERMON ${i.letter} ${locale}`,preached_on:'2026-01-01',language:locale,status:'Opublikowane',preacher:'Fictional speaker',external_audio_url:'https://example.invalid/fictional.mp3',created_by:i.owner});}
  await insert(i,'sermons',{id:crypto.randomUUID(),title:'SECRET SERMON',preached_on:'2026-12-01',language:'EN',status:'Szkic',created_by:i.owner});
  const event={title:'EVENT '+i.letter,description:'Fictional description',location:'Example room',contentLocale:'EN',translations:Object.fromEntries(locales.filter(l=>l!=='EN').map(l=>[l,{title:`EVENT ${i.letter} ${l}`,description:'Fictional description',location:'Example room'}])),localStart:'2090-06-03T11:00',localEnd:'2090-06-03T12:00',recurrence:'none',recurrenceCount:1,rsvpEnabled:false,capacity:null,rsvpFields:{firstName:false,lastName:false,phone:false},coverId:null};
  i.event=await ok(await request(i,'/api/calendar',json('PUT',{event,id:null,revision:0,action:'publish'})),'event');
  await ok(await request(i,'/api/calendar',json('PUT',{event:{...event,title:'SECRET EVENT',translations:{}},id:null,revision:0,action:'draft'})));
  const legacy=crypto.randomUUID();await insert(i,'event_items',{id:legacy,slug:'legacy-example',status:'Opublikowane',starts_at:'2090-06-02T10:00:00Z',ends_at:'2090-06-02T11:00:00Z',created_by:i.owner,updated_by:i.owner});await insert(i,'event_translations',locales.map(locale=>({event_id:legacy,locale,title:`LEGACY ${i.letter} ${locale}`,summary:'Fictional legacy event',translation_status:'gotowe'})));
  for(const [suffix,change] of [['PAST',{starts_at:'2000-01-01T10:00:00Z',ends_at:'2000-01-01T11:00:00Z'}],['PRIVATE',{audience:'członkowie'}],['DRAFT',{status:'Szkic'}],['ARCHIVED',{archived:true}]]){
   const id=crypto.randomUUID();await insert(i,'event_items',{id,slug:'hidden-event-'+suffix.toLowerCase(),status:'Opublikowane',starts_at:'2090-06-01T10:00:00Z',ends_at:'2090-06-01T11:00:00Z',created_by:i.owner,updated_by:i.owner,...change});await insert(i,'event_translations',{event_id:id,locale:'EN',title:'SECRET LEGACY '+suffix,summary:'Hidden fictional event',translation_status:'gotowe'});
  }
  const blocks=[{type:'upcoming',title:'',limit:2,layout:'cards'},{type:'news',title:'',limit:2,layout:'list'},{type:'sermons',title:'',limit:3,layout:'cards'}];
  i.page={title:'Example feeds '+i.letter,description:'Fictional only',showInMenu:true,menuOrder:1,contentLocale:'EN',blocks,translations:Object.fromEntries(locales.filter(l=>l!=='EN').map(l=>[l,{title:`Example feeds ${i.letter} ${l}`,description:'',blocks:structuredClone(blocks)}]))};
  i.saved=await ok(await put(i,i.page,0),'page');
  assert.equal((await request(i,'/en/strona/example-feeds',{},null)).status,404);
  assert.equal((await request(i,'/redakcja/strony/podglad/example-feeds?lang=ES',{redirect:'manual'},null)).status,307);
  const preview=await html(i,'/redakcja/strony/podglad/example-feeds?lang=ES',{cookie:i.cookie});assert.match(preview,new RegExp('SERMON '+i.letter+' ES'));assert.doesNotMatch(preview,/SECRET (DRAFT|SERMON|EVENT|PRIVATE|FUTURE|EXPIRED|ARCHIVED|LEGACY)/);
  i.saved=await ok(await put(i,i.page,i.saved.revision,'publish'),'page');await ok(await put(i,i.page,0,'publish',true));
 }
 for(const i of instances)for(const locale of locales){const body=await html(i,'/'+tags[locale]+'/strona/example-feeds'),text=visible(body);assert.match(text,new RegExp('SERMON '+i.letter+' '+locale));assert.match(text,new RegExp('NEWS '+i.letter+' '+locale+' 4'));assert.doesNotMatch(text,new RegExp('NEWS '+i.letter+' '+locale+' 3'));assert.match(text,new RegExp('LEGACY '+i.letter+' '+locale));assert.match(text,/data-feed="upcoming"/);assert.doesNotMatch(body,/SECRET (DRAFT|SERMON|EVENT|PRIVATE|FUTURE|EXPIRED|ARCHIVED|LEGACY)/);assert.doesNotMatch(body,new RegExp('NEWS '+(i===a?'b':'a')+' '));assert.ok(text.indexOf('LEGACY '+i.letter)<text.indexOf('EVENT '+i.letter));}
 assert.match(visible(await html(a,'/es/strona/example-feeds')),/FALLBACK EN a/);assert.match(visible(await html(b,'/es/strona/example-feeds')),/FALLBACK DE b/);
 // Source publication changes refresh feeds without republishing the containing page.
 await patch(a,'news_items',a.news[4],{status:'Szkic'});let body=visible(await html(a,'/en/strona/example-feeds'));assert.doesNotMatch(body,/NEWS a EN 4/);assert.match(body,/NEWS a EN 3/);
 const draft=structuredClone(a.page);draft.blocks[1].hidden=true;draft.title='PRIVATE PAGE TITLE';let saved=await ok(await put(a,draft,a.saved.revision),'page');assert.match(visible(await html(a,'/en/strona/example-feeds')),/data-feed="news"/);assert.doesNotMatch(visible(await html(a,'/redakcja/strony/podglad/example-feeds?lang=EN',{cookie:a.cookie})),/data-feed="news"/);
 assert.equal((await put(a,a.page,a.saved.revision,'publish')).status,409);saved=await ok(await put(a,draft,saved.revision,'publish'),'page');assert.doesNotMatch(visible(await html(a,'/en/strona/example-feeds')),/data-feed="news"/);assert.match(visible(await html(a,'/es/strona/example-feeds')),/data-feed="news"/);
 assert.equal((await request(a,'/api/site-pages?slug=example-feeds',{},b.token)).status,403);
 await stop(a);await start(a);assert.doesNotMatch(visible(await html(a,'/en/strona/example-feeds')),/data-feed="news"/);assert.match(visible(await html(b,'/en/strona/example-feeds')),/NEWS b EN 4/);
 for(const port of [55884,55984])assert.equal((await(await fetch('http://127.0.0.1:'+port+'/api/v1/messages')).json()).total,0);
 console.log('PASS: two real local instances, five languages/default fallback, published sources only, draft/preview/publication, limits/order/layout, hidden languages, conflicts, live unpublication, restart, empty mail.');
 if(process.env.FEEDS_BROWSER_CHECK==='1'){writeFileSync(directory+'/browser.json',JSON.stringify({email:a.email,password:a.password}),{mode:0o600});console.log('BROWSER READY');process.stdin.resume();await once(process.stdin,'data');process.stdin.pause();}
}finally{for(const i of instances)await stop(i);}

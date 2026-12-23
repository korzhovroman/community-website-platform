import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { spawn,spawnSync } from 'node:child_process';
import { once } from 'node:events';
import { setTimeout as delay } from 'node:timers/promises';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
const require=createRequire(import.meta.url),directory=process.env.LOCAL_EDITORIAL_LANGUAGES_CHECK_DIR;
if(!directory?.startsWith('/tmp/community-editorial-languages-check.'))throw Error('Use a dedicated temporary local fixture.');
const instances=['a','b'].map((letter,index)=>{const config=JSON.parse(readFileSync(directory+(index?'/b':'')+'/status.json'));assert.equal(config.API_URL,'http://127.0.0.1:'+(55881+index*100));return {letter,config,base:'http://127.0.0.1:'+(43900+index),port:43900+index,token:'',child:null,secret:crypto.randomUUID()+crypto.randomUUID(),email:'owner-'+crypto.randomUUID()+'@example.invalid',password:'Local-'+crypto.randomUUID()+'-Aa1!'};});
const json=(method,body)=>({method,headers:{'content-type':'application/json'},body:JSON.stringify(body)});
const api=(i,path,init={},token=i.config.SERVICE_ROLE_KEY)=>fetch(i.config.API_URL+path,{...init,headers:{apikey:i.config.ANON_KEY,authorization:'Bearer '+token,...init.headers},signal:AbortSignal.timeout(15000)});
const request=(i,path,init={},token=i.token)=>fetch(i.base+path,{...init,headers:{origin:i.base,...(token?{authorization:'Bearer '+token}:{}),...init.headers},signal:AbortSignal.timeout(15000)});
async function start(i){let log='';i.child=spawn(process.execPath,[require.resolve('next/dist/bin/next'),'start','-H','127.0.0.1','-p',String(i.port)],{cwd:fileURLToPath(new URL('../',import.meta.url)),stdio:['ignore','pipe','pipe'],env:{...process.env,NEXT_TELEMETRY_DISABLED:'1',LOCAL_ONLY:'1',CHURCH_RSVP_ENABLED:'1',SMTP_SETTINGS_KEY:'',HOMEPAGE_IMAGE_CACHE_DIR:directory+'/'+i.letter+'/image-cache',PUBLIC_SITE_URL:i.base,SUPABASE_URL:i.config.API_URL,NEXT_PUBLIC_SUPABASE_URL:i.config.API_URL,SUPABASE_ANON_KEY:i.config.ANON_KEY,SUPABASE_SERVICE_ROLE_KEY:i.config.SERVICE_ROLE_KEY,SETUP_TOKEN:i.secret,EDITORIAL_EMAIL_2FA:'',ADMIN_EMAILS:'',CONTENT_AUTHOR_EMAILS:''}});i.child.stdout.on('data',c=>log+=c);i.child.stderr.on('data',c=>log+=c);for(let n=0;n<100;n++){if(i.child.exitCode!==null)throw Error(log);try{if(log.includes('Ready in')&&(await request(i,'/install',{},null)).ok)return;}catch{}await delay(200);}throw Error('Local app not ready');}
async function stop(i){if(i.child?.exitCode===null){i.child.kill('SIGTERM');await Promise.race([once(i.child,'exit'),delay(4000)]);}i.child=null;}
async function setup(i){const r=await request(i,'/api/setup',{...json('POST',{siteName:'Initial example '+i.letter,siteLanguages:['PL','UA','EN','DE','ES'],defaultLocale:i.letter==='a'?'EN':'DE',adminLocale:i.letter==='a'?'DE':'ES',email:i.email,password:i.password}),headers:{'content-type':'application/json','x-setup-token':i.secret}},null);assert.equal(r.status,200,await r.clone().text());const login=await request(i,'/api/auth/login',json('POST',{action:'start',email:i.email,password:i.password}),null);assert.equal(login.status,200);i.cookie=login.headers.getSetCookie().find(v=>v.startsWith('news_author_session=')).split(';')[0];i.token=(await login.json()).accessToken;}



const {loadServer}=await import('./load-server.mjs');
const {emptyTranslation}=loadServer(new URL('../app/news-model.ts',import.meta.url));
const {emptyEvent}=loadServer(new URL('../app/event-model.ts',import.meta.url));
const {emptySermon}=loadServer(new URL('../app/sermon-model.ts',import.meta.url));
const {emptyWeeklyPrayer}=loadServer(new URL('../app/weekly-prayer-model.ts',import.meta.url));
const {newSupportItem}=loadServer(new URL('../app/support-model.ts',import.meta.url));
const locales=['PL','UA','EN','DE','ES'];
const ok=async(r,key)=>{assert.equal(r.status,200,await r.clone().text());const x=await r.json();return key?x[key]:x;};
try{
 for(const i of instances){await start(i);await setup(i);i.source=i.letter==='a'?'EN':'DE';
  const translations=Object.fromEntries(locales.map(l=>[l,emptyTranslation()]));translations[i.source]={title:'Szkic · authored '+i.letter,excerpt:'Fictional content',body:'<p>Fictional body '+i.letter+'</p>',imageAlt:'',status:'robocze'};
  i.news={id:crypto.randomUUID(),slug:'editorial-example',category:'Wspólnota',date:'Szkic',status:'Szkic',audience:'publiczne',featured:true,urgent:false,publishAt:'',unpublishAt:'',pinnedUntil:'',urgentUntil:'',archived:false,imageUrl:'',imageCredit:'',imageRightsConfirmed:false,translations};
  i.news=await ok(await request(i,'/api/news',json('PUT',i.news)),'item');assert.equal(i.news.status,'Szkic');assert.equal(i.news.translations[i.source].title,'Szkic · authored '+i.letter);
  const event=emptyEvent();Object.assign(event,{slug:'editorial-event',startsAt:'2090-06-02T10:00:00Z',endsAt:'2090-06-02T11:00:00Z',status:'Szkic'});event.translations[i.source]={title:'Authored event '+i.letter,summary:'Fictional summary',description:'<p>Fictional body</p>',imageAlt:'',status:'gotowe'};
  i.event=await ok(await request(i,'/api/events',json('PUT',event)),'item');assert.equal(i.event.status,'Szkic');
  i.sermons=[];for(const language of locales){const sermon={...emptySermon(),title:'Szkic · recording '+i.letter+' '+language,preacher:'Fictional person',language};const saved=await ok(await request(i,'/api/sermons',json('PUT',sermon)),'item');assert.equal(saved.language,language);assert.equal(saved.status,'Szkic');i.sermons.push(saved);}
  const prayer=emptyWeeklyPrayer();for(const language of locales)prayer.translations[language]={title:language===i.source?'Authored prayer '+i.letter:'',body:'',bibleReference:''};i.prayer=await ok(await request(i,'/api/weekly-prayers',json('PUT',prayer)),'item');assert.equal(i.prayer.status,'Szkic');
  const document=newSupportItem(crypto.randomUUID());document.slug='editorial-project';document.translations[i.source]={title:'Authored project '+i.letter,excerpt:'Fictional summary',body:'',imageAlt:''};await ok(await request(i,'/api/support',json('PUT',{document,revision:0,action:'draft'})));
  const host={id:crypto.randomUUID(),displayName:'Fictional person '+i.letter,roleLabel:'Fictional role',description:'Example only',bookingUrl:'https://community.example.invalid/example',active:false,sortOrder:0};i.host=await ok(await request(i,'/api/appointments/hosts',json('PUT',host)),'item');assert.equal(i.host.active,false);
  for(const adminLocale of locales){const settings=await ok(await request(i,'/api/admin/installation'));await ok(await request(i,'/api/admin/installation',json('PUT',{settings:{...settings.settings,adminLocale},revision:settings.revision})));
   const state=await ok(await request(i,'/api/admin/installation'));assert.equal(state.settings.adminLocale,adminLocale);assert.equal(state.settings.defaultLocale,i.source);
   const news=await ok(await request(i,'/api/news?scope=editor'),'items');assert.equal(news[0].translations[i.source].title,i.news.translations[i.source].title);assert.equal(news[0].status,'Szkic');assert.equal(news[0].category,'Wspólnota');
   const sermons=await ok(await request(i,'/api/sermons?scope=editor'),'items');assert.deepEqual(sermons.map(s=>s.language).sort(),[...locales].sort());
  }
  const settings=await ok(await request(i,'/api/admin/installation'));await ok(await request(i,'/api/admin/installation',json('PUT',{settings:{...settings.settings,adminLocale:i.letter==='a'?'DE':'ES'},revision:settings.revision})));
 }
 const[a,b]=instances;for(const path of ['/api/news?scope=editor','/api/events?scope=editor','/api/sermons?scope=editor','/api/weekly-prayers?scope=editor','/api/appointments/hosts?scope=editor']){
  assert.equal((await request(a,path,{},b.token)).status,403);assert.equal((await request(a,path,{},null)).status,403);
 }
 await stop(a);await start(a);assert.equal((await ok(await request(a,'/api/admin/installation'))).settings.adminLocale,'DE');assert.equal((await ok(await request(b,'/api/admin/installation'))).settings.defaultLocale,'DE');
 for(const port of [55884,55984])assert.equal((await(await fetch('http://127.0.0.1:'+port+'/api/v1/messages')).json()).total,0);
 console.log('PASS: two real local instances; five admin languages independent of EN/DE site defaults; authored content, raw status/category/role values, all five sermon languages, draft CRUD, privacy and restart preserved; mail empty.');
 if(process.env.EDITORIAL_BROWSER_CHECK==='1'){writeFileSync(directory+'/browser.json',JSON.stringify({email:a.email,password:a.password}),{mode:0o600});console.log('BROWSER READY');process.stdin.resume();await once(process.stdin,'data');process.stdin.pause();}
}finally{for(const i of instances)await stop(i);}

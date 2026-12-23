import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { spawn,spawnSync } from 'node:child_process';
import { once } from 'node:events';
import { setTimeout as delay } from 'node:timers/promises';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
const require=createRequire(import.meta.url),directory=process.env.LOCAL_PRESETS_CHECK_DIR;
if(!directory?.startsWith('/tmp/community-presets-check.'))throw Error('Use a dedicated temporary local fixture.');
const instances=['a','b'].map((letter,index)=>{const config=JSON.parse(readFileSync(directory+(index?'/b':'')+'/status.json'));assert.equal(config.API_URL,'http://127.0.0.1:'+(55881+index*100));return {letter,config,base:'http://127.0.0.1:'+(43900+index),port:43900+index,token:'',child:null,secret:crypto.randomUUID()+crypto.randomUUID(),email:'owner-'+crypto.randomUUID()+'@example.invalid',password:'Local-'+crypto.randomUUID()+'-Aa1!'};});
const json=(method,body)=>({method,headers:{'content-type':'application/json'},body:JSON.stringify(body)});
const api=(i,path,init={},token=i.config.SERVICE_ROLE_KEY)=>fetch(i.config.API_URL+path,{...init,headers:{apikey:i.config.ANON_KEY,authorization:'Bearer '+token,...init.headers},signal:AbortSignal.timeout(15000)});
const request=(i,path,init={},token=i.token)=>fetch(i.base+path,{...init,headers:{origin:i.base,...(token?{authorization:'Bearer '+token}:{}),...init.headers},signal:AbortSignal.timeout(15000)});
async function start(i){let log='';i.child=spawn(process.execPath,[require.resolve('next/dist/bin/next'),'start','-H','127.0.0.1','-p',String(i.port)],{cwd:fileURLToPath(new URL('../',import.meta.url)),stdio:['ignore','pipe','pipe'],env:{...process.env,NEXT_TELEMETRY_DISABLED:'1',LOCAL_ONLY:'1',CHURCH_RSVP_ENABLED:'1',SMTP_SETTINGS_KEY:'',HOMEPAGE_IMAGE_CACHE_DIR:directory+'/'+i.letter+'/image-cache',PUBLIC_SITE_URL:i.base,SUPABASE_URL:i.config.API_URL,NEXT_PUBLIC_SUPABASE_URL:i.config.API_URL,SUPABASE_ANON_KEY:i.config.ANON_KEY,SUPABASE_SERVICE_ROLE_KEY:i.config.SERVICE_ROLE_KEY,SETUP_TOKEN:i.secret,EDITORIAL_EMAIL_2FA:'',ADMIN_EMAILS:'',CONTENT_AUTHOR_EMAILS:''}});i.child.stdout.on('data',c=>log+=c);i.child.stderr.on('data',c=>log+=c);for(let n=0;n<100;n++){if(i.child.exitCode!==null)throw Error(log);try{if(log.includes('Ready in')&&(await request(i,'/install',{},null)).ok)return;}catch{}await delay(200);}throw Error('Local app not ready');}
async function stop(i){if(i.child?.exitCode===null){i.child.kill('SIGTERM');await Promise.race([once(i.child,'exit'),delay(4000)]);}i.child=null;}
async function setup(i){const r=await request(i,'/api/setup',{...json('POST',{siteName:'Initial example '+i.letter,siteLanguages:['PL','UA','EN','DE','ES'],defaultLocale:i.letter==='a'?'EN':'DE',adminLocale:i.letter==='a'?'DE':'ES',email:i.email,password:i.password}),headers:{'content-type':'application/json','x-setup-token':i.secret}},null);assert.equal(r.status,200,await r.clone().text());const login=await request(i,'/api/auth/login',json('POST',{action:'start',email:i.email,password:i.password}),null);assert.equal(login.status,200);i.cookie=login.headers.getSetCookie().find(v=>v.startsWith('news_author_session=')).split(';')[0];i.token=(await login.json()).accessToken;}



const {loadServer}=await import('./load-server.mjs');
const {createPresetPage,pagePresetIds,presetSlugs}=loadServer(new URL('../app/site-pages/presets.ts',import.meta.url));
const {allPageCopies,duplicatePageBlock}=loadServer(new URL('../app/site-pages/model.ts',import.meta.url));
const locales=['PL','UA','EN','DE','ES'],tags={PL:'pl',UA:'uk',EN:'en',DE:'de',ES:'es'};
const ok=async(r,key)=>{assert.equal(r.status,200,await r.clone().text());const x=await r.json();return key?x[key]:x;};
const put=(i,id,page,revision,action='draft')=>request(i,'/api/site-pages',json('PUT',{slug:presetSlugs[id],page,revision,action}));
const read=(i,id)=>request(i,'/api/site-pages?slug='+presetSlugs[id]).then(r=>ok(r,'page'));
const html=async(i,path,headers={})=>{const r=await request(i,path,{headers},null);assert.equal(r.status,200,await r.clone().text());const body=await r.text();assert.doesNotMatch(body,/PRIVATE PROFILE/);assert.doesNotMatch(body,new RegExp('PUBLIC EXAMPLE '+(i.letter==='a'?'b':'a')));return body;};
const visible=body=>body.replace(/<script\b[^>]*>[\s\S]*?<\/script>/g,'');
try{
 for(const i of instances){await start(i);await setup(i);i.source=i.letter==='a'?'EN':'DE';i.pages={};
  const profile={name:'PUBLIC EXAMPLE '+i.letter,logoId:null,email:'contact-'+i.letter+'@example.invalid',phone:'+48 000 000 101',address:'Example street 10, Fictional town '+i.letter,worshipTimes:'Example time 10:00',socialLinks:[],seoTitle:'Example',seoDescription:'Fictional only'};
  let savedProfile=await ok(await request(i,'/api/profile',json('PUT',{profile,revision:0,action:'publish'})),'profile');
  await ok(await request(i,'/api/profile',json('PUT',{profile:{...profile,name:'PRIVATE PROFILE '+i.letter},revision:savedProfile.revision,action:'draft'})));
  for(const id of pagePresetIds){
   const page=createPresetPage(id,i.source);
   for(const [index,copy] of allPageCopies(page).entries())copy.blocks[0].html+=`<p>EXAMPLE ${i.letter} ${id} COPY ${index}</p>`;
   let saved=await ok(await put(i,id,page,0),'page');assert.equal(saved.published,null);assert.deepEqual(saved.draft,page);
   for(const locale of locales){
    assert.equal((await request(i,'/'+tags[locale]+'/strona/'+presetSlugs[id],{},null)).status,404);
    const path='/redakcja/strony/podglad/'+presetSlugs[id]+'?lang='+locale;
    assert.equal((await request(i,path,{redirect:'manual'},null)).status,307);
    const body=visible(await html(i,path,{cookie:i.cookie}));assert.match(body,new RegExp('EXAMPLE '+i.letter+' '+id));assert.match(body,new RegExp('PUBLIC EXAMPLE '+i.letter));assert.doesNotMatch(body,/PRIVATE PROFILE/);
   }
   saved=await ok(await put(i,id,page,saved.revision,'publish'),'page');
   for(const locale of locales){const body=visible(await html(i,'/'+tags[locale]+'/strona/'+presetSlugs[id]));assert.match(body,new RegExp('EXAMPLE '+i.letter+' '+id));assert.match(body,new RegExp('PUBLIC EXAMPLE '+i.letter));assert.doesNotMatch(body,/PRIVATE PROFILE/);const title=locale===i.source?page.title:page.translations[locale].title;assert.ok(body.includes(title));}
   const changed=structuredClone(page);changed.title='REVISED '+i.letter+' '+id;changed.blocks=duplicatePageBlock(changed.blocks,0);changed.blocks[1].html='<p>HIDDEN EXAMPLE '+i.letter+'</p>';changed.blocks[1].hidden=true;
   const draft=await ok(await put(i,id,changed,saved.revision),'page');
   assert.doesNotMatch(visible(await html(i,'/'+tags[i.source]+'/strona/'+presetSlugs[id])),/REVISED/);
   const preview=visible(await html(i,'/redakcja/strony/podglad/'+presetSlugs[id]+'?lang='+i.source,{cookie:i.cookie}));assert.match(preview,/REVISED/);assert.doesNotMatch(preview,/HIDDEN EXAMPLE/);
   assert.equal((await put(i,id,page,saved.revision,'publish')).status,409);
   saved=await ok(await put(i,id,changed,draft.revision,'publish'),'page');i.pages[id]=saved;
  }
  for(const table of ['church_calendar_events','church_calendar_rsvps','news_items','sermons'])assert.deepEqual(await(await api(i,'/rest/v1/'+table+'?select=id')).json(),[]);
 }
 const [a,b]=instances;
 for(const id of pagePresetIds){assert.equal((await request(a,'/api/site-pages?slug='+presetSlugs[id],{},b.token)).status,403);assert.equal((await request(a,'/api/site-pages?slug='+presetSlugs[id],{},null)).status,403);for(const i of instances){const body=visible(await html(i,'/'+tags[i.source]+'/strona/'+presetSlugs[id]));assert.match(body,new RegExp('REVISED '+i.letter));assert.doesNotMatch(body,new RegExp('PUBLIC EXAMPLE '+(i===a?'b':'a')));assert.deepEqual((await read(i,id)).draft,i.pages[id].draft);}}
 const installation=await ok(await request(a,'/api/admin/installation'));await ok(await request(a,'/api/admin/installation',json('PUT',{settings:{...installation.settings,siteLanguages:['PL','EN','DE','ES']},revision:installation.revision})));
 assert.equal((await request(a,'/uk/strona/first-visit',{},null)).status,404);assert.match(visible(await html(a,'/redakcja/strony/podglad/first-visit?lang=UA',{cookie:a.cookie})),/Перший візит/);
 await stop(a);await start(a);assert.deepEqual((await read(a,'about')).draft,a.pages.about.draft);assert.match(visible(await html(b,'/de/strona/about-us')),/REVISED b/);
 for(const port of [55884,55984])assert.equal((await(await fetch('http://127.0.0.1:'+port+'/api/v1/messages')).json()).total,0);
 console.log('PASS: three presets, two real local instances, five copies/routes, private draft/preview, published-profile-only facts, publication/conflicts, independent edits, duplicate/hide, hidden-language retention, restart, no source records or mail.');
 if(process.env.PRESETS_BROWSER_CHECK==='1'){writeFileSync(directory+'/browser.json',JSON.stringify({email:a.email,password:a.password}),{mode:0o600});console.log('BROWSER READY');process.stdin.resume();await once(process.stdin,'data');process.stdin.pause();}
}finally{for(const i of instances)await stop(i);}

import assert from 'node:assert/strict';
import { readFileSync, writeFileSync, copyFileSync } from 'node:fs';
import { spawn,spawnSync } from 'node:child_process';
import { once } from 'node:events';
import { setTimeout as delay } from 'node:timers/promises';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
const require=createRequire(import.meta.url),directory=process.env.LOCAL_DESIGN_EXTENSION_CHECK_DIR;
if(!directory?.startsWith('/tmp/community-design-check.'))throw Error('Use a dedicated temporary local fixture.');
const instances=['a','b'].map((letter,index)=>{const config=JSON.parse(readFileSync(directory+(index?'/b':'')+'/status.json'));assert.equal(config.API_URL,'http://127.0.0.1:'+(56081+index*100));return {letter,config,base:'http://127.0.0.1:'+(43910+index),port:43910+index,token:'',child:null,secret:crypto.randomUUID()+crypto.randomUUID(),email:'owner-'+crypto.randomUUID()+'@example.invalid',password:'Local-'+crypto.randomUUID()+'-Aa1!'};});
const json=(method,body)=>({method,headers:{'content-type':'application/json'},body:JSON.stringify(body)});
const api=(i,path,init={},token=i.config.SERVICE_ROLE_KEY)=>fetch(i.config.API_URL+path,{...init,headers:{apikey:i.config.ANON_KEY,authorization:'Bearer '+token,...init.headers},signal:AbortSignal.timeout(15000)});
const request=(i,path,init={},token=i.token)=>fetch(i.base+path,{...init,headers:{origin:i.base,...(token?{authorization:'Bearer '+token}:{}),...init.headers},signal:AbortSignal.timeout(15000)});
async function start(i){let log='';i.child=spawn(process.execPath,[require.resolve('next/dist/bin/next'),'start','-H','127.0.0.1','-p',String(i.port)],{cwd:directory+'/build',stdio:['ignore','pipe','pipe'],env:{...process.env,NEXT_TELEMETRY_DISABLED:'1',LOCAL_ONLY:'1',CHURCH_RSVP_ENABLED:'1',SMTP_SETTINGS_KEY:'',HOMEPAGE_IMAGE_CACHE_DIR:directory+'/'+i.letter+'/image-cache',PUBLIC_SITE_URL:i.base,SUPABASE_URL:i.config.API_URL,NEXT_PUBLIC_SUPABASE_URL:i.config.API_URL,SUPABASE_ANON_KEY:i.config.ANON_KEY,SUPABASE_SERVICE_ROLE_KEY:i.config.SERVICE_ROLE_KEY,SETUP_TOKEN:i.secret,EDITORIAL_EMAIL_2FA:'',ADMIN_EMAILS:'',CONTENT_AUTHOR_EMAILS:''}});i.child.stdout.on('data',c=>log+=c);i.child.stderr.on('data',c=>log+=c);for(let n=0;n<100;n++){if(i.child.exitCode!==null)throw Error(log);try{if(log.includes('Ready in')&&(await request(i,'/install',{},null)).ok)return;}catch{}await delay(200);}throw Error('Local app not ready');}
async function stop(i){if(i.child?.exitCode===null){i.child.kill('SIGTERM');await Promise.race([once(i.child,'exit'),delay(4000)]);}i.child=null;}
async function setup(i){const r=await request(i,'/api/setup',{...json('POST',{siteName:'Initial example '+i.letter,siteLanguages:['PL','UA','EN','DE','ES'],defaultLocale:i.letter==='a'?'EN':'DE',adminLocale:i.letter==='a'?'DE':'ES',email:i.email,password:i.password}),headers:{'content-type':'application/json','x-setup-token':i.secret}},null);assert.equal(r.status,200,await r.clone().text());const login=await request(i,'/api/auth/login',json('POST',{action:'start',email:i.email,password:i.password}),null);assert.equal(login.status,200);i.cookie=login.headers.getSetCookie().find(v=>v.startsWith('news_author_session=')).split(';')[0];i.token=(await login.json()).accessToken;}

const {loadServer}=await import('./load-server.mjs');
const {defaultDesign,designCopy}=loadServer(new URL('../app/design/model.ts',import.meta.url));
const {defaultAppearance}=loadServer(new URL('../app/design/style-model.ts',import.meta.url));
const locales=['PL','UA','EN','DE','ES'];
const ok=async(r,key)=>{assert.equal(r.status,200,await r.clone().text());const x=await r.json();return key?x[key]:x;};
const get=i=>request(i,'/api/design').then(r=>ok(r,'design'));
const put=(i,design,revision,action='draft')=>request(i,'/api/design',json('PUT',{design,revision,action}));
const history=(i,cursor)=>request(i,'/api/design?scope=history'+(cursor?'&before='+cursor:'')).then(r=>ok(r));
const version=(i,id)=>request(i,'/api/design?scope=version&version='+id).then(r=>ok(r,'version'));
const page=(i,slug)=>request(i,'/api/site-pages?slug='+slug).then(r=>ok(r,'page'));
async function migrate(i){
 const d=directory+(i.letter==='b'?'/b':'');copyFileSync(new URL('../supabase/migrations/202612220026_design_history.sql',import.meta.url),d+'/supabase/migrations/202612220026_design_history.sql');
 const r=spawnSync('supabase',['migration','up','--local','--workdir',d],{encoding:'utf8'});assert.equal(r.status,0,r.stderr);
 for(let n=0;;n++){const r=await api(i,'/rest/v1/church_site_design_history?select=version&limit=1');if(r.ok)break;assert.ok(n<40);await delay(100);}
}
try{
 if(process.env.DESIGN_EXTENSION_RESUME==='1'){for(const i of instances){await start(i);assert.equal((await ok(await request(i,'/api/setup',{},null))).installed,true);}console.log('BROWSER READY: existing fictional fixtures');process.stdin.resume();await once(process.stdin,'data');process.stdin.pause();}
 else{
 for(const i of instances){
  await start(i);await setup(i);i.source=i.letter==='a'?'EN':'DE';
  const d=defaultDesign();d.contentLocale=i.source;d.translations={};for(const lang of locales.filter(l=>l!==i.source))d.translations[lang]=Object.fromEntries(Object.entries(designCopy(d)).map(([key,v])=>[key,key.includes('href')||key.includes('Href')?v:'Fictional '+lang+' '+key]));
  i.first=await ok(await put(i,d,0,'publish'),'design');
  const draft=structuredClone(d);draft.theme.buttonRadius=24;const before=await ok(await put(i,draft,i.first.revision),'design');
  await migrate(i);assert.deepEqual(await get(i),before);
  const old=await history(i);assert.equal(old.versions.length,1);const archived=await version(i,old.versions[0].version);assert.deepEqual(archived.design,i.first.published);assert.equal(archived.revision,null);
  i.oldVersion=archived.version;i.original=structuredClone(d);
  const next=structuredClone(d);next.appearance=defaultAppearance(next.theme);next.appearance.buttonIcon='arrow';next.appearance.bodyWeight=500;next.appearance.tracking=2;next.theme.bodyFont='verdana';next.header.action.enabled=true;
  i.next=structuredClone(next);
  let entry=await ok(await put(i,next,before.revision),'design');assert.equal((await history(i)).versions.length,1);assert.deepEqual(entry.published,i.first.published);
  const pubHtml=await(await request(i,'/'+i.source.toLowerCase(),{},null)).text();assert.ok(!pubHtml.includes('--design-body-weight:500'));
  const invalid=structuredClone(next);invalid.appearance.hoverText=invalid.appearance.hoverBackground;assert.equal((await put(i,invalid,entry.revision,'publish')).status,400);
  const stale=entry.revision;entry=await ok(await put(i,next,entry.revision,'publish'),'design');assert.equal((await put(i,next,stale,'publish')).status,409);assert.equal((await history(i)).versions.length,2);
  for(const lang of locales){const path=lang==='PL'?'/':lang==='UA'?'/uk':'/'+lang.toLowerCase();const r=await request(i,path,{},null);assert.equal(r.status,200);const h=await r.text();assert.ok(h.includes('--design-body-weight:500'));assert.ok(h.includes('data-appearance="true"'));assert.ok(h.includes('design-button-content'));}
  const copies=Object.fromEntries(locales.filter(l=>l!==i.source).map(l=>[l,{title:'Fictional page '+l,description:'Fictional',blocks:[{type:'button',label:'Fictional '+l,href:'/kontakt',style:{padding:24,radius:0,align:'center',background:'#ffffff',text:'#153832',fontWeight:600,icon:'arrow'}}]}]));
  const doc={title:'Fictional styled page',description:'Fictional',contentLocale:i.source,translations:copies,showInMenu:true,menuOrder:1,blocks:[{type:'text',html:'<p>Fictional styled text</p>',style:{fontSize:22,fontWeight:600,lineHeight:170,tracking:2,padding:24}},{type:'button',label:'Fictional action',href:'/kontakt',style:{padding:24,radius:0,align:'center',background:'#ffffff',text:'#153832',icon:'chevron'}}]};
  let saved=await ok(await request(i,'/api/site-pages',json('PUT',{slug:'fictional-design',page:doc,revision:0,action:'publish'})),'page');assert.deepEqual(saved.draft.blocks,doc.blocks);
  const preview=await request(i,'/redakcja/design-preview?lang=EN',{headers:{cookie:i.cookie}},null);assert.equal(preview.status,200);assert.ok((await preview.text()).includes('noindex'));
  const badPage=structuredClone(doc);badPage.blocks[1].style.text='#ffffff';assert.equal((await request(i,'/api/site-pages',json('PUT',{slug:'fictional-design',page:badPage,revision:saved.revision,action:'publish'}))).status,400);
  const changed=structuredClone(doc);changed.blocks[1].style.padding=40;saved=await ok(await request(i,'/api/site-pages',json('PUT',{slug:'fictional-design',page:changed,revision:saved.revision,action:'draft'})),'page');assert.deepEqual(saved.published,doc);
  const beforeRestore=await page(i,'fictional-design');entry=await ok(await put(i,archived.design,entry.revision),'design');assert.deepEqual(entry.published,next);assert.equal((await history(i)).versions.length,2);entry=await ok(await put(i,entry.draft,entry.revision,'publish'),'design');assert.deepEqual(entry.published,i.first.published);assert.equal((await history(i)).versions.length,3);assert.deepEqual(await page(i,'fictional-design'),beforeRestore);
  const conflict=await Promise.all([put(i,next,entry.revision,'publish'),put(i,next,entry.revision,'publish')]);assert.deepEqual(conflict.map(r=>r.status).sort(),[200,409]);entry=await get(i);
  for(let n=0;n<18;n++)entry=await ok(await put(i,next,entry.revision,'publish'),'design');const first=await history(i);assert.equal(first.versions.length,20);assert.ok(first.nextCursor);const older=await history(i,first.nextCursor);assert.equal(older.versions.length,2);assert.equal(older.nextCursor,null);assert.equal(new Set([...first.versions,...older.versions].map(r=>r.version)).size,22);
  const privileged=await api(i,'/rest/v1/church_site_design_history?version=eq.'+archived.version,json('PATCH',{design:next}));assert.equal(privileged.status,403);
  const name='supabase_db_community-design-'+directory.split('.').at(-1)+'-'+i.letter;
  const immutable=spawnSync('docker',['exec',name,'psql','-U','postgres','-d','postgres','-v','ON_ERROR_STOP=1','-c','update church_site_design_history set design=design where version='+archived.version],{encoding:'utf8'});assert.notEqual(immutable.status,0);assert.match(immutable.stderr,/immutable/);
  for(const path of ['/api/design?scope=history','/api/design?scope=version&version='+archived.version])assert.equal((await request(i,path,{},null)).status,403);
  assert.equal((await request(i,'/api/design?scope=history&before=bad')).status,400);assert.equal((await request(i,'/api/design?scope=version&version=9999999')).status,404);
  const authorEmail='author-'+crypto.randomUUID()+'@example.invalid';await ok(await api(i,'/auth/v1/admin/users',json('POST',{email:authorEmail,password:i.password,email_confirm:true,app_metadata:{church_role:'author'}})));const author=await ok(await api(i,'/auth/v1/token?grant_type=password',json('POST',{email:authorEmail,password:i.password})));
  for(const token of [i.config.ANON_KEY,author.access_token])assert.ok(!(await api(i,'/rest/v1/church_site_design_history?select=*',{},token)).ok);
  assert.equal((await request(i,'/api/design?scope=history',{},author.access_token)).status,403);
  const snapshot=await history(i);await stop(i);await start(i);assert.deepEqual(await history(i),snapshot);assert.deepEqual((await get(i)).published,next);
 }
 const[a,b]=instances;assert.equal((await request(a,'/api/design?scope=history',{},b.token)).status,403);assert.equal((await request(b,'/api/design?scope=version&version=1',{},a.token)).status,403);
 for(const port of [56084,56184])assert.equal((await(await fetch('http://127.0.0.1:'+port+'/api/v1/messages')).json()).total,0);
 console.log('PASS: history backfill/immutability/paging, draft/public isolation, five-language restore/new publication, stale/concurrent writes, typed styles/icons/fonts/contrast, page style preservation and preview, administrator/foreign-instance boundaries, restart; empty mail.');
 if(process.env.DESIGN_EXTENSION_BROWSER_CHECK==='1'){writeFileSync(directory+'/browser.json',JSON.stringify({email:a.email,password:a.password,oldVersion:a.oldVersion}),{mode:0o600});console.log('BROWSER READY');process.stdin.resume();await once(process.stdin,'data');process.stdin.pause();}
}
}finally{for(const i of instances)await stop(i);}

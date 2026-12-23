import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { spawn,spawnSync } from 'node:child_process';
import { once } from 'node:events';
import { setTimeout as delay } from 'node:timers/promises';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
const require=createRequire(import.meta.url),directory=process.env.LOCAL_LANGUAGE_CHECK_DIR;
if(!directory?.startsWith('/tmp/community-language-check.'))throw Error('Use a dedicated temporary local fixture.');
const instances=['a','b'].map((letter,index)=>{const config=JSON.parse(readFileSync(directory+(index?'/b':'')+'/status.json'));assert.equal(config.API_URL,'http://127.0.0.1:'+(55881+index*100));return {letter,config,base:'http://127.0.0.1:'+(43900+index),port:43900+index,token:'',child:null,secret:crypto.randomUUID()+crypto.randomUUID(),email:'owner-'+crypto.randomUUID()+'@example.invalid',password:'Local-'+crypto.randomUUID()+'-Aa1!'};});
const json=(method,body)=>({method,headers:{'content-type':'application/json'},body:JSON.stringify(body)});
const api=(i,path,init={},token=i.config.SERVICE_ROLE_KEY)=>fetch(i.config.API_URL+path,{...init,headers:{apikey:i.config.ANON_KEY,authorization:'Bearer '+token,...init.headers},signal:AbortSignal.timeout(15000)});
const request=(i,path,init={},token=i.token)=>fetch(i.base+path,{...init,headers:{origin:i.base,...(token?{authorization:'Bearer '+token}:{}),...init.headers},signal:AbortSignal.timeout(15000)});
async function start(i){let log='';i.child=spawn(process.execPath,[require.resolve('next/dist/bin/next'),'start','-H','127.0.0.1','-p',String(i.port)],{cwd:fileURLToPath(new URL('../',import.meta.url)),stdio:['ignore','pipe','pipe'],env:{...process.env,NEXT_TELEMETRY_DISABLED:'1',LOCAL_ONLY:'1',CHURCH_RSVP_ENABLED:'1',SMTP_SETTINGS_KEY:'',HOMEPAGE_IMAGE_CACHE_DIR:directory+'/'+i.letter+'/image-cache',PUBLIC_SITE_URL:i.base,SUPABASE_URL:i.config.API_URL,NEXT_PUBLIC_SUPABASE_URL:i.config.API_URL,SUPABASE_ANON_KEY:i.config.ANON_KEY,SUPABASE_SERVICE_ROLE_KEY:i.config.SERVICE_ROLE_KEY,SETUP_TOKEN:i.secret,EDITORIAL_EMAIL_2FA:'',ADMIN_EMAILS:'',CONTENT_AUTHOR_EMAILS:''}});i.child.stdout.on('data',c=>log+=c);i.child.stderr.on('data',c=>log+=c);for(let n=0;n<100;n++){if(i.child.exitCode!==null)throw Error(log);try{if(log.includes('Ready in')&&(await request(i,'/install',{},null)).ok)return;}catch{}await delay(200);}throw Error('Local app not ready');}
async function stop(i){if(i.child?.exitCode===null){i.child.kill('SIGTERM');await Promise.race([once(i.child,'exit'),delay(4000)]);}i.child=null;}
async function setup(i){const r=await request(i,'/api/setup',{...json('POST',{siteName:'Initial example '+i.letter,siteLanguages:['PL','UA','EN','DE','ES'],defaultLocale:i.letter==='a'?'EN':'DE',adminLocale:i.letter==='a'?'DE':'ES',email:i.email,password:i.password}),headers:{'content-type':'application/json','x-setup-token':i.secret}},null);assert.equal(r.status,200,await r.clone().text());const login=await request(i,'/api/auth/login',json('POST',{action:'start',email:i.email,password:i.password}),null);assert.equal(login.status,200);i.cookie=login.headers.getSetCookie().find(v=>v.startsWith('news_author_session=')).split(';')[0];i.token=(await login.json()).accessToken;}


const [a,b]=instances;
const ok=async(r,key)=>{assert.equal(r.status,200,await r.clone().text());const x=await r.json();return key?x[key]:x;};
const created=async r=>{assert.equal(r.status,201,await r.clone().text());return r.json();};
const getPage=i=>request(i,'/api/site-pages?slug=example-language').then(r=>ok(r,'page'));
const putPage=(i,page,revision,action='draft',home=false)=>request(i,'/api/site-pages',json('PUT',{slug:home?'strona-glowna':'example-language',page,revision,action,...(home?{target:'home'}:{})}));
const getDesign=i=>request(i,'/api/design').then(r=>ok(r,'design'));
const putDesign=(i,design,revision,action='draft')=>request(i,'/api/design',json('PUT',{design,revision,action}));
const html=async(i,path,init={})=>{const r=await request(i,path,init,null);assert.equal(r.status,200,await r.clone().text());return r.text();};
const visible=body=>body.replace(/<script\b[^>]*>[\s\S]*?<\/script>/g,'');
const {loadServer}=await import('./load-server.mjs');const {defaultDesign,designCopy}=loadServer(new URL('../app/design/model.ts',import.meta.url));
const locales=['PL','UA','EN','DE','ES'],tags={PL:'pl',UA:'uk',EN:'en',DE:'de',ES:'es'};
try{
 for(const i of instances){await start(i);await setup(i);const user=await ok(await api(i,'/auth/v1/user',{},i.token));i.user=user.id;
  i.legacy={title:'LEGACY '+i.letter.toUpperCase(),description:'Original fictional description',showInMenu:true,menuOrder:1,blocks:[{type:'text',html:'<p>Original fictional content</p>'}]};
  await created(await api(i,'/rest/v1/template_pages',{...json('POST',{slug:'example-language',draft:i.legacy,published:i.legacy,revision:1,edited_by:i.user,published_at:new Date().toISOString()}),headers:{'content-type':'application/json',prefer:'return=representation'}}));
  i.design=defaultDesign();i.design.footer.enabled=true;i.design.footer.tagline='LEGACY FOOTER '+i.letter;
  await created(await api(i,'/rest/v1/church_site_design',{...json('POST',{id:'site',draft:i.design,published:i.design,revision:1,published_at:new Date().toISOString(),updated_by:i.user}),headers:{'content-type':'application/json',prefer:'return=representation'}}));
  const workdir=directory+(i.letter==='b'?'/b':''),project=readFileSync(workdir+'/supabase/config.toml','utf8').match(/^project_id = "([^"]+)"/m)[1];assert.match(project,/^community-languages-[-a-z0-9]+-[ab]$/);
  const migration=readFileSync(new URL('../supabase/migrations/202612220016_builder_languages.sql',import.meta.url));
  const migrated=spawnSync('docker',['exec','-i','supabase_db_'+project,'psql','-v','ON_ERROR_STOP=1','-U','postgres','-d','postgres'],{input:migration,encoding:'utf8'});assert.equal(migrated.status,0,migrated.stderr);
  const row=await getPage(i);assert.equal(row.revision,1);assert.equal(row.draft.contentLocale,i.letter==='a'?'EN':'DE');const {contentLocale,translations,...old}=row.draft;assert.deepEqual(old,i.legacy);assert.deepEqual(translations,{});
  assert.equal((await getDesign(i)).draft.contentLocale,contentLocale);assert.equal((await getDesign(i)).draft.footer.tagline,i.design.footer.tagline);
 }
 assert.equal((await request(a,'/api/design',{},b.token)).status,403);assert.equal((await request(a,'/api/site-pages',{},null)).status,403);
 for(const table of ['template_pages','church_site_design'])assert.ok(!(await api(a,'/rest/v1/'+table+'?select=*',{},a.config.ANON_KEY)).ok);
 let row=await getPage(a);const doc=structuredClone(row.draft);doc.title='PAGE EN PUBLISHED';doc.description='SEO EN FICTIONAL';doc.blocks=[{type:'text',html:'<p>CONTENT EN PUBLISHED</p>'}];doc.translations={};
 for(const locale of locales.filter(l=>l!=='EN'))doc.translations[locale]={title:'PAGE '+locale+' PUBLISHED',description:'SEO '+locale+' FICTIONAL',blocks:[{type:'text',html:'<p>CONTENT '+locale+' PUBLISHED</p>'},{type:'button',label:'BUTTON '+locale,href:'/kontakt'}]};
 row=await ok(await putPage(a,doc,row.revision),'page');assert.deepEqual(row.draft,doc);assert.equal((await ok(await request(a,'/api/site-pages?lang=UA'),'pages'))[0].title,'PAGE UA PUBLISHED');
 assert.ok(!visible(await html(a,'/es/strona/example-language')).includes('PAGE ES PUBLISHED'));
 const draftPreview=await html(a,'/redakcja/strony/podglad/example-language?lang=ES',{headers:{cookie:a.cookie}});assert.ok(draftPreview.includes('PAGE ES PUBLISHED'));assert.ok(draftPreview.includes('noindex'));assert.ok(draftPreview.includes('<html lang="es"'));assert.ok(visible(draftPreview).includes('href="/es/kontakt"'));
 const race=await Promise.all([putPage(a,doc,row.revision,'publish'),putPage(a,doc,row.revision,'publish')]);assert.deepEqual(race.map(r=>r.status).sort(),[200,409]);row=await getPage(a);
 for(const locale of locales){const body=await html(a,'/'+tags[locale]+'/strona/example-language'),publicHtml=visible(body);assert.ok(publicHtml.includes('PAGE '+locale+' PUBLISHED'));assert.ok(publicHtml.includes('<html lang="'+tags[locale]+'"'));assert.ok(publicHtml.includes('SEO '+locale+' FICTIONAL'));assert.ok(visible(await html(a,'/'+tags[locale])).includes('PAGE '+locale+' PUBLISHED'),'localized automatic menu');}
 assert.ok(!(await html(b,'/es/strona/example-language')).includes('PAGE ES PUBLISHED'));
 const draft=structuredClone(doc);draft.translations.ES.title='PRIVATE ES DRAFT';row=await ok(await putPage(a,draft,row.revision),'page');assert.ok(!visible(await html(a,'/es/strona/example-language')).includes('PRIVATE ES DRAFT'));
 assert.equal((await putPage(a,{...a.legacy,contentLocale:'EN'},row.revision)).status,409,'old clients cannot drop translations');
 let designRow=await getDesign(a),design=structuredClone(designRow.draft);design.header.action.enabled=true;design.header.action.label='ACTION EN';design.menu.links=[{id:'language-page',label:'MENU EN',href:'/strona/example-language',visible:true,newTab:false}];design.menu.autoPages=false;design.footer.tagline='FOOTER EN';design.footer.links=[{id:'language-footer',label:'FOOTER LINK EN',href:'/kontakt',visible:true,newTab:false}];design.translations={};
 const designFields=designCopy(design);for(const locale of locales.filter(l=>l!=='EN'))design.translations[locale]={...designFields,'header.action.label':'ACTION '+locale,'menu.language-page.label':'MENU '+locale,'footer.tagline':'FOOTER '+locale,'footer.links.language-footer.label':'FOOTER LINK '+locale};
 designRow=await ok(await putDesign(a,design,designRow.revision),'design');assert.ok(!visible(await html(a,'/de')).includes('FOOTER DE'));
 const designPreview=await html(a,'/redakcja/design-preview?lang=DE',{headers:{cookie:a.cookie}});assert.ok(designPreview.includes('FOOTER DE'));assert.ok(designPreview.includes('noindex'));
 const designRace=await Promise.all([putDesign(a,design,designRow.revision,'publish'),putDesign(a,design,designRow.revision,'publish')]);assert.deepEqual(designRace.map(r=>r.status).sort(),[200,409]);designRow=await getDesign(a);
 for(const locale of locales){const body=visible(await html(a,'/'+tags[locale]+'/strona/example-language'));for(const marker of ['ACTION ','MENU ','FOOTER ','FOOTER LINK '])assert.ok(body.includes(marker+locale));}
 assert.ok(!visible(await html(b,'/de')).includes('FOOTER DE'));assert.equal((await putDesign(a,{...a.design,contentLocale:'EN'},designRow.revision)).status,409);
 // The installation default determines fallback even when neither it nor the request is Polish.
 let settings=await ok(await request(a,'/api/admin/installation'));settings=await ok(await request(a,'/api/admin/installation',json('PUT',{revision:settings.revision,settings:{...settings.settings,defaultLocale:'DE',siteLanguages:['EN','DE','ES']}})));
 const missing=structuredClone(doc);delete missing.translations.ES;row=await ok(await putPage(a,missing,row.revision,'publish'),'page');assert.ok(visible(await html(a,'/es/strona/example-language')).includes('PAGE DE PUBLISHED'));assert.ok(!visible(await html(a,'/es/strona/example-language')).includes('PAGE PL PUBLISHED'));
 const partial=structuredClone(design);partial.translations.ES={'menu.language-page.label':'MENU ES ONLY'};designRow=await ok(await putDesign(a,partial,designRow.revision,'publish'),'design');const fallback=visible(await html(a,'/es/strona/example-language'));assert.ok(fallback.includes('MENU ES ONLY'));assert.ok(fallback.includes('FOOTER DE'));assert.ok(fallback.includes('ACTION DE'));
 assert.equal((await getPage(a)).draft.translations.UA.title,'PAGE UA PUBLISHED','hidden language content retained');assert.equal((await getDesign(a)).draft.translations.PL['footer.tagline'],'FOOTER PL');
 // A published translated-only image is public; draft-only images are private, including conditional cache requests.
 const form=new FormData();form.set('file',new Blob([readFileSync(new URL('../public/images/logo.png',import.meta.url))],{type:'image/png'}),'fictional.png');form.set('rightsConfirmed','true');const upload=await request(a,'/api/page-cover',{method:'POST',body:form});assert.equal(upload.status,201);const image=await upload.json();assert.equal((await request(a,image.url,{},null)).status,404);
 const imageDoc=structuredClone(missing);imageDoc.translations.ES={title:'IMAGE ES',description:'Fictional',blocks:[{type:'text',html:'<p>Image</p><img src="'+image.url+'" alt="Fictional">'}]};row=await ok(await putPage(a,imageDoc,row.revision),'page');assert.equal((await request(a,image.url,{},null)).status,404);row=await ok(await putPage(a,imageDoc,row.revision,'publish'),'page');let response=await request(a,image.url,{},null);assert.equal(response.status,200);const etag=response.headers.get('etag');
 assert.equal((await request(b,image.url,{},null)).status,404);delete imageDoc.translations.ES;row=await ok(await putPage(a,imageDoc,row.revision,'publish'),'page');assert.equal((await request(a,image.url,{headers:{'if-none-match':etag}},null)).status,404);
 // Multilingual homepage and persistence.
 await ok(await putPage(a,doc,0,'publish',true));assert.ok(visible(await html(a,'/de')).includes('PAGE DE PUBLISHED'));assert.ok(!visible(await html(b,'/de')).includes('PAGE DE PUBLISHED'));
 await stop(a);await start(a);assert.equal((await getPage(a)).draft.translations.UA.title,'PAGE UA PUBLISHED');assert.ok(visible(await html(a,'/es')).includes('PAGE ES PUBLISHED'));assert.ok(visible(await html(a,'/es')).includes('FOOTER DE'));
 // Restore all languages for browser checks without deleting any translated documents.
 settings=await ok(await request(a,'/api/admin/installation'));await ok(await request(a,'/api/admin/installation',json('PUT',{revision:settings.revision,settings:{...settings.settings,siteLanguages:locales}})));
 for(const port of [55884,55984])assert.equal((await(await fetch('http://127.0.0.1:'+port+'/api/v1/messages')).json()).total,0);
 console.log('PASS: two real local instances; legacy language migration; all five routes/SEO/menu/home; independent translations; protected previews; default-language and field-level fallback; hidden language retention; concurrent publication; private translated images and last-reference cache closure; instance isolation; restart; no mail.');
 if(process.env.LANGUAGE_BROWSER_CHECK==='1'){writeFileSync(directory+'/browser.json',JSON.stringify({email:a.email,password:a.password}),{mode:0o600});console.log('BROWSER READY');process.stdin.resume();await once(process.stdin,'data');process.stdin.pause();}
}finally{for(const i of instances)await stop(i);}

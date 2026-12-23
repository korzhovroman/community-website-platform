import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { spawn,spawnSync } from 'node:child_process';
import { once } from 'node:events';
import { setTimeout as delay } from 'node:timers/promises';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
const require=createRequire(import.meta.url),directory=process.env.LOCAL_GALLERY_CHECK_DIR;
if(!directory?.startsWith('/tmp/community-gallery-check.'))throw Error('Use a dedicated temporary local fixture.');
const instances=['a','b'].map((letter,index)=>{const config=JSON.parse(readFileSync(directory+(index?'/b':'')+'/status.json'));assert.equal(config.API_URL,'http://127.0.0.1:'+(55881+index*100));return {letter,config,base:'http://127.0.0.1:'+(43900+index),port:43900+index,token:'',child:null,secret:crypto.randomUUID()+crypto.randomUUID(),email:'owner-'+crypto.randomUUID()+'@example.invalid',password:'Local-'+crypto.randomUUID()+'-Aa1!'};});
const json=(method,body)=>({method,headers:{'content-type':'application/json'},body:JSON.stringify(body)});
const api=(i,path,init={},token=i.config.SERVICE_ROLE_KEY)=>fetch(i.config.API_URL+path,{...init,headers:{apikey:i.config.ANON_KEY,authorization:'Bearer '+token,...init.headers},signal:AbortSignal.timeout(15000)});
const request=(i,path,init={},token=i.token)=>fetch(i.base+path,{...init,headers:{origin:i.base,...(token?{authorization:'Bearer '+token}:{}),...init.headers},signal:AbortSignal.timeout(15000)});
async function start(i){let log='';i.child=spawn(process.execPath,[require.resolve('next/dist/bin/next'),'start','-H','127.0.0.1','-p',String(i.port)],{cwd:fileURLToPath(new URL('../',import.meta.url)),stdio:['ignore','pipe','pipe'],env:{...process.env,NEXT_TELEMETRY_DISABLED:'1',LOCAL_ONLY:'1',CHURCH_RSVP_ENABLED:'1',SMTP_SETTINGS_KEY:'',HOMEPAGE_IMAGE_CACHE_DIR:directory+'/'+i.letter+'/image-cache',PUBLIC_SITE_URL:i.base,SUPABASE_URL:i.config.API_URL,NEXT_PUBLIC_SUPABASE_URL:i.config.API_URL,SUPABASE_ANON_KEY:i.config.ANON_KEY,SUPABASE_SERVICE_ROLE_KEY:i.config.SERVICE_ROLE_KEY,SETUP_TOKEN:i.secret,EDITORIAL_EMAIL_2FA:'',ADMIN_EMAILS:'',CONTENT_AUTHOR_EMAILS:''}});i.child.stdout.on('data',c=>log+=c);i.child.stderr.on('data',c=>log+=c);for(let n=0;n<100;n++){if(i.child.exitCode!==null)throw Error(log);try{if(log.includes('Ready in')&&(await request(i,'/install',{},null)).ok)return;}catch{}await delay(200);}throw Error('Local app not ready');}
async function stop(i){if(i.child?.exitCode===null){i.child.kill('SIGTERM');await Promise.race([once(i.child,'exit'),delay(4000)]);}i.child=null;}
async function setup(i){const r=await request(i,'/api/setup',{...json('POST',{siteName:'Initial example '+i.letter,siteLanguages:['PL','UA','EN','DE','ES'],defaultLocale:i.letter==='a'?'EN':'DE',adminLocale:i.letter==='a'?'DE':'ES',email:i.email,password:i.password}),headers:{'content-type':'application/json','x-setup-token':i.secret}},null);assert.equal(r.status,200,await r.clone().text());const login=await request(i,'/api/auth/login',json('POST',{action:'start',email:i.email,password:i.password}),null);assert.equal(login.status,200);i.cookie=login.headers.getSetCookie().find(v=>v.startsWith('news_author_session=')).split(';')[0];i.token=(await login.json()).accessToken;}



const [a,b]=instances;
const ok=async(r,key)=>{assert.equal(r.status,200,await r.clone().text());const x=await r.json();return key?x[key]:x;};
const getPage=i=>request(i,'/api/site-pages?slug=example-blocks').then(r=>ok(r,'page'));
const putPage=(i,page,revision,action='draft',home=false)=>request(i,'/api/site-pages',json('PUT',{slug:home?'strona-glowna':'example-blocks',page,revision,action,...(home?{target:'home'}:{})}));
const getProfile=i=>request(i,'/api/profile').then(r=>ok(r,'profile'));
const putProfile=(i,profile,revision,action='draft')=>request(i,'/api/profile',json('PUT',{profile,revision,action})).then(r=>ok(r,'profile'));
const html=async(i,path,init={})=>{const r=await request(i,path,init,null);assert.equal(r.status,200,await r.clone().text());return r.text();};
const visible=body=>body.replace(/<script\b[^>]*>[\s\S]*?<\/script>/g,'');
const contactsHtml=body=>(visible(body).match(/<section class="builder-contacts"[\s\S]*?<\/section>/g)??[]).join('');

const {loadServer}=await import('./load-server.mjs'),{defaultDesign}=loadServer(new URL('../app/design/model.ts',import.meta.url));
const sharp=require('sharp');
async function upload(i,color,name){const bytes=await sharp({create:{width:800,height:600,channels:3,background:color}}).png().toBuffer();writeFileSync(directory+'/'+name+'.png',bytes);const form=new FormData();form.set('file',new Blob([bytes],{type:'image/png'}),name+'.png');form.set('rightsConfirmed','true');const response=await request(i,'/api/page-cover',{method:'POST',body:form});assert.equal(response.status,201);return response.json();}
const media=(id,alt)=>({id:crypto.randomUUID(),imageId:id,alt,caption:'Caption '+alt});
const locales=['PL','UA','EN','DE','ES'],tags={PL:'pl',UA:'uk',EN:'en',DE:'de',ES:'es'};
const setting=i=>request(i,'/api/admin/installation').then(r=>ok(r));
const setSetting=(i,settings,revision,token=i.token)=>request(i,'/api/admin/installation',json('PUT',{settings,revision}),token);
try{
 for(const i of instances){await start(i);await setup(i);}
 const photos=await Promise.all([upload(a,'#b7c8b3','first'),upload(a,'#dbad7b','second'),upload(a,'#7b9ead','hidden')]);const own=await upload(b,'#9b8cb7','other');
 for(const photo of photos){assert.equal((await request(a,photo.url,{},null)).status,404);assert.equal((await request(a,photo.url)).status,200);assert.equal((await request(b,photo.url,{},null)).status,404);}
 const gallery={type:'gallery',title:'GALLERY EN',columns:3,images:photos.slice(0,2).map((photo,n)=>media(photo.imageId,'ALT EN '+n))};
 const doc={title:'GALLERY PAGE EN',description:'Fictional local images',showInMenu:true,menuOrder:1,contentLocale:'EN',translations:{},blocks:[gallery,{...gallery,title:'HIDDEN GALLERY',hidden:true,images:[media(photos[2].imageId,'PRIVATE PHOTO')]}]};
 for(const l of locales.filter(l=>l!=='EN'))doc.translations[l]={title:'GALLERY PAGE '+l,description:'Fictional '+l,blocks:[{...structuredClone(gallery),title:'GALLERY '+l,images:gallery.images.map((image,n)=>({...image,alt:'ALT '+l+' '+n,caption:'CAPTION '+l+' '+n}))}]};
 let row=await ok(await putPage(a,doc,0),'page');assert.equal((await request(a,photos[0].url,{},null)).status,404);assert.equal((await request(a,'/en/strona/example-blocks',{},null)).status,404);
 const preview=await html(a,'/redakcja/strony/podglad/example-blocks?lang=DE',{headers:{cookie:a.cookie}});assert.ok(preview.includes('CAPTION DE 0'));assert.ok(!preview.includes('PRIVATE PHOTO'));
 assert.equal((await putPage(b,doc,0)).status,400,'foreign image IDs cannot be saved');assert.equal((await request(b,'/api/site-pages?slug=example-blocks',{},a.token)).status,403);
 row=await ok(await putPage(a,doc,row.revision,'publish'),'page');let response=await request(a,photos[0].url,{},null);assert.equal(response.status,200);const etag=response.headers.get('etag');
 for(const l of locales){const body=await html(a,'/'+tags[l]+'/strona/example-blocks');assert.ok(body.includes(l==='EN'?'Caption ALT EN 0':'CAPTION '+l+' 0'));assert.ok(body.includes('alt="ALT '+l+' 0"'));assert.ok(!body.includes(photos[2].url));}
 assert.equal((await request(a,photos[2].url,{},null)).status,404);
 const bad=structuredClone(doc);bad.blocks[0].images[0].alt='';assert.equal((await putPage(a,bad,row.revision,'publish')).status,400);assert.equal((await putPage(a,{...doc,blocks:[{...gallery,images:[{...gallery.images[0],imageId:'https://example.invalid/a.png'}]}]},row.revision)).status,400);
 const reordered=structuredClone(doc);reordered.blocks[0].images.reverse();reordered.blocks[0].images[0].caption='DRAFT CAPTION';row=await ok(await putPage(a,reordered,row.revision),'page');assert.ok(!(await html(a,'/en/strona/example-blocks')).includes('DRAFT CAPTION'));assert.ok((await html(a,'/redakcja/strony/podglad/example-blocks?lang=EN',{headers:{cookie:a.cookie}})).includes('DRAFT CAPTION'));
 const race=await Promise.all([putPage(a,reordered,row.revision,'publish'),putPage(a,reordered,row.revision,'publish')]);assert.deepEqual(race.map(r=>r.status).sort(),[200,409]);row=await getPage(a);assert.equal(row.published.blocks[0].images[0].imageId,photos[1].imageId);
 const hidden=structuredClone(reordered);hidden.blocks[0].hidden=true;row=await ok(await putPage(a,hidden,row.revision,'publish'),'page');assert.equal((await request(a,photos[0].url,{},null)).status,200,'another published language keeps the file public');
 for(const copy of Object.values(hidden.translations))copy.blocks[0].hidden=true;
 row=await ok(await putPage(a,hidden,row.revision),'page');assert.equal((await request(a,photos[0].url,{},null)).status,200,'draft visibility cannot revoke published media');row=await ok(await putPage(a,hidden,row.revision,'publish'),'page');assert.equal((await request(a,photos[0].url,{headers:{'if-none-match':etag}},null)).status,404);assert.equal((await request(a,photos[0].url)).status,200);
 // Existing inline and cover blocks retain the same publication contract.
 const cover={type:'cover',title:'EXAMPLE COVER',description:'',imageId:photos[0].imageId,imageAlt:'Example',buttonLabel:'',buttonHref:'',layout:'split',imagePosition:'center'};
 row=await ok(await putPage(a,{...doc,translations:{},blocks:[cover]},row.revision,'publish'),'page');assert.equal((await request(a,photos[0].url,{},null)).status,200);
 row=await ok(await putPage(a,{...doc,translations:{},blocks:[{type:'text',html:'<p><img src="'+photos[0].url+'" alt="Example"></p>'}]},row.revision,'publish'),'page');assert.equal((await request(a,photos[0].url,{},null)).status,200);
 row=await ok(await putPage(a,doc,row.revision,'publish'),'page');await ok(await putPage(a,doc,0,'publish',true));
 const bdoc={...doc,translations:{},blocks:[{...gallery,images:[media(own.imageId,'OTHER INSTANCE')]}]};await ok(await putPage(b,bdoc,0,'publish'));assert.equal((await request(b,own.url,{},null)).status,200);assert.equal((await request(a,own.url,{},null)).status,404);
 let settings=await setting(a);assert.equal((await setSetting(a,{...settings.settings,glassEnabled:'no'},settings.revision)).status,400);assert.equal((await setSetting(a,{...settings.settings,glassEnabled:false},settings.revision,b.token)).status,403);
 settings=await ok(await setSetting(a,{...settings.settings,glassEnabled:false},settings.revision));assert.equal(settings.settings.glassEnabled,false);assert.ok((await html(a,'/en/strona/example-blocks')).includes('data-glass-enabled="false"'));assert.equal((await setting(b)).settings.glassEnabled,undefined);
 const {glassEnabled,...oldClient}=settings.settings;settings=await ok(await setSetting(a,oldClient,settings.revision));assert.equal(settings.settings.glassEnabled,false,'old clients retain the stored preference');
 const design=defaultDesign();design.contentLocale='EN';design.translations={};let result=await request(a,'/api/design',json('PUT',{design,revision:0,action:'publish'}));assert.equal(result.status,200);assert.ok((await html(a,'/en/strona/example-blocks')).includes('data-glass-enabled="false"'));
 const toggles=await Promise.all([setSetting(a,{...settings.settings,glassEnabled:true},settings.revision),setSetting(a,{...settings.settings,glassEnabled:true},settings.revision)]);assert.deepEqual(toggles.map(r=>r.status).sort(),[200,409]);settings=await setting(a);assert.equal(settings.settings.glassEnabled,true);assert.ok((await html(a,'/en/strona/example-blocks')).includes('data-glass-enabled="true"'));
 await stop(a);await start(a);assert.equal((await setting(a)).settings.glassEnabled,true);assert.deepEqual((await getPage(a)).draft.blocks[0].images,doc.blocks[0].images);
 for(const port of [55884,55984])assert.equal((await(await fetch('http://127.0.0.1:'+port+'/api/v1/messages')).json()).total,0);
 console.log('PASS: gallery private upload/drafts/preview, five-language alt/captions, reordering and atomic publication, hidden/shared-reference media and ETag revocation, legacy covers/inline images, two-instance isolation; typed revisioned glass settings with old-client preservation and restart; no mail.');
 if(process.env.GALLERY_BROWSER_CHECK==='1'){writeFileSync(directory+'/browser.json',JSON.stringify({email:a.email,password:a.password}),{mode:0o600});console.log('BROWSER READY');process.stdin.resume();await once(process.stdin,'data');process.stdin.pause();}
}finally{for(const i of instances)await stop(i);}

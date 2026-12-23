import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { spawn,spawnSync } from 'node:child_process';
import { once } from 'node:events';
import { setTimeout as delay } from 'node:timers/promises';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
const require=createRequire(import.meta.url),directory=process.env.LOCAL_BLOCK_CHECK_DIR;
if(!directory?.startsWith('/tmp/community-block-check.'))throw Error('Use a dedicated temporary local fixture.');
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
const {loadServer}=await import('./load-server.mjs');const {defaultContactsBlock,duplicatePageBlock,writePageLocale,resolvePage}=loadServer(new URL('../app/site-pages/model.ts',import.meta.url));
const locales=['PL','UA','EN','DE','ES'],tags={PL:'pl',UA:'uk',EN:'en',DE:'de',ES:'es'};
try{
 for(const i of instances){await start(i);await setup(i);}
 const contacts=defaultContactsBlock(),hiddenCover={type:'cover',title:'HIDDEN EMPTY COVER',description:'',imageId:null,imageAlt:'',buttonLabel:'',buttonHref:'',layout:'split',imagePosition:'center',hidden:true};
 const doc={title:'BLOCK PAGE EN',description:'Fictional page',showInMenu:true,menuOrder:1,contentLocale:'EN',translations:{},blocks:[{...contacts,title:'CONTACTS EN'},{type:'text',html:'<p>VISIBLE EN ORIGINAL</p>'},{type:'text',html:'<p>HIDDEN SECRET EN</p>',hidden:true},hiddenCover]};
 for(const locale of locales.filter(l=>l!=='EN'))doc.translations[locale]={title:'BLOCK PAGE '+locale,description:'Fictional '+locale,blocks:[{...contacts,title:'CONTACTS '+locale},{type:'text',html:'<p>VISIBLE '+locale+' ORIGINAL</p>'},{type:'text',html:'<p>HIDDEN SECRET '+locale+'</p>',hidden:true}]};
 for(const i of instances)await ok(await putPage(i,doc,0,'publish'));
 assert.equal(contactsHtml(await html(a,'/en/strona/example-blocks')),'','no published profile produces no contacts or fictional legacy fallback');
 const profile=i=>({name:'EXAMPLE COMMUNITY '+i.letter.toUpperCase(),logoId:null,email:'contact.'+i.letter+'@example.invalid',phone:i.letter==='a'?'+48 000 000 101':'+49 000 000 202',address:'EXAMPLE ADDRESS '+i.letter,worshipTimes:'EXAMPLE SUNDAY '+i.letter,socialLinks:[{label:'EXAMPLE SOCIAL '+i.letter,url:'https://example.invalid/'+i.letter}],seoTitle:'EXAMPLE SEO '+i.letter,seoDescription:'Fictional profile'});
 let pa=await putProfile(a,profile(a),0),pb=await putProfile(b,profile(b),0);
 const emptyPreview=await html(a,'/redakcja/strony/podglad/example-blocks?lang=EN',{headers:{cookie:a.cookie}});assert.equal(contactsHtml(emptyPreview),'');assert.ok(!emptyPreview.includes(profile(a).email));
 pa=await putProfile(a,profile(a),pa.revision,'publish');pb=await putProfile(b,profile(b),pb.revision,'publish');
 for(const locale of locales){const body=await html(a,'/'+tags[locale]+'/strona/example-blocks'),contact=contactsHtml(body);for(const field of ['name','email','phone','address','worshipTimes'])assert.ok(contact.includes(profile(a)[field]),locale+' '+field);assert.ok(contact.includes('EXAMPLE SOCIAL a'));assert.ok(body.includes('CONTACTS '+locale));assert.ok(!body.includes('HIDDEN SECRET'));assert.ok(!body.includes('HIDDEN EMPTY COVER'));assert.ok(!body.includes(profile(b).email));}
 assert.ok(contactsHtml(await html(b,'/de/strona/example-blocks')).includes(profile(b).email));assert.equal((await request(b,'/api/site-pages?slug=example-blocks',{},a.token)).status,403);
 for(const table of ['template_pages','church_site_profile'])assert.ok(!(await api(a,'/rest/v1/'+table+'?select=*',{},a.config.ANON_KEY)).ok);
 let row=await getPage(a);const revisionBefore=row.revision,changed={...profile(a),name:'UPDATED PUBLISHED COMMUNITY A',email:'updated.a@example.invalid'};
 pa=await putProfile(a,changed,pa.revision);assert.ok(!contactsHtml(await html(a,'/en/strona/example-blocks')).includes(changed.email));assert.ok(!(await html(a,'/redakcja/strony/podglad/example-blocks?lang=EN',{headers:{cookie:a.cookie}})).includes(changed.email));
 pa=await putProfile(a,changed,pa.revision,'publish');assert.ok(contactsHtml(await html(a,'/en/strona/example-blocks')).includes(changed.email));assert.equal((await getPage(a)).revision,revisionBefore,'profile publication needs no page republication');
 const copied=duplicatePageBlock(doc.blocks,1);copied[2].html='<p>COPIED EN PRIVATE</p>';copied[2].hidden=true;
 let next=writePageLocale(doc,'EN',{...doc,blocks:copied});next.translations.DE.blocks[0].showEmail=false;
 row=await ok(await putPage(a,next,row.revision),'page');assert.equal(row.draft.blocks.length,5);assert.equal(row.draft.blocks[2].hidden,true);assert.equal(row.draft.blocks[1].html,'<p>VISIBLE EN ORIGINAL</p>');assert.equal(row.draft.translations.ES.blocks.length,3);
 assert.ok(contactsHtml(await html(a,'/de/strona/example-blocks')).includes(changed.email),'draft presentation does not alter public contacts');
 const preview=await html(a,'/redakcja/strony/podglad/example-blocks?lang=DE',{headers:{cookie:a.cookie}});assert.ok(!contactsHtml(preview).includes(changed.email));assert.ok(!preview.includes('COPIED EN PRIVATE'));assert.ok(preview.includes('noindex'));
 const race=await Promise.all([putPage(a,next,row.revision,'publish'),putPage(a,next,row.revision,'publish')]);assert.deepEqual(race.map(r=>r.status).sort(),[200,409]);row=await getPage(a);
 assert.ok(!contactsHtml(await html(a,'/de/strona/example-blocks')).includes(changed.email));assert.ok(contactsHtml(await html(a,'/es/strona/example-blocks')).includes(changed.email));assert.ok(!visible(await html(a,'/en/strona/example-blocks')).includes('COPIED EN PRIVATE'));
 for(const patch of [{hidden:'yes'},{type:'contacts',title:'',showName:true,showEmail:true,showPhone:true,showAddress:true,showWorshipTimes:true,showSocialLinks:true,email:'override@example.invalid'}])assert.equal((await putPage(a,{...next,blocks:[patch]},row.revision)).status,400);
 const imageForm=new FormData();imageForm.set('file',new Blob([readFileSync(new URL('../public/images/logo.png',import.meta.url))],{type:'image/png'}),'example.png');imageForm.set('rightsConfirmed','true');let response=await request(a,'/api/page-cover',{method:'POST',body:imageForm});assert.equal(response.status,201);const image=await response.json();assert.equal((await request(a,image.url,{},null)).status,404);
 const cover={type:'cover',title:'VISIBLE COVER ONE',description:'Fictional',imageId:image.imageId,imageAlt:'Fictional image',buttonLabel:'',buttonHref:'',layout:'split',imagePosition:'center'};
 let imageDoc={...next,blocks:duplicatePageBlock([cover],0)};imageDoc.blocks[1].title='VISIBLE COVER TWO';row=await ok(await putPage(a,imageDoc,row.revision,'publish'),'page');response=await request(a,image.url,{},null);assert.equal(response.status,200);const etag=response.headers.get('etag');
 imageDoc=structuredClone(imageDoc);imageDoc.blocks[0].hidden=true;row=await ok(await putPage(a,imageDoc,row.revision,'publish'),'page');assert.equal((await request(a,image.url,{},null)).status,200,'visible duplicate preserves public media');
 imageDoc.blocks[1].hidden=true;row=await ok(await putPage(a,imageDoc,row.revision),'page');assert.equal((await request(a,image.url,{},null)).status,200,'a private visibility draft cannot revoke published media');assert.ok(!(await html(a,'/redakcja/strony/podglad/example-blocks?lang=EN',{headers:{cookie:a.cookie}})).includes(image.url));
 row=await ok(await putPage(a,imageDoc,row.revision,'publish'),'page');assert.equal((await request(a,image.url,{headers:{'if-none-match':etag}},null)).status,404);assert.equal((await request(a,image.url)).status,200,'administrator retains access to hidden images');assert.equal((await request(b,image.url,{},null)).status,404);
 const inlineDoc={...imageDoc,blocks:[{type:'text',html:'<p>Hidden inline</p><img src="'+image.url+'" alt="Example">',hidden:true}]};row=await ok(await putPage(a,inlineDoc,row.revision,'publish'),'page');assert.equal((await request(a,image.url,{},null)).status,404);
 inlineDoc.blocks[0].hidden=false;row=await ok(await putPage(a,inlineDoc,row.revision,'publish'),'page');assert.equal((await request(a,image.url,{},null)).status,200);
 // Keep the image referenced only in another published language.
 inlineDoc.blocks[0].hidden=true;inlineDoc.translations.ES.blocks.push({...cover,title:'SPANISH VISIBLE COVER'});row=await ok(await putPage(a,inlineDoc,row.revision,'publish'),'page');assert.equal((await request(a,image.url,{},null)).status,200);
 inlineDoc.translations.ES.blocks.at(-1).hidden=true;row=await ok(await putPage(a,inlineDoc,row.revision,'publish'),'page');assert.equal((await request(a,image.url,{headers:{'if-none-match':etag}},null)).status,404);
 // Leave a representative multilingual document for the browser checks.
 row=await ok(await putPage(a,next,row.revision,'publish'),'page');await ok(await putPage(a,next,0,'publish',true));assert.ok(contactsHtml(await html(a,'/es')).includes(changed.email));
 await stop(a);await start(a);assert.equal((await getPage(a)).draft.blocks[2].hidden,true);assert.ok(contactsHtml(await html(a,'/en/strona/example-blocks')).includes(changed.email));assert.ok(contactsHtml(await html(b,'/de/strona/example-blocks')).includes(profile(b).email));
 for(const port of [55884,55984])assert.equal((await(await fetch('http://127.0.0.1:'+port+'/api/v1/messages')).json()).total,0);
 console.log('PASS: two real local instances; five languages; duplicate/hidden persistence and atomic publication; hidden content absent from public/preview; contacts use published profile only, update without page republication, and remain isolated; per-language contact visibility; typed presentation-only input; hidden cover/inline privacy, duplicate/shared-language references and ETag revocation; restart; no mail.');
 if(process.env.BLOCK_BROWSER_CHECK==='1'){writeFileSync(directory+'/browser.json',JSON.stringify({email:a.email,password:a.password}),{mode:0o600});console.log('BROWSER READY');process.stdin.resume();await once(process.stdin,'data');process.stdin.pause();}
}finally{for(const i of instances)await stop(i);}

import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { setTimeout as delay } from 'node:timers/promises';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
const require=createRequire(import.meta.url),directory=process.env.LOCAL_BUILDER_CHECK_DIR;
if(!directory?.startsWith('/tmp/community-builder-check.'))throw Error('Use a dedicated temporary local fixture.');
const instances=['a','b'].map((letter,index)=>{const config=JSON.parse(readFileSync(directory+(index?'/b':'')+'/status.json'));assert.equal(config.API_URL,'http://127.0.0.1:'+(55881+index*100));return {letter,config,base:'http://127.0.0.1:'+(43900+index),port:43900+index,token:'',child:null,secret:crypto.randomUUID()+crypto.randomUUID(),email:'owner-'+crypto.randomUUID()+'@example.invalid',password:'Local-'+crypto.randomUUID()+'-Aa1!'};});
const json=(method,body)=>({method,headers:{'content-type':'application/json'},body:JSON.stringify(body)});
const api=(i,path,init={},token=i.config.SERVICE_ROLE_KEY)=>fetch(i.config.API_URL+path,{...init,headers:{apikey:i.config.ANON_KEY,authorization:'Bearer '+token,...init.headers},signal:AbortSignal.timeout(15000)});
const request=(i,path,init={},token=i.token)=>fetch(i.base+path,{...init,headers:{origin:i.base,...(token?{authorization:'Bearer '+token}:{}),...init.headers},signal:AbortSignal.timeout(15000)});
async function start(i){let log='';i.child=spawn(process.execPath,[require.resolve('next/dist/bin/next'),'start','-H','127.0.0.1','-p',String(i.port)],{cwd:fileURLToPath(new URL('../',import.meta.url)),stdio:['ignore','pipe','pipe'],env:{...process.env,NEXT_TELEMETRY_DISABLED:'1',LOCAL_ONLY:'1',HOMEPAGE_IMAGE_CACHE_DIR:directory+'/'+i.letter+'/image-cache',PUBLIC_SITE_URL:i.base,SUPABASE_URL:i.config.API_URL,NEXT_PUBLIC_SUPABASE_URL:i.config.API_URL,SUPABASE_ANON_KEY:i.config.ANON_KEY,SUPABASE_SERVICE_ROLE_KEY:i.config.SERVICE_ROLE_KEY,SETUP_TOKEN:i.secret,EDITORIAL_EMAIL_2FA:'',ADMIN_EMAILS:'',CONTENT_AUTHOR_EMAILS:''}});i.child.stdout.on('data',c=>log+=c);i.child.stderr.on('data',c=>log+=c);for(let n=0;n<100;n++){if(i.child.exitCode!==null)throw Error(log);try{if(log.includes('Ready in')&&(await request(i,'/install',{},null)).ok)return;}catch{}await delay(200);}throw Error('Local app not ready');}
async function stop(i){if(i.child?.exitCode===null){i.child.kill('SIGTERM');await Promise.race([once(i.child,'exit'),delay(4000)]);}i.child=null;}
async function setup(i){const r=await request(i,'/api/setup',{...json('POST',{siteName:'Initial example '+i.letter,siteLanguages:['PL','UA','EN','DE','ES'],defaultLocale:'EN',adminLocale:'DE',email:i.email,password:i.password}),headers:{'content-type':'application/json','x-setup-token':i.secret}},null);assert.equal(r.status,200,await r.clone().text());const login=await request(i,'/api/auth/login',json('POST',{action:'start',email:i.email,password:i.password}),null);assert.equal(login.status,200);i.cookie=login.headers.getSetCookie().find(v=>v.startsWith('news_author_session=')).split(';')[0];i.token=(await login.json()).accessToken;}

const [a,b]=instances;
const ok=async(response,key)=>{assert.equal(response.status,200,await response.clone().text());const body=await response.json();return key?body[key]:body;};
const getPage=(i,slug)=>request(i,'/api/site-pages?slug='+slug);
const putPage=(i,slug,page,revision,action='draft')=>request(i,'/api/site-pages',json('PUT',{slug,page,revision,action,...(slug==='strona-glowna'?{target:'home'}:{})}));
const putTheme=(i,theme,revision,action='draft')=>request(i,'/api/theme',json('PUT',{theme,revision,action}));
const html=async(i,path,init={})=>{const r=await request(i,path,init,null);assert.equal(r.status,200);return r.text();};
try{
 for(const i of instances){await start(i);await setup(i);}
 for(const path of ['/api/site-pages','/api/theme']){assert.equal((await request(a,path,{},null)).status,403);assert.equal((await request(b,path,{},a.token)).status,403);}
 let response=await api(a,'/auth/v1/admin/users',json('POST',{email:'author-'+crypto.randomUUID()+'@example.invalid',password:a.password,email_confirm:true,app_metadata:{church_role:'author'}}));assert.equal(response.status,200);const authorEmail=(await response.json()).email;
 response=await api(a,'/auth/v1/token?grant_type=password',json('POST',{email:authorEmail,password:a.password}),a.config.ANON_KEY);const author=(await response.json()).access_token;assert.ok(author);
 for(const path of ['/api/site-pages','/api/theme'])assert.equal((await request(a,path,{},author)).status,403);
 const original=await html(a,'/');assert.ok(!original.includes('published-site-theme'));
 const png=readFileSync(new URL('../public/images/logo.png',import.meta.url));
 const upload=(token=a.token,bytes=png,type='image/png')=>{const form=new FormData();form.set('file',new Blob([bytes],{type}),'fictional-image.png');form.set('rightsConfirmed','true');return request(a,'/api/page-cover',{method:'POST',body:form},token);};
 assert.equal((await upload(author)).status,403);assert.equal((await upload(a.token,Buffer.from('<svg></svg>'),'image/svg+xml')).status,400);
 response=await upload();assert.equal(response.status,201,await response.clone().text());const cover=await response.json();
 assert.equal((await request(a,cover.url,{},null)).status,404);assert.equal((await request(a,cover.url,{},author)).status,404);assert.equal((await request(a,cover.url)).status,200);
 const page={title:'EXAMPLE PAGE PUBLISHED',description:'Fictional page description',showInMenu:true,menuOrder:10,blocks:[{type:'cover',title:'EXAMPLE COVER',description:'Fictional photograph',imageId:cover.imageId,imageAlt:'Synthetic shape',buttonLabel:'Events',buttonHref:'/wydarzenia',layout:'split',imagePosition:'center'},{type:'text',html:'<p>Fictional text</p>'},{type:'video',url:'https://youtu.be/abcdefghijk'},{type:'gathering',title:'Example meeting',time:'Sunday 10:00',location:'Example street'},{type:'button',label:'Contact',href:'/kontakt'}]};
 assert.equal((await putPage(b,'example-page',page,0)).status,400,'foreign storage reference is refused');
 assert.equal((await request(a,'/api/site-pages',json('PUT',{slug:'strona-glowna',page,revision:0,action:'publish'}))).status,400);
 let entry=await ok(await putPage(a,'example-page',page,0),'page');assert.equal(entry.published,null);
 assert.equal((await request(a,'/strona/example-page',{},null)).status,404);assert.ok(!(await html(a,'/')).includes(page.title));
 assert.equal((await request(a,'/redakcja/strony/podglad/example-page',{redirect:'manual'},null)).status,307);
 const preview=await html(a,'/redakcja/strony/podglad/example-page',{headers:{cookie:a.cookie}});assert.ok(preview.includes(page.title));assert.ok(preview.includes('noindex'));
 assert.equal((await request(a,'/api/site-pages',{...json('PUT',{slug:'example-page',page,revision:entry.revision,action:'publish'}),headers:{'content-type':'application/json',origin:b.base}})).status,403);
 const race=await Promise.all([putPage(a,'example-page',page,entry.revision,'publish'),putPage(a,'example-page',page,entry.revision,'publish')]);assert.deepEqual(race.map(r=>r.status).sort(),[200,409]);entry=await ok(await getPage(a,'example-page'),'page');
 for(const lang of ['pl','uk','en','de','es']){const publicHtml=await html(a,'/'+lang+'/strona/example-page');assert.ok(publicHtml.includes(page.title));assert.ok(publicHtml.includes(page.description));assert.ok(!publicHtml.includes('<iframe'));}
 assert.ok((await html(a,'/')).includes('/strona/example-page'));assert.ok(!(await html(b,'/')).includes(page.title));
 assert.ok((await html(a,'/sitemap.xml')).includes('/en/strona/example-page'));assert.ok(!(await html(b,'/sitemap.xml')).includes('/strona/example-page'));
 response=await request(a,cover.url,{},null);assert.equal(response.status,200);const etag=response.headers.get('etag');assert.ok(etag);assert.equal((await request(a,cover.url,{headers:{'if-none-match':etag}},null)).status,304);assert.equal((await request(b,cover.url,{},null)).status,404);
 assert.ok(!(await api(a,'/storage/v1/object/public/site-media/page-covers/'+cover.imageId+'.webp',{},a.config.ANON_KEY)).ok);assert.ok(!(await api(a,'/storage/v1/object/authenticated/site-media/page-covers/'+cover.imageId+'.webp',{},a.token)).ok);
 for(const table of ['template_pages','church_site_theme'])assert.ok(!(await api(a,'/rest/v1/'+table+'?select=*',{},a.config.ANON_KEY)).ok);
 const draft={...page,title:'PRIVATE NEW DRAFT',blocks:[{type:'text',html:'<p>New draft</p>'}]};entry=await ok(await putPage(a,'example-page',draft,entry.revision),'page');assert.equal(entry.published.title,page.title);assert.ok(!(await html(a,'/strona/example-page')).includes(draft.title));
 const inline={...page,title:'INLINE SHARED IMAGE',showInMenu:false,blocks:[{type:'text',html:'<p>Image inside text</p><img src="'+cover.url+'" alt="Synthetic shape"><img src="https://tracker.example.invalid/x.png" onerror="alert(1)"><script>alert(1)</script>'}]};
 const shared=await ok(await putPage(a,'shared-image',inline,0,'publish'),'page');assert.ok(!shared.draft.blocks[0].html.includes('tracker'));assert.ok(!shared.draft.blocks[0].html.includes('script'));assert.ok(shared.draft.blocks[0].html.includes(cover.url));
 entry=await ok(await putPage(a,'example-page',draft,entry.revision,'publish'),'page');assert.equal((await request(a,cover.url,{},null)).status,200,'inline image keeps the shared asset published');
 const noImage={...inline,blocks:[{type:'text',html:'<p>Image removed</p>'}]};await ok(await putPage(a,'shared-image',noImage,shared.revision,'publish'));assert.equal((await request(a,cover.url,{headers:{'if-none-match':etag}},null)).status,404,'last published reference removal closes cached image access');
 let themeEntry=await ok(await request(a,'/api/theme'),'theme');const theme={...themeEntry.draft,background:'#edf3f8',text:'#15283c',accent:'#264c73',bodyFont:'humanist',buttonRadius:26};
 themeEntry=await ok(await putTheme(a,theme,0),'theme');assert.equal(themeEntry.published,null);assert.ok(!(await html(a,'/')).includes('published-site-theme'));
 const inaccessible={...theme,text:theme.background};themeEntry=await ok(await putTheme(a,inaccessible,themeEntry.revision),'theme');assert.equal((await putTheme(a,inaccessible,themeEntry.revision,'publish')).status,400);
 const themeRace=await Promise.all([putTheme(a,theme,themeEntry.revision,'publish'),putTheme(a,theme,themeEntry.revision,'publish')]);assert.deepEqual(themeRace.map(r=>r.status).sort(),[200,409]);themeEntry=await ok(await request(a,'/api/theme'),'theme');
 assert.ok((await html(a,'/')).includes('--theme-background:#edf3f8'));assert.ok(!(await html(b,'/')).includes('published-site-theme'));assert.ok(!(await html(a,'/redakcja')).includes('class="published-site-theme"'));
 await ok(await putTheme(a,{...theme,background:'#ffffff'},themeEntry.revision));assert.ok((await html(a,'/')).includes('--theme-background:#edf3f8'));assert.equal((await ok(await request(b,'/api/theme'),'theme')).revision,0);
 const home={...page,title:'EXAMPLE BUILDER HOME',blocks:[{type:'text',html:'<p>FICTIONAL HOME CONTENT</p>'}]};let homeEntry=await ok(await putPage(a,'strona-glowna',home,0),'page');assert.ok(!(await html(a,'/')).includes(home.title));homeEntry=await ok(await putPage(a,'strona-glowna',home,homeEntry.revision,'publish'),'page');assert.ok((await html(a,'/')).includes(home.title));assert.ok(!(await html(b,'/')).includes(home.title));assert.equal(homeEntry.draft.showInMenu,false);
 await ok(await putPage(a,'strona-glowna',{...home,title:'PRIVATE HOME DRAFT'},homeEntry.revision));assert.ok((await html(a,'/')).includes(home.title));
 await stop(a);await start(a);assert.ok((await html(a,'/')).includes(home.title));assert.equal((await ok(await getPage(a,'strona-glowna'),'page')).draft.title,'PRIVATE HOME DRAFT');assert.ok((await html(a,'/')).includes('--theme-background:#edf3f8'));
 console.log('PASS: two real local Supabase instances; roles/CSRF/RLS; private saved preview; all five routes; home fallback/publication; page/theme revisions and concurrent saves; contrast gating; draft isolation; inline sanitization; private Storage and last-reference cache closure; independent instances; restart persistence.');
 if(process.env.BUILDER_BROWSER_CHECK==='1'){writeFileSync(directory+'/browser.json',JSON.stringify({email:a.email,password:a.password}),{mode:0o600});console.log('BROWSER READY');process.stdin.resume();await once(process.stdin,'data');process.stdin.pause();}
}finally{for(const i of instances)await stop(i);}

import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { setTimeout as delay } from 'node:timers/promises';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
const require=createRequire(import.meta.url),directory=process.env.LOCAL_DESIGN_CHECK_DIR;
if(!directory?.startsWith('/tmp/community-design-check.'))throw Error('Use a dedicated temporary local fixture.');
const instances=['a','b'].map((letter,index)=>{const config=JSON.parse(readFileSync(directory+(index?'/b':'')+'/status.json'));assert.equal(config.API_URL,'http://127.0.0.1:'+(55881+index*100));return {letter,config,base:'http://127.0.0.1:'+(43900+index),port:43900+index,token:'',child:null,secret:crypto.randomUUID()+crypto.randomUUID(),email:'owner-'+crypto.randomUUID()+'@example.invalid',password:'Local-'+crypto.randomUUID()+'-Aa1!'};});
const json=(method,body)=>({method,headers:{'content-type':'application/json'},body:JSON.stringify(body)});
const api=(i,path,init={},token=i.config.SERVICE_ROLE_KEY)=>fetch(i.config.API_URL+path,{...init,headers:{apikey:i.config.ANON_KEY,authorization:'Bearer '+token,...init.headers},signal:AbortSignal.timeout(15000)});
const request=(i,path,init={},token=i.token)=>fetch(i.base+path,{...init,headers:{origin:i.base,...(token?{authorization:'Bearer '+token}:{}),...init.headers},signal:AbortSignal.timeout(15000)});
async function start(i){let log='';i.child=spawn(process.execPath,[require.resolve('next/dist/bin/next'),'start','-H','127.0.0.1','-p',String(i.port)],{cwd:fileURLToPath(new URL('../',import.meta.url)),stdio:['ignore','pipe','pipe'],env:{...process.env,NEXT_TELEMETRY_DISABLED:'1',LOCAL_ONLY:'1',CHURCH_RSVP_ENABLED:'1',SMTP_SETTINGS_KEY:'',HOMEPAGE_IMAGE_CACHE_DIR:directory+'/'+i.letter+'/image-cache',PUBLIC_SITE_URL:i.base,SUPABASE_URL:i.config.API_URL,NEXT_PUBLIC_SUPABASE_URL:i.config.API_URL,SUPABASE_ANON_KEY:i.config.ANON_KEY,SUPABASE_SERVICE_ROLE_KEY:i.config.SERVICE_ROLE_KEY,SETUP_TOKEN:i.secret,EDITORIAL_EMAIL_2FA:'',ADMIN_EMAILS:'',CONTENT_AUTHOR_EMAILS:''}});i.child.stdout.on('data',c=>log+=c);i.child.stderr.on('data',c=>log+=c);for(let n=0;n<100;n++){if(i.child.exitCode!==null)throw Error(log);try{if(log.includes('Ready in')&&(await request(i,'/install',{},null)).ok)return;}catch{}await delay(200);}throw Error('Local app not ready');}
async function stop(i){if(i.child?.exitCode===null){i.child.kill('SIGTERM');await Promise.race([once(i.child,'exit'),delay(4000)]);}i.child=null;}
async function setup(i){const r=await request(i,'/api/setup',{...json('POST',{siteName:'Initial example '+i.letter,siteLanguages:['PL','UA','EN','DE','ES'],defaultLocale:'PL',adminLocale:'PL',email:i.email,password:i.password}),headers:{'content-type':'application/json','x-setup-token':i.secret}},null);assert.equal(r.status,200,await r.clone().text());const login=await request(i,'/api/auth/login',json('POST',{action:'start',email:i.email,password:i.password}),null);assert.equal(login.status,200);i.cookie=login.headers.getSetCookie().find(v=>v.startsWith('news_author_session=')).split(';')[0];i.token=(await login.json()).accessToken;}

const [a,b]=instances;
const ok=async(response,key)=>{assert.equal(response.status,200,await response.clone().text());const body=await response.json();return key?body[key]:body;};
const html=async(i,path,init={})=>{const response=await request(i,path,init,null);assert.equal(response.status,200);return response.text();};
const get=i=>request(i,'/api/design').then(r=>ok(r,'design'));
const put=(i,design,revision,action='draft')=>request(i,'/api/design',json('PUT',{design,revision,action}));
try{
 for(const i of instances){await start(i);await setup(i);}
 for(const width of [320,480,640,768,960,1280,1920])assert.equal((await request(a,'/_next/image?url=%2Fimages%2Fcommunity.jpg&w='+width+'&q=75',{},null)).status,200,'bundled responsive image '+width);
 assert.equal((await request(a,'/api/design',{},null)).status,403);assert.equal((await request(b,'/api/design',{},a.token)).status,403);
 let response=await api(a,'/auth/v1/admin/users',json('POST',{email:'author-'+crypto.randomUUID()+'@example.invalid',password:a.password,email_confirm:true,app_metadata:{church_role:'author'}}));const authorEmail=(await response.json()).email;
 response=await api(a,'/auth/v1/token?grant_type=password',json('POST',{email:authorEmail,password:a.password}),a.config.ANON_KEY);const author=(await response.json()).access_token;assert.ok(author);
 for(const method of ['GET','PUT'])assert.equal((await request(a,'/api/design',method==='GET'?{}:json('PUT',{}),author)).status,403);
 for(const token of [a.config.ANON_KEY,author])assert.ok(!(await api(a,'/rest/v1/church_site_design?select=*',{},token)).ok);
 let legacy=await ok(await request(a,'/api/theme'),'theme');legacy=await ok(await request(a,'/api/theme',json('PUT',{theme:{...legacy.draft,buttonRadius:26},revision:0,action:'publish'})),'theme');
 assert.ok((await html(a,'/')).includes('--theme-button-radius:26px'));
 let entry=await get(a);assert.equal(entry.draft.theme.buttonRadius,26);assert.equal(entry.revision,0);const d=structuredClone(entry.draft);
 d.theme={...d.theme,buttonRadius:0,bodyFont:'humanist',headingFont:'serif',background:'#17261f',text:'#f4f6ed',accent:'#b9d8bb'};
 d.colors={surface:'#21382b',muted:'#c2cdbd',border:'#637764',headerBackground:'#21382b',headerText:'#f4f6ed',footerBackground:'#101c16',footerText:'#f4f6ed'};
 d.header.layout='center';d.header.position='static';d.header.action={enabled:true,label:'EXAMPLE VISIT',href:'/kontakt'};d.footer.enabled=true;d.footer.layout='stacked';d.footer.tagline='EXAMPLE DESIGN FOOTER';d.menu.links[0].label='EXAMPLE MENU';
 assert.equal((await request(a,'/api/design',{...json('PUT',{design:d,revision:0,action:'draft'}),headers:{'content-type':'application/json',origin:b.base}})).status,403);
 assert.equal((await request(a,'/api/design',json('PUT',{design:d,revision:0,action:'draft',extra:true}))).status,400);
 assert.equal((await request(a,'/api/design',json('PUT',{design:d,revision:0,action:'draft',extra:'x'.repeat(327700)}))).status,413);
 entry=await ok(await put(a,d,0),'design');assert.equal(entry.published,null);const before=await html(a,'/');assert.ok(!before.includes(d.footer.tagline));assert.ok(!before.includes('class="site-design'));
 assert.equal((await request(a,'/redakcja/design-preview',{redirect:'manual'},null)).status,307);
 const preview=await html(a,'/redakcja/design-preview',{headers:{cookie:a.cookie}});assert.ok(preview.includes('noindex'));assert.ok(preview.includes(d.footer.tagline));
 assert.equal((await request(a,'/api/theme',json('PUT',{theme:legacy.draft,revision:legacy.revision,action:'publish'}))).status,409,'legacy writes cannot diverge after unified document creation');
 const bad=structuredClone(d);bad.colors.headerText=bad.colors.headerBackground;let inaccessible=await ok(await put(a,bad,entry.revision),'design');assert.equal((await put(a,bad,inaccessible.revision,'publish')).status,400);
 const race=await Promise.all([put(a,d,inaccessible.revision,'publish'),put(a,d,inaccessible.revision,'publish')]);assert.deepEqual(race.map(r=>r.status).sort(),[200,409]);entry=await get(a);
 for(const route of ['/','/wydarzenia','/kontakt','/o-nas','/kazania','/aktualnosci','/wesprzyj-nas','/en/wydarzenia']){const body=await html(a,route);for(const value of ['--design-radius:0px','--theme-font-body:Trebuchet MS','EXAMPLE MENU',d.footer.tagline,'design-header-center','design-footer-stacked'])assert.ok(body.includes(value),route+' '+value);}
 assert.ok(!(await html(a,'/redakcja')).includes('class="site-design'));
 assert.equal((await get(b)).revision,0);assert.ok(!(await html(b,'/')).includes(d.footer.tagline));
 const next=structuredClone(d);next.footer.tagline='PRIVATE DESIGN DRAFT';entry=await ok(await put(a,next,entry.revision),'design');assert.ok(!(await html(a,'/')).includes(next.footer.tagline));
 await stop(a);await start(a);assert.equal((await get(a)).draft.footer.tagline,next.footer.tagline);assert.ok((await html(a,'/')).includes(d.footer.tagline));
 const page={title:'EXAMPLE BUILDER PAGE',description:'Fictional page',showInMenu:true,menuOrder:10,blocks:[{type:'text',html:'<p>Fictional text</p>'},{type:'button',label:'Example contact',href:'/kontakt'}]};await ok(await request(a,'/api/site-pages',json('PUT',{slug:'example-page',page,revision:0,action:'publish'})));
 assert.ok((await html(a,'/strona/example-page')).includes('class="site-design'));assert.ok((await html(a,'/')).includes('/strona/example-page'));
 // Return the published design to the editor for browser verification.
 entry=await ok(await put(a,d,entry.revision),'design');
 const event={title:'EXAMPLE DESIGN WORKSHOP',description:'Fictional local calendar entry',location:'Example room',localStart:'2035-06-03T11:00',localEnd:'2035-06-03T12:00',recurrence:'none',recurrenceCount:1,rsvpEnabled:true,capacity:1,rsvpFields:{firstName:true,lastName:false,phone:false},coverId:null};await ok(await request(a,'/api/calendar',json('PUT',{event,id:null,revision:0,action:'publish'})));
 for(const port of [55884,55984])assert.equal((await (await fetch('http://127.0.0.1:'+port+'/api/v1/messages')).json()).total,0);
 console.log('PASS: isolated real local Auth/Postgres; authorization/CSRF/RLS/size limits; legacy theme import/write lock; private combined drafts and authenticated noindex preview; contrast gating; atomic concurrent publication; public module propagation; independent instances and restart persistence; no mail.');
 if(process.env.DESIGN_BROWSER_CHECK==='1'){writeFileSync(directory+'/browser.json',JSON.stringify({email:a.email,password:a.password}),{mode:0o600});console.log('BROWSER READY');process.stdin.resume();await once(process.stdin,'data');process.stdin.pause();}
}finally{for(const i of instances)await stop(i);}

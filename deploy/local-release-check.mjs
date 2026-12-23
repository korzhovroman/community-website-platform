import assert from 'node:assert/strict';
import {readFileSync,writeFileSync,readdirSync,rmSync} from 'node:fs';
import {spawn,spawnSync} from 'node:child_process';
import {once} from 'node:events';
import {setTimeout as delay} from 'node:timers/promises';
import {createHash} from 'node:crypto';
import {loadServer} from './load-server.mjs';
const directory=process.env.LOCAL_RELEASE_CHECK_DIR,phase=process.env.RELEASE_CHECK_PHASE??'seed';
if(!directory?.startsWith('/tmp/community-release-check.')||!['seed','verify','browser','migration'].includes(phase))throw Error('Use only a dedicated local release fixture.');
const root=directory+'/build',config=JSON.parse(readFileSync(directory+'/status.json'));assert.equal(config.API_URL,'http://127.0.0.1:56581');const base='http://127.0.0.1:43918';
const envModule=await import(root+'/deploy/server/config.mjs'),env=envModule.parseEnv(root+'/.env.local');
if(phase==='migration'){
 const run=()=>spawnSync(process.execPath,['deploy/server/manage.mjs','migrate'],{cwd:root,encoding:'utf8'});
 assert.equal(run().status,0,'unchanged migrations repeat successfully');
 const first=readdirSync(root+'/supabase/migrations').filter(x=>x.endsWith('.sql')).sort()[0],path=root+'/supabase/migrations/'+first,original=readFileSync(path);
 try{writeFileSync(path,Buffer.concat([original,Buffer.from('\n-- disposable changed-migration check\n')]));const result=run();assert.notEqual(result.status,0);assert.match(result.stdout,/checksum mismatch/i);}finally{writeFileSync(path,original);}
 const server=envModule.serverConfig(root),sql=text=>{const r=spawnSync('docker',['exec','-i',server.database,'psql','-X','-U','postgres','-d','postgres','-v','ON_ERROR_STOP=1'],{input:text,encoding:'utf8'});assert.equal(r.status,0,r.stderr);};
 sql('alter schema community_deploy rename to community_deploy_held;');
 try{const result=run();assert.notEqual(result.status,0);assert.match(result.stdout,/Refusing an untracked or populated database/);}finally{sql('alter schema community_deploy_held rename to community_deploy;');}
 const {migrationScript}=await import('./server/migrate.mjs'),testDatabase='community_guard_'+crypto.randomUUID().replaceAll('-','');
 sql('create database '+testDatabase+';');
 try{
  const args=['exec','-i',server.database,'psql','-X','-U','postgres','-d',testDatabase,'-q','-v','ON_ERROR_STOP=1'];
  let result=spawnSync('docker',args,{input:'create schema auth; create table auth.users(id uuid); create schema storage; create table storage.objects(id uuid); create table public.legacy_content(id integer); insert into public.legacy_content values(1);',encoding:'utf8'});assert.equal(result.status,0,result.stderr);
  result=spawnSync('docker',args,{input:migrationScript(root),encoding:'utf8'});assert.notEqual(result.status,0);assert.match(result.stdout,/Refusing an untracked or populated database/);
  result=spawnSync('docker',args,{input:"select to_regclass('community_deploy.migrations') is null as unchanged;",encoding:'utf8'});assert.equal(result.status,0);assert.match(result.stdout,/t/);
 }finally{sql('drop database '+testDatabase+' with (force);');}
 console.log('PASS: migration repeat, changed-SQL refusal, populated untracked and legacy-content-only database refusal.');process.exit(0);
}
const json=(method,body)=>({method,headers:{'content-type':'application/json'},body:JSON.stringify(body)});
let token='',child;
const request=(path,init={},auth=token)=>fetch(base+path,{...init,headers:{origin:base,...(auth?{authorization:'Bearer '+auth}:{}),...init.headers},signal:AbortSignal.timeout(20000)});
const ok=async(r,key)=>{assert.equal(r.status,200,await r.clone().text());const x=await r.json();return key?x[key]:x;};
const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
async function start(){let log='';child=spawn(process.execPath,[root+'/deploy/server/manage.mjs','start'],{cwd:root,env:{...process.env,CHURCH_RSVP_ENABLED:'1',NEXT_TELEMETRY_DISABLED:'1'},stdio:['ignore','pipe','pipe']});child.stdout.on('data',x=>log+=x);child.stderr.on('data',x=>log+=x);for(let n=0;n<160;n++){if(child.exitCode!==null)throw Error(log);try{if(log.includes('Ready in')&&(await request('/api/setup',{},null)).ok)return;}catch{}await delay(200);}throw Error(log||'App not ready');}
async function stop(){if(child?.exitCode===null){child.kill('SIGTERM');await Promise.race([once(child,'exit'),delay(10000)]);assert.notEqual(child.exitCode,null,'app manager must stop its child');}child=null;}
let credentials=phase==='seed'?{email:'owner-'+crypto.randomUUID()+'@example.invalid',password:'Local-'+crypto.randomUUID()+'-Aa1!'}:JSON.parse(readFileSync(directory+'/browser.json'));
async function login(){const result=await ok(await request('/api/auth/login',json('POST',{action:'start',email:credentials.email,password:credentials.password}),null));assert.ok(result.accessToken);token=result.accessToken;}
async function snapshot(){const out={};for(const path of ['/api/profile','/api/site-pages?slug=release-example','/api/theme','/api/news?scope=editor','/api/sermons?scope=editor','/api/calendar?scope=editor','/api/privacy','/api/rsvp-consent?scope=editor','/api/calendar?scope=attendees&occurrenceId='+credentials.occurrence])out[path]=await ok(await request(path));return out;}
if(phase==='verify')rmSync(root+'/.next/cache/homepage-images',{recursive:true,force:true});
try{
 await start();
 if(phase==='seed'){
  const settings={siteName:'Fictional release community',siteLanguages:['PL','UA','EN','DE','ES'],defaultLocale:'EN',adminLocale:'EN',timeZone:'Europe/Warsaw',...credentials};
  assert.equal((await request('/api/setup',{...json('POST',settings),headers:{'content-type':'application/json','x-setup-token':'wrong'}},null)).status,403);
  await ok(await request('/api/setup',{...json('POST',settings),headers:{'content-type':'application/json','x-setup-token':env.SETUP_TOKEN}},null));await login();writeFileSync(directory+'/browser.json',JSON.stringify(credentials),{mode:0o600});
  assert.equal((await request('/api/setup',{...json('POST',settings),headers:{'content-type':'application/json','x-setup-token':env.SETUP_TOKEN}},null)).status,409);
  const bytes=readFileSync(root+'/public/images/logo.png');const upload=async()=>{const form=new FormData();form.set('file',new Blob([bytes],{type:'image/png'}),'fictional.png');form.set('rightsConfirmed','true');const r=await request('/api/profile-logo',{method:'POST',body:form});assert.equal(r.status,201,await r.clone().text());return r.json();};
  const logo=await upload(),privateLogo=await upload();credentials.logo=logo.url;credentials.privateLogo=privateLogo.url;
  const profile={name:'Fictional release community',logoId:logo.logoId,email:'contact@example.invalid',phone:'+48 000 000 000',address:'Example street 12',socialLinks:[],worshipTimes:'Sunday 10:00',seoTitle:'Fictional release website',seoDescription:'Synthetic local acceptance'};
  let saved=await ok(await request('/api/profile',json('PUT',{profile,revision:0,action:'publish'})),'profile');await ok(await request('/api/profile',json('PUT',{profile:{...profile,name:'PRIVATE RESTORE DRAFT',logoId:privateLogo.logoId},revision:saved.revision,action:'draft'})));
  const galleryPhotos=[];for(let i=0;i<2;i++){const form=new FormData();form.set('file',new Blob([bytes],{type:'image/png'}),'fictional-gallery.png');form.set('rightsConfirmed','true');const response=await request('/api/page-cover',{method:'POST',body:form});assert.equal(response.status,201);galleryPhotos.push(await response.json());}
  const page={title:'Fictional release page',description:'Local only',showInMenu:true,menuOrder:1,contentLocale:'EN',translations:{},blocks:[{type:'gallery',title:'Fictional gallery',columns:2,images:galleryPhotos.map((photo,i)=>({id:crypto.randomUUID(),imageId:photo.imageId,alt:'Fictional gallery photo '+(i+1),caption:'Fictional caption '+(i+1)}))},{type:'text',html:'<p>Fictional published welcome.</p>'},{type:'contacts',title:'Contact',showName:true,showEmail:true,showPhone:true,showAddress:true,showWorshipTimes:true,showSocialLinks:false},{type:'button',label:'Calendar',href:'/wydarzenia'}]};
  for(const locale of ['PL','UA','DE','ES'])page.translations[locale]={title:'Fictional '+locale,description:'Local '+locale,blocks:structuredClone(page.blocks)};
  saved=await ok(await request('/api/site-pages',json('PUT',{slug:'release-example',page,revision:0,action:'publish'})),'page');await ok(await request('/api/site-pages',json('PUT',{slug:'release-example',page:{...page,title:'PRIVATE PAGE DRAFT'},revision:saved.revision,action:'draft'})));
  const theme=await ok(await request('/api/theme'),'theme');await ok(await request('/api/theme',json('PUT',{theme:theme.draft,revision:theme.revision,action:'publish'})));
  const {emptyPrivacy}=loadServer(new URL('../app/privacy/model.ts',import.meta.url));const policy=emptyPrivacy('EN');for(const locale of ['PL','UA','EN','DE','ES'])policy.translations[locale]={title:'Fictional privacy '+locale,body:'<p>Fictional local policy '+locale+'</p>'};await ok(await request('/api/privacy',json('PUT',{policy,revision:0,action:'publish'})));
  const consent=(await ok(await request('/api/rsvp-consent?scope=editor'),'consent')).settings;consent.enabled=true;for(const locale of ['PL','UA','EN','DE','ES'])consent.texts[locale]='Fictional consent '+locale;await ok(await request('/api/rsvp-consent',json('PUT',{settings:consent,revision:0})));
  const {initialCalendarDraft}=loadServer(new URL('../app/calendar/model.ts',import.meta.url));await ok(await request('/api/calendar',json('PUT',{id:null,revision:0,action:'publish',event:{...initialCalendarDraft,title:'Fictional release event',description:'Local recovery check',location:'Example room',localStart:'2090-06-15T10:00',localEnd:'2090-06-15T11:00',timeZone:'Europe/Warsaw',rsvpEnabled:true,capacity:3}})));
  credentials.occurrence=(await ok(await request('/api/calendar',{},null))).occurrences[0].id;
  const v=await ok(await request('/api/rsvp-consent?lang=EN',{},null),'consent'),proof=Object.fromEntries(['revision','policyVersion','locale','textLocale','policyLocale'].map(k=>[k,v[k]]));proof.accepted=true;
  const booking=await request('/api/event-rsvp',json('POST',{action:'register',occurrenceId:credentials.occurrence,contact:'attendee@example.invalid',details:{},consent:proof}),null);assert.equal(booking.status,201,await booking.clone().text());credentials.cancelToken=(await booking.json()).cancelToken;
  await ok(await request('/api/smtp',json('POST',{action:'save',revision:0,smtp:{host:'127.0.0.1',port:56585,user:'',password:'fictional-secret-preserved',from:'website@example.invalid'}})));
  credentials.logoHash=hash(Buffer.from(await(await request(credentials.logo,{},null)).arrayBuffer()));assert.equal((await request(credentials.privateLogo,{},null)).status,404);credentials.privateHash=hash(Buffer.from(await(await request(credentials.privateLogo)).arrayBuffer()));
  credentials.rawMedia=[];for(const path of [credentials.logo,credentials.privateLogo].map(url=>'site-media/profile-logos/'+url.split('/').at(-1)+'.webp').concat(galleryPhotos.map(p=>'site-media/page-covers/'+p.imageId+'.webp'))){const r=await fetch(config.API_URL+'/storage/v1/object/'+path,{headers:{apikey:config.ANON_KEY,authorization:'Bearer '+config.SERVICE_ROLE_KEY}});assert.equal(r.status,200);credentials.rawMedia.push({path,hash:hash(Buffer.from(await r.arrayBuffer()))});}
  writeFileSync(directory+'/browser.json',JSON.stringify(credentials),{mode:0o600});writeFileSync(directory+'/expected.json',JSON.stringify(await snapshot()),{mode:0o600});console.log('PASS: distribution production start, fresh installation, five languages, private/public drafts/media, consent and booking seeded.');
 }else{
  await login();if(phase==='verify'){
   assert.deepEqual(await snapshot(),JSON.parse(readFileSync(directory+'/expected.json')));
   assert.equal(hash(Buffer.from(await(await request(credentials.logo,{},null)).arrayBuffer())),credentials.logoHash);assert.equal((await request(credentials.privateLogo,{},null)).status,404);assert.equal(hash(Buffer.from(await(await request(credentials.privateLogo)).arrayBuffer())),credentials.privateHash);
   for(const media of credentials.rawMedia){const r=await fetch(config.API_URL+'/storage/v1/object/'+media.path,{headers:{apikey:config.ANON_KEY,authorization:'Bearer '+config.SERVICE_ROLE_KEY}});assert.equal(r.status,200);assert.equal(hash(Buffer.from(await r.arrayBuffer())),media.hash,'exact restored Storage bytes independent of gateway transformations and caches');assert.equal((await fetch(config.API_URL+'/storage/v1/object/public/'+media.path,{headers:{apikey:config.ANON_KEY}})).ok,false);}
   const settings=await ok(await request('/api/smtp'),'settings');assert.equal(settings.hasPassword,true);assert.equal(settings.enabled,false);
   await ok(await request('/api/smtp',json('POST',{action:'test',revision:settings.revision})));
   const mailbox=await(await fetch(config.API_URL.replace('56581','56584')+'/api/v1/messages')).json();assert.ok(mailbox.messages.some(m=>m.To.some(to=>to.Address===credentials.email)),'restored encryption key decrypts saved SMTP secret and sends only to local receiver');
   assert.ok((await fetch(config.API_URL.replace('56581','56584')+'/api/v1/messages',{method:'DELETE'})).ok);
   const cancel=await ok(await request('/api/event-rsvp',json('POST',{action:'cancel',token:credentials.cancelToken}),null));assert.equal(cancel.status,'cancelled');
   assert.equal((await (await fetch(config.API_URL.replace('56581','56584')+'/api/v1/messages')).json()).total,0);
   for(const locale of ['pl','uk','en','de','es'])assert.equal((await request('/'+locale+'/strona/release-example',{},null)).status,200);
   console.log('PASS: actual recovered accounts/drafts/publications/consent/registration/private media and pre-backup cancellation code; five languages; no mail.');
  }else{console.log('BROWSER READY: fictional local release fixture');process.stdin.resume();await Promise.race([once(process.stdin,'data'),once(process,'SIGTERM')]);process.stdin.pause();}
 }
}finally{await stop();}

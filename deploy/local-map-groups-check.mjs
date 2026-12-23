import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { setTimeout as delay } from 'node:timers/promises';
import { createRequire } from 'node:module';
const require=createRequire(import.meta.url),directory=process.env.LOCAL_MAP_GROUPS_CHECK_DIR;
if(!directory?.startsWith('/tmp/community-map-groups-check.'))throw Error('Use a dedicated temporary local fixture.');
const instances=['a','b'].map((letter,index)=>{const config=JSON.parse(readFileSync(directory+(index?'/b':'')+'/status.json'));assert.equal(config.API_URL,'http://127.0.0.1:'+(56081+index*100));return {letter,config,base:'http://127.0.0.1:'+(43910+index),port:43910+index,token:'',child:null,secret:crypto.randomUUID()+crypto.randomUUID(),email:'owner-'+crypto.randomUUID()+'@example.invalid',password:'Local-'+crypto.randomUUID()+'-Aa1!'};});
const json=(method,body)=>({method,headers:{'content-type':'application/json'},body:JSON.stringify(body)});
const api=(i,path,init={},token=i.config.SERVICE_ROLE_KEY)=>fetch(i.config.API_URL+path,{...init,headers:{apikey:i.config.ANON_KEY,authorization:'Bearer '+token,...init.headers},signal:AbortSignal.timeout(15000)});
const request=(i,path,init={},token=i.token)=>fetch(i.base+path,{...init,headers:{origin:i.base,...(token?{authorization:'Bearer '+token}:{}),...init.headers},signal:AbortSignal.timeout(15000)});
async function start(i){let log='';i.child=spawn(process.execPath,[require.resolve('next/dist/bin/next'),'start','-H','127.0.0.1','-p',String(i.port)],{cwd:directory+'/build',stdio:['ignore','pipe','pipe'],env:{...process.env,NEXT_TELEMETRY_DISABLED:'1',LOCAL_ONLY:'1',CHURCH_RSVP_ENABLED:'1',SMTP_SETTINGS_KEY:'',HOMEPAGE_IMAGE_CACHE_DIR:directory+'/'+i.letter+'/image-cache',PUBLIC_SITE_URL:i.base,SUPABASE_URL:i.config.API_URL,NEXT_PUBLIC_SUPABASE_URL:i.config.API_URL,SUPABASE_ANON_KEY:i.config.ANON_KEY,SUPABASE_SERVICE_ROLE_KEY:i.config.SERVICE_ROLE_KEY,SETUP_TOKEN:i.secret,EDITORIAL_EMAIL_2FA:'',ADMIN_EMAILS:'',CONTENT_AUTHOR_EMAILS:''}});i.child.stdout.on('data',c=>log+=c);i.child.stderr.on('data',c=>log+=c);for(let n=0;n<100;n++){if(i.child.exitCode!==null)throw Error(log);try{if(log.includes('Ready in')&&(await request(i,'/install',{},null)).ok)return;}catch{}await delay(200);}throw Error('Local app not ready');}
async function stop(i){if(i.child?.exitCode===null){i.child.kill('SIGTERM');await Promise.race([once(i.child,'exit'),delay(4000)]);}i.child=null;}
async function setup(i){const r=await request(i,'/api/setup',{...json('POST',{siteName:'Initial example '+i.letter,siteLanguages:['PL','UA','EN','DE','ES'],defaultLocale:i.letter==='a'?'EN':'DE',adminLocale:i.letter==='a'?'DE':'ES',email:i.email,password:i.password}),headers:{'content-type':'application/json','x-setup-token':i.secret}},null);assert.equal(r.status,200,await r.clone().text());const login=await request(i,'/api/auth/login',json('POST',{action:'start',email:i.email,password:i.password}),null);assert.equal(login.status,200);i.cookie=login.headers.getSetCookie().find(v=>v.startsWith('news_author_session=')).split(';')[0];i.token=(await login.json()).accessToken;}

const {loadServer}=await import('./load-server.mjs');
const {defaultProfile}=loadServer(new URL('../app/profile/model.ts',import.meta.url));
const {defaultHomeBlock}=loadServer(new URL('../app/homepage-model.ts',import.meta.url));
const {emptyPage}=loadServer(new URL('../app/site-pages/model.ts',import.meta.url));
const ok=async(r,key)=>{assert.equal(r.status,200,await r.clone().text());const x=await r.json();return key?x[key]:x;};
const tags={PL:'pl',UA:'uk',EN:'en',DE:'de',ES:'es'},locales=Object.keys(tags);
const html=async(i,path,headers={})=>(await okText(await request(i,path,{headers},null))).replace(/<script\b[^>]*>[\s\S]*?<\/script>/g,'');
async function okText(r){assert.equal(r.status,200,await r.clone().text());return r.text();}
const profile=i=>request(i,'/api/profile').then(r=>ok(r,'profile'));
const saveProfile=(i,p,revision,action='draft')=>request(i,'/api/profile',json('PUT',{profile:p,revision,action})).then(r=>ok(r,'profile'));
const page=i=>request(i,'/api/site-pages?slug=example-map-groups').then(r=>ok(r,'page'));
const savePage=(i,p,revision,action='draft')=>request(i,'/api/site-pages',json('PUT',{slug:'example-map-groups',page:p,revision,action})).then(r=>ok(r,'page'));
const saveGroup=(i,block,revision,action='draft')=>request(i,'/api/homepage',json('PUT',{block,revision,action})).then(r=>ok(r,'item'));
try{
 for(const i of instances){
  await start(i);await setup(i);
  i.path='/en/strona/example-map-groups';
  const blocks=locale=>[{type:'map',title:'MAP '+i.letter+' '+locale,zoom:15,style:{radius:0,padding:16}},{type:'groups',title:'GROUPS '+i.letter+' '+locale,limit:4,layout:'cards'}];
  const p={...emptyPage(),title:'Example page '+i.letter,contentLocale:'EN',blocks:blocks('EN'),translations:Object.fromEntries(locales.filter(l=>l!=='EN').map(l=>[l,{title:'Example '+l,description:'',blocks:blocks(l)}]))};
  i.page=await savePage(i,p,0,'publish');
  let body=await html(i,i.path);assert.ok(!body.includes('builder-map-placeholder'));assert.ok(!body.includes('href="/en/wydarzenia/gathering-'));
  i.profile={...defaultProfile,name:'Fictional community '+i.letter,address:'Example address '+i.letter,mapPoint:{latitude:0,longitude:i.letter==='a'?0:1}};
  let entry=await saveProfile(i,i.profile,0);assert.equal(entry.published,null);assert.ok(!(await html(i,i.path)).includes('builder-map-placeholder'));
  entry=await saveProfile(i,i.profile,entry.revision,'publish');
  body=await html(i,i.path);assert.ok(body.includes('builder-map-placeholder'));assert.ok(body.includes('Example address '+i.letter));assert.ok(!/<iframe|\/export\/embed\.html/.test(body));
  const working={...i.profile,address:'PRIVATE MAP ADDRESS '+i.letter,mapPoint:{latitude:2,longitude:3}};
  entry=await saveProfile(i,working,entry.revision);body=await html(i,i.path);assert.ok(!body.includes(working.address));assert.ok(body.includes('mlat=0'));
  // Legacy clients retain a point; an explicit null removes it.
  const legacy={...working};delete legacy.mapPoint;entry=await saveProfile(i,legacy,entry.revision);assert.deepEqual(entry.draft.mapPoint,working.mapPoint);
  entry=await saveProfile(i,{...i.profile,mapPoint:null},entry.revision,'publish');assert.ok(!(await html(i,i.path)).includes('builder-map-placeholder'));
  entry=await saveProfile(i,i.profile,entry.revision,'publish');i.profileEntry=entry;
  const g=defaultHomeBlock('gathering-example-'+i.letter);
  for(const l of locales){g.translations[l].title='SOURCE '+i.letter+' '+l;g.translations[l].summary='SUMMARY '+i.letter+' '+l;g.translations[l].contactEmail='private-group-'+i.letter+'@example.invalid';}
  i.group=await saveGroup(i,g,0);assert.ok(!(await html(i,i.path)).includes('SOURCE '+i.letter));
  i.group=await saveGroup(i,g,i.group.revision,'publish');
  for(const l of locales){body=await html(i,'/'+tags[l]+'/strona/example-map-groups');assert.ok(body.includes('SOURCE '+i.letter+' '+l));assert.ok(body.includes('MAP '+i.letter+' '+l));assert.ok(!body.includes('private-group-'));assert.ok(!body.includes('/export/embed.html'));}
  const groupDraft=structuredClone(g);groupDraft.translations.EN.title='SECRET GROUP DRAFT '+i.letter;i.group=await saveGroup(i,groupDraft,i.group.revision);assert.ok(!(await html(i,i.path)).includes('SECRET GROUP DRAFT'));
  const draftPage=structuredClone(p);draftPage.blocks[0].title='SECRET PAGE MAP';i.page=await savePage(i,draftPage,i.page.revision);body=await html(i,i.path);assert.ok(!body.includes('SECRET PAGE MAP'));
  const preview=await html(i,'/redakcja/strony/podglad/example-map-groups?lang=EN',{cookie:i.cookie});assert.ok(preview.includes('SECRET PAGE MAP'));assert.ok(!preview.includes('SECRET GROUP DRAFT'));
  assert.ok((await request(i,'/redakcja/strony/podglad/example-map-groups',{redirect:'manual'},null)).status!==200);
  for(const patch of [{enabled:false},{deleted:true},{parts:{...g.parts,heading:false}}]){i.group=await saveGroup(i,{...g,...patch},i.group.revision,'publish');assert.ok(!(await html(i,i.path)).includes('SOURCE '+i.letter));}
  i.group=await saveGroup(i,{...g,parts:{...g.parts,description:false}},i.group.revision,'publish');body=await html(i,i.path);assert.ok(body.includes('SOURCE '+i.letter));assert.ok(!body.includes('SUMMARY '+i.letter));
  i.group=await saveGroup(i,g,i.group.revision,'publish');
  const noSpanish=structuredClone(g);noSpanish.translations.ES.title='';noSpanish.translations.ES.summary='';
  i.group=await saveGroup(i,noSpanish,i.group.revision,'publish');body=await html(i,'/es/strona/example-map-groups');assert.ok(body.includes('SOURCE '+i.letter+' '+(i.letter==='a'?'EN':'DE')));
  i.group=await saveGroup(i,g,i.group.revision,'publish');
  i.page=await savePage(i,p,i.page.revision,'publish');
  assert.equal((await request(i,'/api/profile',{},null)).status,403);
  assert.ok(!(await api(i,'/rest/v1/church_site_profile?select=*',{},i.config.ANON_KEY)).ok);
  const email='author-'+crypto.randomUUID()+'@example.invalid';await ok(await api(i,'/auth/v1/admin/users',json('POST',{email,password:i.password,email_confirm:true,app_metadata:{church_role:'author'}})));
  const author=await ok(await api(i,'/auth/v1/token?grant_type=password',json('POST',{email,password:i.password})));
  assert.equal((await request(i,'/api/profile',{},author.access_token)).status,403);
  assert.equal((await request(i,'/api/site-pages',json('PUT',{slug:'example-map-groups',page:p,revision:i.page.revision,action:'publish'}),author.access_token)).status,403);
  await stop(i);await start(i);assert.deepEqual((await profile(i)).published,i.profile);assert.deepEqual((await page(i)).published,p);assert.ok((await html(i,i.path)).includes('SOURCE '+i.letter+' EN'));
 }
 const[a,b]=instances;for(const i of instances){const other=i===a?b:a;const body=await html(i,i.path);assert.ok(!body.includes('SOURCE '+other.letter+' EN'));assert.ok(!body.includes('Example address '+other.letter));assert.equal((await request(i,'/api/profile',{},other.token)).status,403);}
 for(const port of [56084,56184])assert.equal((await(await fetch('http://127.0.0.1:'+port+'/api/v1/messages')).json()).total,0);
 console.log('PASS: two real local Supabase instances; five-language map/group publication, private drafts and published profile points, old-client preservation/explicit removal, source visibility and fallback, private-field projection, protected preview, author/anonymous/foreign tokens, restart, empty mail; no provider iframe loaded.');
 if(process.env.MAP_GROUPS_BROWSER_CHECK==='1'){writeFileSync(directory+'/browser.json',JSON.stringify({email:a.email,password:a.password}),{mode:0o600});console.log('BROWSER READY');process.stdin.resume();await once(process.stdin,'data');process.stdin.pause();}
}finally{for(const i of instances)await stop(i);}

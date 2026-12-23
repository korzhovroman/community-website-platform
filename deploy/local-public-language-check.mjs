import assert from'node:assert/strict';import{createServer}from'node:http';import{spawn}from'node:child_process';import{once}from'node:events';import{setTimeout as delay}from'node:timers/promises';import{existsSync,writeFileSync}from'node:fs';import{createRequire}from'node:module';import{loadServer}from'./load-server.mjs';
const require=createRequire(import.meta.url),directory=process.env.LOCAL_PUBLIC_LANGUAGE_DIR;if(!directory?.startsWith('/tmp/community-language-check.'))throw Error('Use a dedicated temporary fixture/build.');
const f=p=>new URL('../app/'+p,import.meta.url),{defaultInstallation}=loadServer(f('installation-model.ts')),{defaultProfile}=loadServer(f('profile/model.ts')),{defaultHomeBlocks}=loadServer(f('homepage-model.ts')),{defaultSupportGeneral}=loadServer(f('support-model.ts')),{emptyPrivacy}=loadServer(f('privacy/model.ts')),{setupText}=loadServer(f('install/messages.ts')),{translate}=loadServer(f('i18n.ts'));
const locales=['PL','UA','EN','DE','ES'],tags={PL:'pl',UA:'uk',EN:'en',DE:'de',ES:'es'},instances=[];
const visible=html=>html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/g,'');
for(let index=0;index<2;index++){
 const letter=index?'b':'a',port=43912+index,apiPort=56091+index*100,settings={...defaultInstallation,siteName:'Fictional language '+letter,defaultLocale:index?'DE':'ES',adminLocale:index?'ES':'DE'},i={letter,port,apiPort,base:'http://127.0.0.1:'+port,settings,installed:!!index,secret:'Local-'+crypto.randomUUID()+crypto.randomUUID(),child:null,server:null};
 const profile={...defaultProfile,name:settings.siteName,address:'Fictional address '+letter};
 const page={title:'Example builder '+letter,description:'Fictional',showInMenu:false,menuOrder:1,contentLocale:'EN',blocks:[{type:'video',url:'https://www.youtube.com/watch?v=abcdefghijk'}],translations:Object.fromEntries(locales.filter(l=>l!=='EN').map(l=>[l,{title:'Example builder '+letter+' '+l,description:'Fictional',blocks:[{type:'video',url:'https://www.youtube.com/watch?v=abcdefghijk'}]}]))};
 const translations=Object.fromEntries(locales.map(locale=>[locale,{title:['PL','DE'].includes(locale)?'AUTHORED '+letter+' '+locale:'',excerpt:'',body:['PL','DE'].includes(locale)?'<p>AUTHORED BODY '+letter+' '+locale+'</p>':'',imageAlt:''}]));
 const news={id:crypto.randomUUID(),slug:'fictional-language',category:'Aktualność',date_label:'',status:'Opublikowane',audience:'publiczne',archived:false,featured:true,urgent:false,image_url:'',image_credit:'',image_rights_confirmed:false,publish_at:null,unpublish_at:null,updated_at:'2026-01-01T00:00:00Z',news_translations:locales.map(locale=>({locale,...translations[locale],image_alt:'',translation_status:translations[locale].title?'gotowe':'brak'}))};
 const support=defaultSupportGeneral();support.imageUrl='';support.payment={recipient:'Fictional recipient '+letter,address:'',bank:'',account:'',reference:'Fictional only',blik:'',confirmed:false};for(const l of locales)support.translations[l]={...translations[l],excerpt:translations[l].title?'Fictional support '+letter:''};
 const policy=emptyPrivacy('PL');policy.translations.PL={title:'Fictional policy '+letter,body:'<p>Fictional policy text</p>'};
 const blocks=defaultHomeBlocks();
 i.server=createServer(async(req,res)=>{try{
  const u=new URL(req.url,'http://127.0.0.1'),path=u.pathname;let body='';for await(const chunk of req)body+=chunk;const input=body?JSON.parse(body):{};
  const send=(value,status=200)=>{res.writeHead(status,{'content-type':'application/json','cache-control':'no-store'});res.end(JSON.stringify(value));};
  if(path==='/storage/v1/bucket')return send(['site-media','news','homepage','event-media','support','sermons','prayer-media'].map(id=>({id,public:false})));
  if(path==='/auth/v1/admin/users'&&req.method==='POST')return send({id:'fictional-'+letter});
  if(path==='/auth/v1/token')return send({access_token:'fictional-session',user:{app_metadata:{platform_setup:'fictional-attempt'}}});
  if(path==='/auth/v1/logout')return send({});
  if(!path.startsWith('/rest/v1/'))return send({error:'fixture route'},404);
  const table=path.slice('/rest/v1/'.length);
  if(table==='platform_installation'){const unavailable=existsSync(directory+'/status-unavailable-'+letter);return send(unavailable?{error:'fixture outage'}:i.installed?[{settings:i.settings,installed_at:'2026-01-01T00:00:00Z'}]:[],unavailable?503:200);}
  if(table==='rpc/platform_setup_reserve'){i.settings=input.p_settings;return send({attempt:'fictional-attempt',pendingUser:null});}
  if(table==='rpc/platform_setup_complete'){i.installed=true;return send(true);}
  if(table==='church_site_profile')return send([{published:profile}]);
  if(table==='homepage_blocks'){let rows=blocks;const id=u.searchParams.get('id');if(id?.startsWith('eq.'))rows=rows.filter(b=>b.id===id.slice(3));if(id?.startsWith('in.('))rows=rows.filter(b=>id.slice(4,-1).split(',').includes(b.id));return send(rows.map(published=>({id:published.id,published,enabled:published.enabled,parts:published.parts})));}
  if(table==='template_pages'){const slug=u.searchParams.get('slug');return send(slug==='eq.language-example'?[{slug:'language-example',published:page}]:[]);}
  if(table==='news_items')return send([news]);
  if(table==='support_documents')return send([{id:'general',published:support}]);
  if(table==='church_site_privacy')return send([{published:policy}]);
  if(table==='rpc/public_weekly_prayer_count')return send(0);
  if(['rpc/calendar_public_page','rpc/calendar_public_days'].includes(table))return send([]);
  if(['church_site_theme','church_site_design','site_settings','event_items','church_calendar_occurrences','church_rsvp_consent','sermons','weekly_prayers','editorial_smtp_settings','church_privacy_versions'].includes(table))return send([]);
  return send({error:'unexpected fixture table '+table},500);
 }catch{res.writeHead(500);res.end('{}');}});
 await new Promise(resolve=>i.server.listen(apiPort,'127.0.0.1',resolve));instances.push(i);
}
async function request(i,path,init={}){return fetch(i.base+path,{...init,headers:{origin:i.base,...init.headers},signal:AbortSignal.timeout(20000)});}
async function start(i){let log='';i.child=spawn(process.execPath,[require.resolve('next/dist/bin/next'),'start','-H','127.0.0.1','-p',String(i.port)],{cwd:directory+'/build',env:{...process.env,NEXT_TELEMETRY_DISABLED:'1',LOCAL_ONLY:'1',SUPABASE_URL:'http://127.0.0.1:'+i.apiPort,NEXT_PUBLIC_SUPABASE_URL:'http://127.0.0.1:'+i.apiPort,SUPABASE_ANON_KEY:'fictional-anon',SUPABASE_SERVICE_ROLE_KEY:'fictional-service',PUBLIC_SITE_URL:i.base,SETUP_TOKEN:i.secret,ADMIN_EMAILS:'',CONTENT_AUTHOR_EMAILS:'',EDITORIAL_EMAIL_2FA:'',SMTP_SETTINGS_KEY:''},stdio:['ignore','pipe','pipe']});i.child.stdout.on('data',c=>{log+=c;});i.child.stderr.on('data',c=>{log+=c;});i.log=()=>log;
 for(let n=0;n<100;n++){if(i.child.exitCode!==null)throw Error(log);try{if(log.includes('Ready in')&&(await request(i,'/install')).ok)return;}catch{}await delay(200);}throw Error(log);}
try{
 for(const i of instances){await start(i);
  for(const locale of locales){const r=await request(i,'/install?lang='+tags[locale]);assert.equal(r.status,200);const h=visible(await r.text());assert.ok(h.includes(setupText('heading',locale)));assert.ok(h.includes('<html lang="'+tags[locale]+'"'));}
 }
 const[a,b]=instances;
 if(process.env.PUBLIC_LANGUAGE_BROWSER_CHECK==='1'){writeFileSync(directory+'/browser.json',JSON.stringify({secret:a.secret,email:'owner-'+crypto.randomUUID()+'@example.invalid',password:'Local-'+crypto.randomUUID()+'-Aa1!'}),{mode:0o600});console.log('BROWSER READY: A uninstalled, B fictional published content. Supabase/Auth are local HTTP doubles.');process.stdin.resume();await once(process.stdin,'data');process.stdin.pause();}
 if(!a.installed){const r=await request(a,'/api/setup',{method:'POST',headers:{'content-type':'application/json','x-setup-token':a.secret},body:JSON.stringify({...a.settings,email:'owner@example.invalid',password:'Fictional-password-123!'})});assert.equal(r.status,200,await r.clone().text());assert.equal((await r.json()).installed,true);}
 const routes=['','/kontakt','/o-nas','/aktualnosci','/aktualnosci/fictional-language','/wydarzenia','/kazania','/umow-spotkanie','/wesprzyj-nas','/polityka-prywatnosci','/strona/language-example'];
 for(const i of instances)for(const locale of locales)for(const route of routes){const path='/'+tags[locale]+route,r=await request(i,path);assert.equal(r.status,200,path);const h=visible(await r.text());assert.ok(h.includes('<html lang="'+tags[locale]+'"'),path);assert.ok(!h.includes('Załaduj zewnętrzne wideo')||locale==='PL',path);assert.ok(!h.includes('Fictional language '+(i===a?'b':'a')),path);if(route==='/strona/language-example'){assert.ok(h.includes(translate('Załaduj zewnętrzne wideo',locale)),path);assert.ok(!h.includes('<iframe'),path);}if(route==='/aktualnosci/fictional-language'){const actual=['PL','DE'].includes(locale)?locale:i.settings.defaultLocale==='DE'?'DE':'PL';assert.ok(h.includes('AUTHORED BODY '+i.letter+' '+actual),path);assert.ok(h.includes('lang="'+tags[actual]+'"'),path);}}
 for(const i of instances){const r=await request(i,'/de/fictional-missing');assert.equal(r.status,404);const h=visible(await r.text());writeFileSync(directory+'/404-'+i.letter+'.html',h);assert.ok(h.includes('noindex'),'404 must remain nonindexable');}
 console.log('PASS: five-language installer SSR/root metadata, local setup contract, 110 public route responses, authored fallback under two installation defaults, localized video and nonindexable 404; no provider iframe or mail transport. HTTP data/Auth doubles, not real Supabase.');
}finally{for(const i of instances){if(i.child?.exitCode===null){i.child.kill('SIGTERM');await Promise.race([once(i.child,'exit'),delay(4000)]);}if(i.log)writeFileSync(directory+'/app-'+i.letter+'.log',i.log());await new Promise(resolve=>i.server.close(resolve));}}

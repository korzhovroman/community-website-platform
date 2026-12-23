// Run only against the disposable CLI project configured by deploy/local-installation.toml.
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {randomUUID} from 'node:crypto';
const directory=process.env.LOCAL_SETUP_CHECK_DIR;
if(!directory?.startsWith('/tmp/community-setup-check.'))throw Error('Use the dedicated disposable fixture directory.');
const status=JSON.parse(readFileSync(directory+'/status.json','utf8'));
assert.equal(status.API_URL,'http://127.0.0.1:55881');
const app='http://127.0.0.1:43900';
const secret=process.env.SETUP_TOKEN;if(!secret)throw Error('SETUP_TOKEN required.');
const settings={siteName:'Example community',siteLanguages:['DE','ES'],defaultLocale:'DE',adminLocale:'UA'};
const email='owner-'+randomUUID()+'@example.invalid',password='Local-only-'+randomUUID().slice(0,16)+'-A1!';
const api=(path,body,key=status.SERVICE_ROLE_KEY,method='POST')=>fetch(status.API_URL+path,{method,headers:{apikey:key,authorization:'Bearer '+key,'content-type':'application/json'},...(body===undefined?{}:{body:JSON.stringify(body)})});
const post=(path,body,headers={})=>fetch(app+path,{method:'POST',headers:{origin:app,host:'127.0.0.1:43900','content-type':'application/json',...headers},body:JSON.stringify(body)});
const install=(value,token=secret)=>post('/api/setup',value,{'x-setup-token':token});
const payload={...settings,email,password};
const list=await (await api('/auth/v1/admin/users',undefined,status.SERVICE_ROLE_KEY,'GET')).json();assert.equal(list.users.length,0,'Fixture must start with no users');
assert.equal((await install(payload,'invalid')).status,403);
assert.equal((await api('/rest/v1/rpc/platform_setup_reserve',{p_email:email,p_settings:settings},status.ANON_KEY)).status,401);
// Emulate process loss after reservation and Auth creation, before finalization.
let response=await api('/rest/v1/rpc/platform_setup_reserve',{p_email:email,p_settings:settings});assert.equal(response.status,200);const reservation=await response.json();
response=await api('/auth/v1/admin/users',{email,password,email_confirm:true,app_metadata:{church_role:'setup_pending',platform_setup:reservation.attempt}});assert.equal(response.status,200);const pending=await response.json();
assert.equal((await post('/api/auth/login',{action:'start',email,password})).status,401,'pending user cannot access editorial workspace');
assert.equal((await install({...payload,password:'Different-password-1937!'})).status,409);
assert.equal((await install({...payload,email:'another@example.invalid'})).status,409);
const results=await Promise.all([install(payload),install(payload)]);assert.ok(results.some(r=>r.status===200),JSON.stringify(results.map(r=>r.status)));
response=await install(payload);assert.equal(response.status,409,'replay cannot create another administrator');
const users=await (await api('/auth/v1/admin/users',undefined,status.SERVICE_ROLE_KEY,'GET')).json();assert.equal(users.users.length,1);assert.equal(users.users[0].id,pending.id);assert.equal(users.users[0].app_metadata.church_role,'administrator');
response=await post('/api/auth/login',{action:'start',email,password});assert.equal(response.status,200,await response.clone().text());const login=await response.json();assert.equal(login.role,'administrator');assert.equal(login.requiresEmailCode,undefined);
const mailbox=await (await fetch('http://127.0.0.1:55884/api/v1/messages')).json();assert.equal(mailbox.total,0,'setup/password login sends no mail');
const auth={authorization:'Bearer '+login.accessToken};
for(const table of ['news_items','news_translations','news_versions','event_items','event_translations','appointment_hosts','sermons']){
 response=await api('/rest/v1/'+table+'?select=*&limit=1',undefined,status.SERVICE_ROLE_KEY,'GET');assert.equal(response.status,200,'fresh installation server access: '+table);
}
for(const path of ['/api/news?scope=editor','/api/sermons?scope=editor']){
 response=await fetch(app+path,{headers:auth});assert.equal(response.status,200,'fresh installation editor: '+path);
}
for(const table of ['appointment_hosts','sermons'])assert.ok(!(await api('/rest/v1/'+table+'?select=*&limit=1',undefined,status.ANON_KEY,'GET')).ok,'private raw table stays inaccessible: '+table);
response=await api('/rest/v1/news_versions?select=*&limit=1',undefined,status.ANON_KEY,'GET');if(response.ok)assert.deepEqual(await response.json(),[],'news history remains hidden by RLS');else assert.ok([401,403].includes(response.status));

response=await fetch(app+'/api/admin/installation',{headers:auth});assert.equal(response.status,200);const saved=await response.json();assert.deepEqual(saved.settings,settings);
assert.equal((await fetch(app+'/api/admin/installation')).status,403);
const putSettings=body=>fetch(app+'/api/admin/installation',{method:'PUT',headers:{...auth,origin:app,host:'127.0.0.1:43900','content-type':'application/json'},body:JSON.stringify(body)});
response=await putSettings({settings:{...settings,siteName:'Example community updated'},revision:saved.revision});assert.equal(response.status,200);
assert.equal((await putSettings({settings,revision:saved.revision})).status,409,'stale window cannot overwrite settings');
for(const [path,lang] of [['/','de'],['/de','de'],['/es','es'],['/redakcja','uk']]){
 response=await fetch(app+path);assert.equal(response.status,200);const html=await response.text();assert.match(html,new RegExp('<html lang="'+lang+'"'));if(path==='/')assert.match(html,/Example community updated/);
}
assert.equal((await fetch(app+'/pl')).status,404,'disabled website language is inaccessible');
const sitemap=await (await fetch(app+'/sitemap.xml')).text();assert.match(sitemap,/\/de/);assert.match(sitemap,/\/es/);assert.doesNotMatch(sitemap,/:43900\/(?:uk|en|pl)(?:\/|["<])/);
const newsId=randomUUID();
const item={id:newsId,slug:'example-news',category:'Aktualność',date:'',status:'Opublikowane',audience:'publiczne',featured:false,urgent:false,publishAt:'',unpublishAt:'',pinnedUntil:'',urgentUntil:'',archived:false,imageUrl:'',imageCredit:'',imageRightsConfirmed:false,translations:Object.fromEntries(['PL','UA','EN','DE','ES'].map(locale=>[locale,{title:locale==='DE'?'Beispielnachricht':locale==='ES'?'Noticia de ejemplo':'',excerpt:'',body:'',imageAlt:'',status:locale==='DE'||locale==='ES'?'gotowe':'brak'}]))};
response=await fetch(app+'/api/news',{method:'PUT',headers:{...auth,'content-type':'application/json'},body:JSON.stringify(item)});assert.equal(response.status,200,await response.clone().text());
const news=await (await fetch(app+'/api/news')).json();assert.equal(news.items[0].translations.DE.title,'Beispielnachricht');assert.equal(news.items[0].translations.ES.title,'Noticia de ejemplo');assert.equal(news.items[0].defaultLocale,'DE');
response=await post('/api/auth/email',{email:'changed-'+randomUUID()+'@example.invalid',confirmEmail:'bad@example.invalid',currentPassword:password},auth);assert.equal(response.status,400);
const nextEmail='changed-'+randomUUID()+'@example.invalid';response=await post('/api/auth/email',{email:nextEmail,confirmEmail:nextEmail,currentPassword:password},auth);assert.equal(response.status,200,await response.clone().text());const changed=await response.json();assert.ok(changed.changed||changed.confirmationRequired);
if(changed.confirmationRequired){
 const messages=await (await fetch('http://127.0.0.1:55884/api/v1/messages')).json();
 const relevant=messages.messages.filter(message=>message.To.some(to=>[email,nextEmail].includes(to.Address)));
 assert.ok(relevant.length>=1,'confirmation messages are held by local Mailpit');
 const links=new Set();
 for(const message of relevant){const detail=await (await fetch('http://127.0.0.1:55884/api/v1/message/'+message.ID)).json();for(const link of (detail.HTML+' '+detail.Text).matchAll(/http:\/\/127\.0\.0\.1:55881\/auth\/v1\/verify[^"<>\s]+/g))links.add(link[0].replaceAll('&amp;','&'));}
 assert.ok(links.size,'local Auth confirmation links found');
 for(const link of links){const url=new URL(link);assert.equal(url.origin,status.API_URL);const verification=await fetch(url,{redirect:'manual'});assert.ok(verification.status<400,'local email confirmation accepted');}
}
response=await post('/api/auth/login',{action:'start',email:nextEmail,password});assert.equal(response.status,200,'confirmed new email signs in');
assert.equal((await post('/api/auth/login',{action:'start',email,password})).status,401,'old login no longer signs in');
writeFileSync(directory+'/owner.json',JSON.stringify({email:nextEmail,password}),{mode:0o600});
// Keep no credentials in test output. The disposable fixture is removed by the operator.
console.log('PASS: private Storage preflight; owner-only setup; pending-account denial and recovery; simultaneous finalization; replay refusal; one administrator; no setup/login email; separate default/admin locales; disabled-language routes; settings conflict; German/Spanish content; password-proven email change.');

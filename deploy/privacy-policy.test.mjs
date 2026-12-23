import test from 'node:test';
import assert from 'node:assert/strict';
import {loadServer} from './load-server.mjs';
const model=loadServer(new URL('../app/privacy/model.ts',import.meta.url));
const {emptyPrivacy,parsePrivacy,resolvePrivacy,validatePrivacyPublication}=model;
const server=loadServer(new URL('../app/privacy/server.ts',import.meta.url),{'../supabase-server':{},'../locale-server':{}});
const document=()=>{const value=emptyPrivacy('EN');value.translations.EN={title:'Fictional policy',body:'<p>Fictional local example only.</p>'};return value;};
test('privacy copies are independent, strict, bounded and fall back to the installation default',()=>{
 const value=document();value.translations.PL={title:'Szkic',body:'<p>Authored text</p>'};
 assert.equal(resolvePrivacy(value,'ES','EN').locale,'EN');assert.equal(resolvePrivacy(value,'PL','EN').copy.title,'Szkic');
 const stored=parsePrivacy(value);stored.translations.ES.title='Independent';assert.equal(value.translations.ES.title,'');
 for(const patch of [{sourceLocale:'FR'},{translations:{EN:value.translations.EN}},{extra:true},{translations:{...value.translations,DE:{title:'X',body:'x'.repeat(24001)}}}])assert.throws(()=>parsePrivacy({...value,...patch}));
});
test('publication requires the configured default and complete started translations while drafts may be partial',()=>{
 const value=emptyPrivacy('PL');value.translations.EN={title:'Example',body:'<p>Text</p>'};assert.doesNotThrow(()=>validatePrivacyPublication(value,'EN'));assert.throws(()=>validatePrivacyPublication(value,'DE'));
 value.translations.ES={title:'Started',body:''};assert.doesNotThrow(()=>parsePrivacy(value));assert.throws(()=>validatePrivacyPublication(value,'EN'));
 value.translations.ES={title:'',body:''};value.translations.EN.body='<p>&nbsp; </p>';assert.throws(()=>validatePrivacyPublication(value,'EN'));
});
test('policy HTML strips executable content and remote media while retaining safe formatted text and links',()=>{
 const value=document();value.translations.EN.body='<h2>Example</h2><script>secret()</script><p onclick="bad()">Text<img src="https://remote.example.invalid/a"><iframe src="https://remote.example.invalid"></iframe><a href="javascript:bad()">bad</a><a href="https://community.example.invalid">safe</a></p>';
 const safe=server.safePrivacy(value).translations.EN.body;assert.match(safe,/<h2>Example<\/h2>/);assert.match(safe,/href="https:\/\/community.example.invalid"/);assert.doesNotMatch(safe,/script|onclick|iframe|<img|javascript:|secret\(\)/);
});
test('public policy projection never fetches or returns a private draft and distinguishes a read failure',async()=>{
 let published=null,fail=false;
 const backend=loadServer(new URL('../app/privacy/server.ts',import.meta.url),{'../locale-server':{},'../supabase-server':{supabaseRest:async path=>{assert.match(path,/select=published/);assert.doesNotMatch(path,/draft/);return fail?new Response('',{status:503}):Response.json([{published,draft:document()}]);}}});
 assert.equal(await backend.getPublishedPrivacy(),null);published=document();assert.deepEqual(await backend.getPublishedPrivacy(),document());fail=true;await assert.rejects(backend.getPublishedPrivacy());
});
const request=(body,extra={})=>new Request('http://127.0.0.1:43900/api/privacy',{method:'PUT',headers:{host:'127.0.0.1:43900',origin:'http://127.0.0.1:43900','content-type':'application/json',...extra},body:JSON.stringify(body)});
test('policy API rejects non-administrators, cross-origin writes, malformed and oversized requests',async()=>{
 let allowed=false,calls=0;
 const route=loadServer(new URL('../app/api/privacy/route.ts',import.meta.url),{'../../supabase-server':{verifyAdministrator:async()=>allowed?{id:'owner'}:null},'../../installation-server':{installationState:async()=>({installed:true,settings:{defaultLocale:'EN'}})},'../../privacy/server':{...server,getPrivacyEntry:async()=>{calls++;},savePrivacy:async()=>{calls++;return null;}}});
 assert.equal((await route.GET(new Request('http://127.0.0.1:43900/api/privacy'))).status,403);assert.equal((await route.PUT(request({}))).status,403);allowed=true;
 assert.equal((await route.PUT(request({},{origin:'https://other.invalid'}))).status,403);assert.equal((await route.PUT(request({}))).status,400);
 assert.equal((await route.PUT(request({},{'content-type':'text/plain'}))).status,415);assert.equal((await route.PUT(request({},{'content-length':String(513*1024)}))).status,413);assert.equal(calls,0);
});
test('API keeps stale revisions distinguishable and never publishes an incomplete default translation',async()=>{
 let calls=0,args;
 const route=loadServer(new URL('../app/api/privacy/route.ts',import.meta.url),{'../../supabase-server':{verifyAdministrator:async()=>({id:'owner'})},'../../installation-server':{installationState:async()=>({installed:true,settings:{defaultLocale:'DE'}})},'../../privacy/server':{...server,savePrivacy:async(...value)=>{calls++;args=value;return null;}}});
 assert.equal((await route.PUT(request({policy:document(),revision:0,action:'publish'}))).status,400);assert.equal(calls,0);
 const response=await route.PUT(request({policy:document(),revision:2,action:'draft'}));assert.equal(response.status,409);assert.match(response.headers.get('cache-control'),/no-store/);assert.equal(calls,1);assert.deepEqual(args.slice(1),[2,false,'owner']);
});
test('privacy navigation and protected preview locale stay separate from the administration locale',()=>{
 const nav=loadServer(new URL('../app/editorial-navigation-model.ts',import.meta.url)),routing=loadServer(new URL('../app/locale-routing.ts',import.meta.url));
 assert.equal(nav.editorialSection('?section=privacy','administrator'),'privacy');assert.equal(nav.editorialSection('?section=privacy','author'),'sermons');
 assert.equal(routing.isBuilderPreviewPath('/redakcja/privacy-preview'),true);assert.equal(routing.localizedHref('/polityka-prywatnosci','UA'),'/uk/polityka-prywatnosci');
});
test('each registration form links to its public policy language in a separate tab',async()=>{
 const React=await import('react'),{renderToStaticMarkup}=await import('react-dom/server');
 const {localizedHref}=loadServer(new URL('../app/locale-routing.ts',import.meta.url));
 for(const locale of ['PL','UA','EN','DE','ES']){
  const {CalendarView}=loadServer(new URL('../app/wydarzenia/calendar-view.tsx',import.meta.url),{
   '../calendar/calendar.css':{},'../privacy/privacy.css':{},'../rsvp-consent/consent.css':{},'../builder-languages':{PageLanguageNote:()=>null},
   '../locale-provider':{useLocale:()=>({locale}),useInstallation:()=>({defaultLocale:'EN'})},
   '../localized-link':({href,children,...props})=>React.createElement('a',{...props,href:localizedHref(href,locale)},children),
  });
  const html=renderToStaticMarkup(React.createElement(CalendarView,{rsvpAvailable:true,occurrences:[{id:'00000000-0000-4000-8000-000000000001',eventId:'00000000-0000-4000-8000-000000000002',title:'Fictional event',description:'',location:'',startsAt:'2090-06-02T08:00:00Z',endsAt:'2090-06-02T09:00:00Z',rsvpEnabled:true,capacity:2,rsvpFields:{firstName:false,lastName:false,phone:false},coverId:null}]}));
  assert.match(html,new RegExp('href="'+localizedHref('/polityka-prywatnosci',locale)+'"'));assert.match(html,/target="_blank" rel="noopener noreferrer"/);
 }
});

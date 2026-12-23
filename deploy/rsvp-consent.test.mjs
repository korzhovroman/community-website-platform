import test from 'node:test';
import assert from 'node:assert/strict';
import {loadServer} from './load-server.mjs';
const id='00000000-0000-4000-8000-000000000001';
const proof={accepted:true,revision:3,policyVersion:id,locale:'ES',textLocale:'EN',policyLocale:'ES'};
const req=body=>new Request('http://localhost/api/event-rsvp',{method:'POST',headers:{origin:'http://localhost','content-type':'application/json'},body:JSON.stringify(body)});
test('booking passes an explicit version-bound consent proof to the transactional registration',async()=>{
 const prior=process.env.CHURCH_RSVP_ENABLED;process.env.CHURCH_RSVP_ENABLED='1';let seen;
 try{const route=loadServer(new URL('../app/api/event-rsvp/route.ts',import.meta.url),{'../../prayer-request':{sameOriginPrayerRequest:()=>true},'../../rsvp-rate-limit/server':{consumeRsvpAttempt:async()=>({allowed:true,retryAfter:0})},'../../calendar/server':{registerOccurrence:async(...args)=>{seen=args;return 'registered';}}});
 const r=await route.POST(req({action:'register',occurrenceId:id,contact:'example@example.invalid',details:{},consent:proof}));assert.equal(r.status,201);assert.deepEqual(seen[4],proof);
 }finally{if(prior===undefined)delete process.env.CHURCH_RSVP_ENABLED;else process.env.CHURCH_RSVP_ENABLED=prior;}
});
test('cancellation never consults consent or policy state, even with registration disabled',async()=>{
 const prior=process.env.CHURCH_RSVP_ENABLED;delete process.env.CHURCH_RSVP_ENABLED;
 try{const route=loadServer(new URL('../app/api/event-rsvp/route.ts',import.meta.url),{'../../prayer-request':{sameOriginPrayerRequest:()=>true},'../../rsvp-rate-limit/server':{consumeRsvpAttempt:async()=>({allowed:true,retryAfter:0})},'../../calendar/server':{registerOccurrence:async()=>{throw Error('must not register');},cancelOccurrence:async()=> 'cancelled'}});const r=await route.POST(req({action:'cancel',token:'a'.repeat(43)}));assert.equal(r.status,200);assert.equal((await r.json()).status,'cancelled');
 }finally{if(prior===undefined)delete process.env.CHURCH_RSVP_ENABLED;else process.env.CHURCH_RSVP_ENABLED=prior;}
});
test('consent is off by default, translations are independent, and proof rejects fabricated times or text',()=>{
 const m=loadServer(new URL('../app/rsvp-consent/model.ts',import.meta.url));const settings=m.emptyConsent('EN');assert.equal(settings.enabled,false);settings.texts.EN='Fictional consent';assert.deepEqual(m.resolveConsentText(settings,'ES','EN'),{text:'Fictional consent',locale:'EN'});assert.equal(settings.texts.ES,'');
 assert.equal(m.parseConsentProof(undefined),null);assert.deepEqual(m.parseConsentProof(proof),proof);
 for(const patch of [{accepted:false},{confirmedAt:'2000-01-01'},{text:'Invented'},{policyVersion:'other'},{locale:'FR'},{revision:0}])assert.throws(()=>m.parseConsentProof({...proof,...patch}));
 assert.throws(()=>m.parseConsentSettings({...settings,texts:{...settings.texts,ES:'<b>bad</b>'}}));assert.throws(()=>m.parseConsentSettings({...settings,extra:true}));
});
test('disabled public consent does not read policy history and read failure is not treated as disabled',async()=>{
 let fail=false;
 const backend=loadServer(new URL('../app/rsvp-consent/server.ts',import.meta.url),{'../locale-server':{configuredInstallation:async()=>({defaultLocale:'EN'})},'../supabase-server':{supabaseRest:async path=>{assert.match(path,/^church_rsvp_consent\?/);return fail?new Response('',{status:503}):Response.json([{settings:{enabled:false,sourceLocale:'PL',texts:{PL:'',UA:'',EN:'',DE:'',ES:''}},revision:0}]);}}});
 assert.deepEqual(await backend.getConsentView('ES'),{required:false});fail=true;await assert.rejects(backend.getConsentView('ES'));
});
test('private consent settings and archived policy snapshots are administrator-only',async()=>{
 let reads=0;
 const route=loadServer(new URL('../app/api/rsvp-consent/route.ts',import.meta.url),{'../../supabase-server':{verifyAdministrator:async()=>null},'../../rsvp-consent/server':{getConsentEntry:async()=>{reads++;},getConsentPolicyArchive:async()=>{reads++;}}});
 for(const path of ['?scope=editor','?policyVersion='+id])assert.equal((await route.GET(new Request('http://localhost/api/rsvp-consent'+path))).status,403);
 assert.equal(reads,0);
});
test('all five consent forms render an unchecked required checkbox and preserve localized policy links',async()=>{
 const React=await import('react'),{renderToStaticMarkup}=await import('react-dom/server');const{localizedHref}=loadServer(new URL('../app/locale-routing.ts',import.meta.url));
 for(const locale of ['PL','UA','EN','DE','ES']){
  const {CalendarView}=loadServer(new URL('../app/wydarzenia/calendar-view.tsx',import.meta.url),{
   '../calendar/calendar.css':{},'../privacy/privacy.css':{},'../rsvp-consent/consent.css':{},'../builder-languages':{PageLanguageNote:()=>null},
   '../locale-provider':{useLocale:()=>({locale}),useInstallation:()=>({defaultLocale:'EN'})},
   '../rsvp-consent/context':{useRsvpConsent:()=>({consent:{required:true,revision:1,policyVersion:id,locale,text:'Fictional consent '+locale,textLocale:locale,policyLocale:locale,policyTitle:'Example policy'},error:false,reload:()=>{}})},
   '../localized-link':({href,children,...props})=>React.createElement('a',{...props,href:localizedHref(href,locale)},children),
  });
  const html=renderToStaticMarkup(React.createElement(CalendarView,{rsvpAvailable:true,occurrences:[{id,eventId:id,title:'Fictional event',description:'',location:'',startsAt:'2090-06-02T08:00:00Z',endsAt:'2090-06-02T09:00:00Z',rsvpEnabled:true,capacity:2,rsvpFields:{firstName:false,lastName:false,phone:false},coverId:null}]}));
  const checkbox=html.match(/<input[^>]*type="checkbox"[^>]*>/)?.[0];assert.ok(checkbox);assert.match(checkbox,/required/);assert.doesNotMatch(checkbox,/checked/);assert.ok(html.includes('Fictional consent '+locale));assert.ok(html.includes(localizedHref('/polityka-prywatnosci',locale)));
 }
});

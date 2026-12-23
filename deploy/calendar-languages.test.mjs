import test from 'node:test';
import assert from 'node:assert/strict';
import {loadServer} from './load-server.mjs';
const m=loadServer(new URL('../app/calendar/model.ts',import.meta.url));
const base={...m.initialCalendarDraft,title:'Original EN',description:'Original',location:'Room',localStart:'2035-02-01T10:00',localEnd:'2035-02-01T11:00',contentLocale:'EN',translations:{DE:{title:'Deutsch',description:'Beschreibung',location:'Raum'}}};
test('calendar language copies validate text only and preserve legacy inputs',()=>{
 const parsed=m.parseCalendarDraft(base);assert.deepEqual(parsed.translations,base.translations);assert.equal(parsed.contentLocale,'EN');
 const {contentLocale,translations,...legacy}=base;assert.deepEqual(m.parseCalendarDraft(legacy),{...legacy,timeZone:"Europe/Warsaw"});
 for(const patch of [{contentLocale:'RU'},{translations:{EN:base.translations.DE}},{translations:{DE:{...base.translations.DE,capacity:4}}},{translations:{ES:{title:'',description:'',location:''}}},{translations:{DE:{...base.translations.DE,description:'x'.repeat(2001)}}}])assert.throws(()=>m.parseCalendarDraft({...base,...patch}));
});
test('calendar translation fallback follows installation default then original language without altering shared settings',()=>{
 assert.equal(m.resolveCalendarCopy(base,'ES','DE').locale,'DE');assert.equal(m.resolveCalendarCopy(base,'ES','UA').locale,'EN');assert.equal(m.resolveCalendarCopy(base,'DE','EN').copy.title,'Deutsch');
 const changed=m.writeCalendarCopy(base,'DE',{title:'Neu',description:'',location:''});assert.equal(changed.title,'Original EN');assert.equal(changed.localStart,base.localStart);assert.equal(changed.translations.DE.title,'Neu');assert.equal(base.translations.DE.title,'Deutsch');
});
test('published metadata accepts all language copies, never dates or registrations',()=>{
 const data={title:base.title,description:base.description,location:base.location,coverId:null,contentLocale:'EN',translations:base.translations};assert.deepEqual(m.parseCalendarMetadata(data),data);
 for(const patch of [{capacity:2},{rsvpFields:{}},{localStart:base.localStart}])assert.throws(()=>m.parseCalendarMetadata({...data,...patch}));
});
test('all calendar interface messages have five nonempty versions',()=>{
 const {calendarUiMessages}=loadServer(new URL('../app/calendar/ui-messages.ts',import.meta.url));
 for(const row of Object.values(calendarUiMessages)){assert.deepEqual(Object.keys(row).sort(),['DE','EN','ES','PL','UA']);for(const text of Object.values(row))assert.ok(text.trim());}
});
test('metadata API rejects stale language-less clients and reports database failures as unavailable',async()=>{
 const id='00000000-0000-4000-8000-000000000001';let saves=0,broken=false;
 const route=loadServer(new URL('../app/api/calendar/route.ts',import.meta.url),{
  '../../supabase-server':{verifyAdministrator:async()=>({id})},
  '../../locale-server':{configuredInstallation:async()=>({defaultLocale:'EN'})},
  '../../prayer-request':{sameOriginPrayerRequest:()=>true},
  '../../calendar/server':{getCalendarEvent:async()=>{if(broken)throw Error('Storage unavailable');return {draft:base};},updateCalendarMetadata:async()=>{saves++;return {};}}
 });
 const metadata={title:'Updated',description:'',location:'',coverId:null};
 const req=()=>new Request('http://localhost/api/calendar',{method:'PUT',headers:{'content-type':'application/json'},body:JSON.stringify({id,revision:1,action:'update_published',event:metadata})});
 assert.equal((await route.PUT(req())).status,409);assert.equal(saves,0);broken=true;assert.equal((await route.PUT(req())).status,503);assert.equal(saves,0);
});

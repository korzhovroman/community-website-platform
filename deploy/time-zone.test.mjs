import test from 'node:test';
import assert from 'node:assert/strict';
import {loadServer} from './load-server.mjs';
test('IANA zones validate; UTC, non-hour offsets and local dates round-trip',()=>{
 const m=loadServer(new URL('../app/time-zone.ts',import.meta.url));
 for(const zone of ['UTC','Europe/Warsaw','America/New_York','Asia/Kathmandu','Australia/Lord_Howe'])assert.equal(m.parseTimeZone(zone),zone);
 for(const zone of ['+02:00','PST','Europe/Unknown','',null,'Europe/Warsaw<script>'])assert.throws(()=>m.parseTimeZone(zone));
 assert.equal(m.zonedUtc('2035-01-15T10:00','Asia/Kathmandu'),'2035-01-15T04:15:00.000Z');
 assert.equal(m.zonedUtc('2035-01-15T10:00','America/New_York'),'2035-01-15T15:00:00.000Z');
 assert.equal(m.zonedLocal('2035-01-15T15:00:00Z','America/New_York'),'2035-01-15T10:00');
 assert.throws(()=>m.zonedUtc('2035-02-30T10:00','UTC'));
});
test('missing and repeated DST times reject rather than shift or silently select an occurrence',()=>{
 const {zonedUtc}=loadServer(new URL('../app/time-zone.ts',import.meta.url));
 for(const [local,zone] of [['2035-03-11T02:30','America/New_York'],['2035-11-04T01:30','America/New_York'],['2035-03-25T02:30','Europe/Warsaw'],['2035-10-28T02:30','Europe/Warsaw']])assert.throws(()=>zonedUtc(local,zone),local);
});
test('calendar recurrence uses pinned event zone and preserves wall time over DST',()=>{
 const m=loadServer(new URL('../app/calendar/model.ts',import.meta.url));
 const draft=m.parseCalendarDraft({...m.initialCalendarDraft,title:'Fictional gathering',timeZone:'America/New_York',localStart:'2035-03-04T10:00',localEnd:'2035-03-04T11:00',recurrence:'weekly',recurrenceCount:3});
 const occurrences=m.calendarOccurrences(draft);assert.equal(occurrences[0].startsAt,'2035-03-04T15:00:00.000Z');assert.equal(occurrences[1].startsAt,'2035-03-11T14:00:00.000Z');assert.equal(occurrences[1].endsAt,'2035-03-11T15:00:00.000Z');
 const monthly=m.calendarOccurrences({...draft,timeZone:'UTC',localStart:'2035-01-31T10:00',localEnd:'2035-01-31T11:00',recurrence:'monthly'});assert.equal(monthly[1].startsAt,'2035-02-28T10:00:00.000Z');assert.equal(monthly[2].startsAt,'2035-03-31T10:00:00.000Z');
});
test('installer validates explicit time zone while preserving legacy pending payload shape',()=>{
 const m=loadServer(new URL('../app/installation-model.ts',import.meta.url));
 const old={siteName:'Fictional',siteLanguages:['EN'],defaultLocale:'EN',adminLocale:'DE',email:'owner@example.invalid',password:'Fictional-local-pass-1234'};
 assert.equal(m.parseSetup({...old,timeZone:'Asia/Tokyo'}).timeZone,'Asia/Tokyo');assert.equal(Object.hasOwn(m.parseSetup(old),'timeZone'),false);
 assert.throws(()=>m.parseSetup({...old,timeZone:'bad'}));
});
test('timezone controls and errors have five languages and stable IANA option values',async()=>{
 const React=await import('react'),{renderToStaticMarkup}=await import('react-dom/server');
 const {TimeZoneField}=loadServer(new URL('../app/time-zone-field.tsx',import.meta.url));
 const {timeZoneText}=loadServer(new URL('../app/time-zone-messages.ts',import.meta.url));
 for(const locale of ['PL','UA','EN','DE','ES']){
  const html=renderToStaticMarkup(React.createElement(TimeZoneField,{value:'America/New_York',locale,onChange:()=>{}}));
  assert.ok(html.includes(timeZoneText('Strefa czasowa',locale)));assert.ok(html.includes('<option value="America/New_York" selected="">America/New York</option>'));assert.ok(html.includes('<option value="Asia/Tokyo">'));
 }
});
test('non-hour DST changes and skipped civil days are rejected',()=>{
 const {zonedUtc}=loadServer(new URL('../app/time-zone.ts',import.meta.url));
 for(const [local,zone]of [['2024-10-06T02:15','Australia/Lord_Howe'],['2024-04-07T01:45','Australia/Lord_Howe'],['2011-12-30T12:00','Pacific/Apia']])assert.throws(()=>zonedUtc(local,zone));
});
test('public calendar groups and displays an old date in its pinned zone after installation zone changes',async()=>{
 const React=await import('react'),{renderToStaticMarkup}=await import('react-dom/server');
 const {CalendarView}=loadServer(new URL('../app/wydarzenia/calendar-view.tsx',import.meta.url),{'../calendar/calendar.css':{},'../privacy/privacy.css':{},'../rsvp-consent/consent.css':{},'../builder-languages':{PageLanguageNote:()=>null},'../locale-provider':{useLocale:()=>({locale:'EN'}),useInstallation:()=>({defaultLocale:'EN',timeZone:'Asia/Tokyo'})},'../rsvp-consent/context':{useRsvpConsent:()=>({consent:{required:false},error:false,reload:()=>{}})},'../localized-link':({href,children,...props})=>React.createElement('a',{...props,href},children)});
 const html=renderToStaticMarkup(React.createElement(CalendarView,{rsvpAvailable:true,occurrences:[{id:'00000000-0000-4000-8000-000000000001',eventId:'fictional',title:'Fictional pinned night',description:'',location:'',startsAt:'2035-01-01T03:00:00Z',endsAt:'2035-01-01T04:00:00Z',timeZone:'America/New_York',rsvpEnabled:false,capacity:null,rsvpFields:{firstName:false,lastName:false,phone:false},coverId:null}]}));
 assert.ok(html.includes('December 2034'));assert.ok(html.includes('America/New_York'));assert.ok(html.includes('Fictional pinned night'));
});

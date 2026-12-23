import test from 'node:test';
import assert from 'node:assert/strict';
import {loadServer} from './load-server.mjs';
const file=path=>new URL('../app/'+path,import.meta.url);
const id='00000000-0000-4000-8000-000000000001';
const json=body=>new Request('http://localhost/api/event-rsvp',{method:'POST',headers:{origin:'http://localhost','content-type':'application/json'},body:JSON.stringify(body)});
test('calendar editor and attendee scopes reject non-administrators without reading private rows',async()=>{
 let reads=0;
 const route=loadServer(file('api/calendar/route.ts'),{
  '../../supabase-server':{verifyAdministrator:async()=>null},
  '../../calendar/server':{listAttendees:async()=>{reads++;return[];},listCalendarEditor:async()=>{reads++;return[];}}
 });
 for(const scope of ['editor','attendees&occurrenceId='+id])assert.equal((await route.GET(new Request('http://localhost/api/calendar?scope='+scope))).status,403);
 assert.equal(reads,0);
});
test('new registrations default off but an existing private code can still cancel',async()=>{
 const prior=process.env.CHURCH_RSVP_ENABLED;delete process.env.CHURCH_RSVP_ENABLED;
 let registrations=0,received='';
 try{
 const route=loadServer(file('api/event-rsvp/route.ts'),{
  '../../prayer-request':{sameOriginPrayerRequest:()=>true},'../../rsvp-rate-limit/server':{consumeRsvpAttempt:async()=>({allowed:true,retryAfter:0})},
  '../../calendar/server':{registerOccurrence:async()=>{registrations++;return 'registered';},cancelOccurrence:async hash=>{received=hash;return 'cancelled';}}
 });
 assert.equal((await route.POST(json({action:'register',occurrenceId:id,contact:'example@example.invalid',details:{}}))).status,503);assert.equal(registrations,0);
 const token='a'.repeat(43),response=await route.POST(json({action:'cancel',token}));assert.equal(response.status,200);assert.equal((await response.json()).status,'cancelled');assert.match(received,/^[a-f0-9]{64}$/);assert.notEqual(received,token);
 }finally{if(prior===undefined)delete process.env.CHURCH_RSVP_ENABLED;else process.env.CHURCH_RSVP_ENABLED=prior;}
});
test('an unpublished calendar cover is denied before optimizer/cache access',async()=>{
 let published=false,calls=0;
 const route=loadServer(file('api/calendar-cover/[coverId]/route.ts'),{
  '../../../supabase-server':{verifyAdministrator:async()=>null},
  '../../../calendar-cover/storage':{isPublishedCalendarCover:async()=>published},
  '../../../site-image-server':{privateImageHeaders:{'cache-control':'private, no-store'},optimizedSiteImage:async()=>{calls++;return new Response(null,{status:304});}}
 });
 const request=new Request('http://localhost/api/calendar-cover/'+id,{headers:{'if-none-match':'"cached"'}}),params={params:Promise.resolve({coverId:id})};
 assert.equal((await route.GET(request,params)).status,404);assert.equal(calls,0);
 published=true;assert.equal((await route.GET(request,params)).status,304);assert.equal(calls,1);
 published=false;assert.equal((await route.GET(request,params)).status,404);assert.equal(calls,1);
});
test('published metadata edits cannot carry dates, form fields or capacity',()=>{
 const {parseCalendarMetadata}=loadServer(file('calendar/model.ts'));
 const data={title:'Example',description:'Fictional',location:'Example room',coverId:null};
 for(const patch of [{capacity:9},{localStart:'2035-01-01T10:00'},{rsvpFields:{firstName:true}},{rsvpEnabled:false}])assert.throws(()=>parseCalendarMetadata({...data,...patch}));
 assert.deepEqual(parseCalendarMetadata(data),data);
});

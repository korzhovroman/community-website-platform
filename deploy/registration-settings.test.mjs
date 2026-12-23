import test from 'node:test';
import assert from 'node:assert/strict';
import {loadServer} from './load-server.mjs';
const file=path=>new URL('../app/'+path,import.meta.url);
const {initialCalendarDraft,parseCalendarDraft,parseCalendarMetadata,canRsvp}=loadServer(file('calendar/model.ts'));
const draft={...initialCalendarDraft,title:'Fictional gathering',localStart:'2035-03-04T10:00',localEnd:'2035-03-04T11:00',rsvpEnabled:true,capacity:null};
test('unlimited registration is explicit null and bounded capacities remain validated',()=>{
 assert.equal(parseCalendarDraft(draft).capacity,null);
 for(const capacity of [0,-1,201,1.5,'10'])assert.throws(()=>parseCalendarDraft({...draft,capacity}));
 assert.equal(parseCalendarDraft({...draft,capacity:200}).capacity,200);
});
test('published registration changes accept only closure and capacity, preserving the metadata boundary',()=>{
 const metadata={title:'Fictional',description:'',location:'',coverId:null};
 assert.deepEqual(parseCalendarMetadata({...metadata,registration:{closed:true,capacity:null}}).registration,{closed:true,capacity:null});
 for(const registration of [{closed:'yes',capacity:1},{closed:true,capacity:0},{closed:false,capacity:1,localStart:draft.localStart},{closed:false}])assert.throws(()=>parseCalendarMetadata({...metadata,registration}));
 for(const patch of [{rsvpEnabled:false},{capacity:2},{rsvpFields:{firstName:true}},{timeZone:'UTC'}])assert.throws(()=>parseCalendarMetadata({...metadata,...patch}));
});
test('closed event rejects new registration regardless of capacity; reopening keeps its original start',()=>{
 const event={startsAt:'2035-03-04T09:00:00Z',rsvpEnabled:true,registrationClosed:true};
 assert.equal(canRsvp(event,0),false);assert.equal(canRsvp({...event,registrationClosed:false},0),true);
 assert.equal(canRsvp({...event,registrationClosed:false},Date.parse('2035-03-04T09:00:00Z')),false);
});
test('new registration labels and public unlimited/closed copy cover all five languages',()=>{
 const {registrationMessages}=loadServer(file('calendar/registration-messages.ts'));
 const {calendarCopy}=loadServer(file('calendar/copy.ts'));
 for(const row of Object.values(registrationMessages))assert.equal(row.filter(value=>typeof value==='string'&&value.trim()).length,4);
 const copies=['PL','UA','EN','DE','ES'].map(calendarCopy);assert.equal(new Set(copies.map(c=>c.unlimited)).size,5);assert.equal(new Set(copies.map(c=>c.closed)).size,5);
});
test('attendees use bounded keyset pages without exposing private row IDs or cancellation secrets',async()=>{
 const id=n=>'00000000-0000-4000-8000-'+String(n).padStart(12,'0');let path='';
 const rows=Array.from({length:201},(_,n)=>({id:id(n+1),contact:'fictional-'+n+'@example.invalid',created_at:'2035-01-01T10:00:00Z'}));
 const server=loadServer(file('calendar/server.ts'),{'../supabase-server':{supabaseRest:async p=>{path=p;return Response.json(rows);}}});
 const result=await server.listAttendees(id(1),id(2));assert.equal(result.attendees.length,200);assert.equal(result.nextCursor,id(200));assert.match(path,/limit=201/);assert.match(path,/id=gt\./);assert.equal(result.attendees[0].id,undefined);assert.equal(result.attendees[0].token_hash,undefined);
});

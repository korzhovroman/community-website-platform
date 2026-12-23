import test from 'node:test';
import assert from 'node:assert/strict';
import {loadServer} from './load-server.mjs';
const id='00000000-0000-4000-8000-000000000001';
const request=body=>new Request('http://localhost/api/event-rsvp',{method:'POST',headers:{host:'localhost',origin:'http://localhost','content-type':'application/json'},body:JSON.stringify(body)});
test('rate-limited booking and cancellation return private retry instructions without touching registrations',async()=>{
 const old=process.env.CHURCH_RSVP_ENABLED;process.env.CHURCH_RSVP_ENABLED='1';let writes=0;
 try{const route=loadServer(new URL('../app/api/event-rsvp/route.ts',import.meta.url),{'../../rsvp-rate-limit/server':{consumeRsvpAttempt:async()=>({allowed:false,retryAfter:42})},'../../calendar/server':{registerOccurrence:async()=>{writes++;},cancelOccurrence:async()=>{writes++;}}});
 for(const body of [{action:'register',occurrenceId:id,contact:'example@example.invalid',details:{}},{action:'cancel',token:'a'.repeat(43)}]){
  const r=await route.POST(request(body));assert.equal(r.status,429);assert.equal(r.headers.get('retry-after'),'42');assert.equal(r.headers.get('cache-control'),'private, no-store');assert.deepEqual(await r.json(),{status:'rate_limited',retryAfter:42});
 }assert.equal(writes,0);
 }finally{if(old===undefined)delete process.env.CHURCH_RSVP_ENABLED;else process.env.CHURCH_RSVP_ENABLED=old;}
});
test('default ignores spoofed forwarding headers; explicitly trusted proxy requires one valid address',()=>{
 const {rsvpClientKey}=loadServer(new URL('../app/rsvp-rate-limit/identity.ts',import.meta.url));
 const request=new Request('http://localhost',{headers:{'x-forwarded-for':'203.0.113.1','x-real-ip':'203.0.113.2'}});
 assert.equal(rsvpClientKey(request,false,'fictional-secret','local-a'),null);
 const key=rsvpClientKey(request,true,'fictional-secret','local-a');assert.match(key,/^[a-f0-9]{64}$/);assert.notEqual(key,rsvpClientKey(request,true,'fictional-secret','local-b'));
 for(const value of ['', '203.0.113.1, 203.0.113.2','not-an-ip'])assert.throws(()=>rsvpClientKey(new Request('http://localhost',{headers:{'x-real-ip':value}}),true,'fictional-secret','local-a'));
});
test('limiter sends only instance-bound hashes and rejects unavailable or malformed counter results',async()=>{
 const prior={key:process.env.SUPABASE_SERVICE_ROLE_KEY,url:process.env.SUPABASE_URL,proxy:process.env.RSVP_TRUST_PROXY_IP};
 process.env.SUPABASE_SERVICE_ROLE_KEY='fictional-local-secret';process.env.SUPABASE_URL='http://127.0.0.1:55881';delete process.env.RSVP_TRUST_PROXY_IP;
 let payload,fail=false;
 try{const backend=loadServer(new URL('../app/rsvp-rate-limit/server.ts',import.meta.url),{'../supabase-server':{supabaseRest:async(path,init)=>{assert.equal(path,'rpc/consume_church_rsvp_attempt');payload=JSON.parse(init.body);return fail?new Response('',{status:503}):Response.json({allowed:true,retryAfter:0});}}});
 const req=request({});await backend.consumeRsvpAttempt(req,{action:'register',contact:' Fictional@Example.Invalid '});const key=payload.p_target;
 assert.match(key,/^[a-f0-9]{64}$/);assert.equal(payload.p_client,null);assert.ok(!JSON.stringify(payload).includes('fictional@'));
 await backend.consumeRsvpAttempt(req,{action:'register',contact:'fictional@example.invalid'});assert.equal(payload.p_target,key);
 await backend.consumeRsvpAttempt(req,{action:'cancel',token:'a'.repeat(43)});assert.notEqual(payload.p_target,key);assert.equal(payload.p_action,'cancel');
 fail=true;await assert.rejects(backend.consumeRsvpAttempt(req,{}));
 }finally{for(const[name,value]of [['SUPABASE_SERVICE_ROLE_KEY',prior.key],['SUPABASE_URL',prior.url],['RSVP_TRUST_PROXY_IP',prior.proxy]])if(value===undefined)delete process.env[name];else process.env[name]=value;}
});
test('rate-store failure fails closed without changing places; invalid bodies also consume a budget',async()=>{
 let writes=0,attempts=0;
 const route=loadServer(new URL('../app/api/event-rsvp/route.ts',import.meta.url),{'../../rsvp-rate-limit/server':{consumeRsvpAttempt:async()=>{attempts++;throw Error('offline');}},'../../calendar/server':{cancelOccurrence:async()=>{writes++;}}});
 const r=await route.POST(request({action:'cancel',token:'a'.repeat(43)}));assert.equal(r.status,503);assert.equal(writes,0);
 const invalid=new Request('http://localhost/api/event-rsvp',{method:'POST',headers:{host:'localhost',origin:'http://localhost','content-type':'application/json'},body:'{'});
 assert.equal((await route.POST(invalid)).status,503);assert.equal(attempts,2);
});
test('retry text is localized in five languages and cannot render an arbitrary server string',()=>{
 const {rsvpRetryMessage}=loadServer(new URL('../app/rsvp-rate-limit/public-copy.ts',import.meta.url));
 const copies=new Set();for(const lang of ['PL','UA','EN','DE','ES']){const text=rsvpRetryMessage(lang,42);assert.ok(text.includes('42'));copies.add(text);assert.ok(rsvpRetryMessage(lang,Infinity).includes('60'));}assert.equal(copies.size,5);
});

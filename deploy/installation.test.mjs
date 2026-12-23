import test from 'node:test';
import assert from 'node:assert/strict';
import { loadServer } from './load-server.mjs';
const model = loadServer(new URL('../app/installation-model.ts', import.meta.url));
const settings = { siteName: 'Example community', siteLanguages: ['DE','ES'], defaultLocale: 'DE', adminLocale: 'UA' };
const input = { ...settings, email: 'OWNER@example.invalid', password: 'Local-only-pass-9387!' };
const request = (body=input, overrides={}) => new Request('http://localhost:43900/api/setup', { method:'POST', headers:{ origin:'http://localhost:43900',host:'localhost:43900','content-type':'application/json','x-setup-token':'x'.repeat(40),...overrides },body:JSON.stringify(body) });
test('installer validates five languages and independent administration locale',()=>{
 assert.equal(model.parseSetup(input).email,'owner@example.invalid');
 assert.deepEqual(model.parseSetup(input).siteLanguages,['DE','ES']);
 for (const patch of [{siteLanguages:[]},{siteLanguages:['DE','DE']},{siteLanguages:['FR']},{defaultLocale:'EN'},{adminLocale:['PL','EN']},{password:'short'},{email:'invalid'},{userId:'arbitrary'}]) assert.throws(()=>model.parseSetup({...input,...patch}));
 assert.throws(()=>model.parseSetup({...input,password:'🙂'.repeat(20)}));
});
function fixture(t, options={}) {
 const old=process.env.SETUP_TOKEN;process.env.SETUP_TOKEN='x'.repeat(40);t.after(()=>{if(old===undefined)delete process.env.SETUP_TOKEN;else process.env.SETUP_TOKEN=old;});
 const calls=[];
 const route=loadServer(new URL('../app/api/setup/route.ts',import.meta.url),{
 '../../installation-server':{installationStorageReady:async()=>!options.badStorage,installationState:async()=>({installed:!!options.installed,settings})},
 '../../supabase-server':{
  supabaseAuth:async(path)=>Response.json(path.startsWith('token')?{access_token:'temporary',user:{app_metadata:{platform_setup:'pending-attempt'}}}:{}),
  supabaseRest:async(path,init)=>{
   calls.push({path,body:JSON.parse(init.body)});
   if(path.endsWith('_reserve'))return Response.json(options.conflict?{}:{attempt:'pending-attempt',pendingUser:options.pending?'pending-user':null},{status:options.conflict?409:200});
   if(options.failComplete)throw Error('SECRET-UPSTREAM');
   return Response.json(true);
  },
  supabaseAuthAdmin:async(path,init)=>{calls.push({path,body:JSON.parse(init.body)});return Response.json({}, {status:options.createFail?422:200});},
 }
 });return {route,calls};
}
test('owner-only installation never returns credentials and creates an inactive pending user',async t=>{
 const f=fixture(t);const response=await f.route.POST(request());assert.equal(response.status,200);assert.deepEqual(await response.json(),{installed:true});
 assert.deepEqual(f.calls[1].body.app_metadata,{platform_setup:'pending-attempt',church_role:'setup_pending'});assert.equal(f.calls[1].body.email_confirm,true);
 assert.equal(f.calls[2].body.p_attempt,'pending-attempt');assert.equal(response.headers.get('cache-control'),'no-store');
});
test('invalid secret, multibyte secret, cross-origin and invalid input cannot reserve or create users',async t=>{
 const f=fixture(t);
 for(const req of [request(input,{'x-setup-token':'wrong'}),request(input,{'x-setup-token':'é'.repeat(40)}),request(input,{origin:'https://other.invalid'}),request({...input,adminLocale:'FR'})])assert.ok((await f.route.POST(req)).status>=400);
 assert.equal(f.calls.length,0);
});
test('completed/existing-account conflict cannot create or modify any Auth user',async t=>{
 const f=fixture(t,{conflict:true});assert.equal((await f.route.POST(request())).status,409);assert.equal(f.calls.length,1);
});
test('pending setup resumes without replacing the existing password or creating a second user',async t=>{
 const f=fixture(t,{pending:true});assert.equal((await f.route.POST(request())).status,200);assert.equal(f.calls.length,2);assert.ok(f.calls.every(c=>c.path!=='users'));
});
test('partial failures remain pending and upstream secrets are not returned',async t=>{
 const f=fixture(t,{failComplete:true});const response=await f.route.POST(request());assert.equal(response.status,503);assert.doesNotMatch(await response.text(),/SECRET-UPSTREAM|Local-only-pass/);
});
test('public status exposes neither pending settings nor owner email',async t=>{
 const f=fixture(t);assert.deepEqual(await (await f.route.GET()).json(),{installed:false,settings:null});
});

test('installer refuses unavailable or public storage before reserving an owner',async t=>{const f=fixture(t,{badStorage:true});assert.equal((await f.route.POST(request())).status,503);assert.equal(f.calls.length,0);});

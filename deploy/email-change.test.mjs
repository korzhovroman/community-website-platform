import test from 'node:test';
import assert from 'node:assert/strict';
import {loadServer} from './load-server.mjs';
const body={currentPassword:'old-password-123',email:'next@example.invalid',confirmEmail:'next@example.invalid'};
function fixture(options={}){
 const calls=[];const user={id:'11111111-1111-4111-8111-111111111111',email:'old@example.invalid',app_metadata:{church_role:'administrator'}};
 const route=loadServer(new URL('../app/api/auth/email/route.ts',import.meta.url),{'../../../supabase-server':{
 verifyEditorialToken:async()=>options.disabled?null:user,editorialRole:()=> 'administrator',supabaseAuth:async(path,init)=>{
  calls.push({path,body:init.body?JSON.parse(init.body):null});
  if(path.startsWith('token'))return options.wrongPassword?Response.json({error:'PRIVATE-UPSTREAM'},{status:400}):Response.json({access_token:'fresh',user:{...user,id:options.other?'other':user.id}});
  if(path==='user')return Response.json(options.pending?{email:user.email,new_email:body.email}:{email:body.email});
  return new Response(null,{status:204});
 }
 }});
 const req=(value=body,headers={})=>new Request('https://community.test/api/auth/email',{method:'POST',headers:{origin:'https://community.test',host:'community.test','content-type':'application/json',authorization:'Bearer existing',...headers},body:JSON.stringify(value)});
 return{route,calls,req};
}
test('email change proves the current password and updates only the authenticated user through user-scoped Auth',async()=>{
 const f=fixture();const response=await f.route.POST(f.req());assert.equal(response.status,200);assert.deepEqual(await response.json(),{changed:true,confirmationRequired:false});assert.deepEqual(f.calls[0].body,{email:'old@example.invalid',password:body.currentPassword});assert.deepEqual(f.calls[1].body,{email:body.email});assert.equal(f.calls[2].path,'logout?scope=local');
});
test('SMTP confirmation remains pending and is never falsely reported as changed',async()=>{const f=fixture({pending:true});assert.deepEqual(await (await f.route.POST(f.req())).json(),{changed:false,confirmationRequired:true});});
test('email change rejects spoofed targets, incorrect password, another user, anonymous and cross-origin requests',async()=>{
 for(const options of [{wrongPassword:true},{other:true},{disabled:true}]){const f=fixture(options);const r=await f.route.POST(f.req());assert.ok(r.status>=400);assert.ok(f.calls.every(c=>c.path!=='user'));assert.doesNotMatch(await r.text(),/PRIVATE-UPSTREAM/);}
 const f=fixture();for(const req of [f.req({...body,userId:'other'}),f.req({...body,confirmEmail:'bad@example.invalid'}),f.req(body,{authorization:''}),f.req(body,{origin:'https://other.invalid'})])assert.ok((await f.route.POST(req)).status>=400);assert.equal(f.calls.length,0);
});

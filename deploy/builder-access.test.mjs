import test from 'node:test';
import assert from 'node:assert/strict';
import {loadServer} from './load-server.mjs';
const file=path=>new URL('../app/'+path,import.meta.url);
test('builder text strips scripts and remote images but keeps private gateway images',()=>{
 const {safePageContent}=loadServer(file('site-pages/server.ts'),{'../supabase-server':{}});
 const id='00000000-0000-4000-8000-000000000001';
 const page=safePageContent({title:'Example',description:'',showInMenu:false,menuOrder:1,blocks:[{type:'text',html:`<p>Hello</p><script>bad()</script><img src="https://tracker.example.invalid/x.png"><img src="/api/page-cover/${id}" alt="Example" onerror="bad()">`}]});
 assert.ok(page.blocks[0].html.includes('/api/page-cover/'+id));assert.doesNotMatch(page.blocks[0].html,/tracker|script|onerror/);
});
test('page image access is checked before invoking the optimizer even with a matching ETag',async()=>{
 let published=false,calls=0;
 const route=loadServer(file('api/page-cover/[imageId]/route.ts'),{
  '../../../supabase-server':{verifyAdministrator:async()=>null},
  '../../../page-cover/server':{publishedPageCover:async()=>published,pageCoverKey:()=> 'site-media/page-covers/example.webp'},
  '../../../site-image-server':{privateImageHeaders:{'cache-control':'private, no-store'},optimizedSiteImage:async()=>{calls++;return new Response(null,{status:304});}}
 });
 const context={params:Promise.resolve({imageId:'00000000-0000-4000-8000-000000000001'})};
 const request=new Request('http://localhost/api/page-cover/example',{headers:{'if-none-match':'"cached"'}});
 assert.equal((await route.GET(request,context)).status,404);assert.equal(calls,0);
 published=true;assert.equal((await route.GET(request,context)).status,304);assert.equal(calls,1);
 published=false;assert.equal((await route.GET(request,context)).status,404);assert.equal(calls,1);
});
test('page and theme APIs refuse non-administrators before exposing drafts',async()=>{
 for(const path of ['api/site-pages/route.ts','api/theme/route.ts','api/design/route.ts']){
  const route=loadServer(file(path),{'../../supabase-server':{verifyAdministrator:async()=>null},'../../prayer-request':{sameOriginPrayerRequest:()=>true}});
  assert.equal((await route.GET(new Request('http://localhost/api'))).status,403);
  assert.equal((await route.PUT(new Request('http://localhost/api',{method:'PUT',headers:{'content-type':'application/json'},body:'{}'}))).status,403);
 }
});

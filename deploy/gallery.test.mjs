import test from 'node:test';
import assert from 'node:assert/strict';
import {loadServer} from './load-server.mjs';
const m=loadServer(new URL('../app/site-pages/model.ts',import.meta.url));
const id='00000000-0000-4000-8000-000000000001';
const image={id,imageId:id,alt:'Example photo',caption:'Example caption'};
const gallery={type:'gallery',title:'Example gallery',columns:3,images:[image]};
const page={...m.emptyPage(),title:'Example',contentLocale:'EN',blocks:[gallery],translations:{DE:{title:'Beispiel',description:'',blocks:[{...gallery,images:[{...image,alt:'Beispielfoto',caption:'Bildunterschrift'}]}]}}};
test('gallery preserves per-language descriptions, order and independent duplicated items',()=>{
 const parsed=m.readPageContent(page);assert.equal(parsed.blocks[0].images[0].alt,'Example photo');assert.equal(parsed.translations.DE.blocks[0].images[0].alt,'Beispielfoto');
 const copies=m.duplicatePageBlock(parsed.blocks,0);copies[1].images[0].caption='Changed';assert.equal(copies[0].images[0].caption,'Example caption');
});
test('gallery drafts may be incomplete but reject unsafe references, duplicate item IDs and unbounded data',()=>{
 assert.ok(m.readPageContent({...page,blocks:[{...gallery,images:[]}]}));
 for(const patch of [{columns:4},{images:Array(13).fill(image)},{images:[image,image]},{images:[{...image,imageId:'https://example.invalid/a.png'}]},{images:[{...image,alt:'x'.repeat(281)}]},{images:[{...image,caption:'x'.repeat(401)}]},{images:[{...image,script:'bad'}]}])assert.equal(m.readPageContent({...page,blocks:[{...gallery,...patch}]}),null);
});
test('glass is a typed optional installation preference; legacy settings keep their shape',()=>{
 const m=loadServer(new URL('../app/installation-model.ts',import.meta.url));const settings={siteName:'Example',siteLanguages:['EN'],defaultLocale:'EN',adminLocale:'DE'};
 assert.deepEqual(m.parseInstallationSettings(settings),settings);assert.equal(m.parseInstallationSettings({...settings,glassEnabled:false}).glassEnabled,false);assert.throws(()=>m.parseInstallationSettings({...settings,glassEnabled:'false'}));
});
test('ownership checks include hidden galleries and translations while sharing image references',()=>{
 const second='00000000-0000-4000-8000-000000000002';
 const value=structuredClone(page);value.translations.DE.blocks[0].hidden=true;value.translations.DE.blocks[0].images.push({...image,id:second,imageId:second});
 assert.deepEqual(m.pageImageIds(value),[id,second]);
});
test('an old settings client cannot accidentally reset a stored glass preference',async()=>{
 let written;
 const route=loadServer(new URL('../app/api/admin/installation/route.ts',import.meta.url),{
  '../../../supabase-server':{verifyAdministrator:async()=>({id:'owner'}),supabaseRest:async(path,init)=>{
   if(!init)return Response.json([{settings:{glassEnabled:false}}]);written=JSON.parse(init.body);return Response.json([{settings:written.settings,revision:written.revision}]);
  }},'../../../prayer-request':{sameOriginPrayerRequest:()=>true}
 });
 const settings={siteName:'Example',siteLanguages:['EN'],defaultLocale:'EN',adminLocale:'DE'};
 const r=await route.PUT(new Request('http://localhost/api/admin/installation',{method:'PUT',headers:{'content-type':'application/json'},body:JSON.stringify({settings,revision:1})}));
 assert.equal(r.status,200);assert.equal(written.settings.glassEnabled,false);assert.equal(written.revision,2);
});

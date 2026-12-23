import test from 'node:test';
import assert from 'node:assert/strict';
import {loadServer} from './load-server.mjs';
const file=p=>new URL('../app/'+p,import.meta.url);
test('new design appearance is typed, bounded and legacy designs keep their exact shape',()=>{
 const m=loadServer(file('design/model.ts')),s=loadServer(file('design/style-model.ts'));
 assert.deepEqual(m.parseDesign(m.defaultDesign()),m.defaultDesign());
 const d={...m.defaultDesign(),appearance:s.defaultAppearance(m.defaultDesign().theme)};assert.deepEqual(m.parseDesign(d),d);
 for(const patch of [{bodySize:4},{bodyWeight:450},{buttonIcon:'<svg>'},{iconPosition:['start']},{hoverBackground:'url(x)'},{script:'x'}])assert.throws(()=>m.parseDesign({...d,appearance:{...d.appearance,...patch}}));
 assert.equal(m.designVariables(d)['--design-body-weight'],'400');
});
test('button states with insufficient contrast cannot be published',()=>{
 const m=loadServer(file('design/model.ts')),s=loadServer(file('design/style-model.ts')),d=m.defaultDesign();d.appearance=s.defaultAppearance(d.theme);d.appearance.hoverText=d.appearance.hoverBackground;assert.doesNotThrow(()=>m.parseDesign(d));assert.throws(()=>m.validateDesign(d));
});
test('block styling survives duplicate/languages and rejects CSS injection and inaccessible colors',()=>{
 const m=loadServer(file('site-pages/model.ts')),s=loadServer(file('site-pages/block-style.ts'));
 const style={padding:24,radius:0,align:'center',background:'#ffffff',text:'#153832',fontWeight:600,icon:'arrow'};
 const page={...m.emptyPage(),title:'Fictional page',blocks:[{type:'button',label:'Example',href:'/kontakt',style}]};
 assert.deepEqual(m.readPageContent(page).blocks[0].style,style);assert.deepEqual(m.duplicatePageBlock(page.blocks,0)[1].style,style);
 for(const style of [{css:'x'},{padding:-2},{background:'red;display:none'},{icon:'javascript:x'},{align:['center']},{width:['wide']},{iconPosition:['end']}])assert.equal(m.readPageContent({...page,blocks:[{...page.blocks[0],style}]}),null);
 assert.throws(()=>s.validateBlockStyle({background:'#ffffff',text:'#ffffff'}));
});
test('design history API rejects anonymous access before reading snapshots and validates cursors',async()=>{
 let reads=0;
 let admin=false;
 const route=loadServer(file('api/design/route.ts'),{'../../supabase-server':{verifyAdministrator:async()=>admin?{id:'owner'}:null},'../../design/server':{designHistory:async()=>{reads++;return {versions:[],nextCursor:null};}}});
 assert.equal((await route.GET(new Request('http://localhost/api/design?scope=history'))).status,403);assert.equal(reads,0);
 admin=true;for(const value of ['0','-1','NaN','1.5','9007199254740992'])assert.equal((await route.GET(new Request('http://localhost/api/design?scope=history&before='+value))).status,400);
 const response=await route.GET(new Request('http://localhost/api/design?scope=history'));assert.equal(response.status,200);assert.deepEqual(await response.json(),{versions:[],nextCursor:null});assert.match(response.headers.get('cache-control'),/no-store/);
});
test('all extension controls and errors have four independent translations plus Polish source',()=>{
 const {designExtensionMessages}=loadServer(file('design/extension-messages.ts'));for(const [key,values] of Object.entries(designExtensionMessages)){assert.ok(key.trim());assert.equal(values.length,4);assert.ok(values.every(value=>typeof value==='string'&&value.trim()));}
});

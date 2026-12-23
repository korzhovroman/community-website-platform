import test from 'node:test';
import assert from 'node:assert/strict';
import {loadServer} from './load-server.mjs';
const file=p=>new URL('../app/'+p,import.meta.url);
test('map and group blocks round-trip through language copies, duplication and hidden styles',()=>{
 const m=loadServer(file('site-pages/model.ts'));
 const blocks=[{type:'map',title:'Fictional map',zoom:15,hidden:true,style:{radius:0}},{type:'groups',title:'Fictional groups',limit:4,layout:'cards'}];
 const page={...m.emptyPage(),title:'Fictional page',contentLocale:'EN',translations:{DE:{title:'Beispiel',description:'',blocks:structuredClone(blocks)}},blocks};
 assert.deepEqual(m.readPageContent(page),page);assert.deepEqual(m.duplicatePageBlock(blocks,0)[1],blocks[0]);
 for(const patch of [{zoom:19},{zoom:1.5},{url:'https://example.invalid'},{zoom:'15'}])assert.equal(m.readPageContent({...page,blocks:[{...blocks[0],...patch}]}),null);
});
test('published-profile map location is optional, strictly typed and creates only trusted map URLs',()=>{
 const p=loadServer(file('profile/model.ts')),m=loadServer(file('site-pages/map-model.ts'));
 assert.deepEqual(p.parseProfile(p.defaultProfile),p.defaultProfile);
 const profile={...p.defaultProfile,mapPoint:{latitude:0,longitude:0}};assert.deepEqual(p.parseProfile(profile).mapPoint,profile.mapPoint);assert.equal(p.parseProfile({...profile,mapPoint:null}).mapPoint,null);
 for(const mapPoint of [{latitude:91,longitude:0},{latitude:'0',longitude:0},{latitude:0,longitude:181},{latitude:0,longitude:0,url:'bad'}])assert.throws(()=>p.parseProfile({...profile,mapPoint}));
 const u=m.mapLinks({latitude:84.99,longitude:179.99},3);assert.equal(new URL(u.embed).origin,'https://www.openstreetmap.org');assert.equal(new URL(u.embed).pathname,'/export/embed.html');assert.equal(new URL(u.link).searchParams.get('mlat'),'84.99');
});
test('groups include only explicit visible published cards with whole-language fallback and no private fields',()=>{
 const m=loadServer(file('site-pages/groups-model.ts'));
 assert.ok(!/draft|contact|images|published\*/.test(m.groupCardSelect));
 const row={id:'gathering-fictional-a',titleEN:'Example group',summaryEN:'Example summary',contactEmail:'private@example.invalid'};
 const cards=m.publishedGroupCards([row,{...row,id:'hero'},{...row,id:'gathering-disabled',enabled:false},{...row,id:'gathering-deleted',deleted:true},{...row,id:'gathering-heading',heading:false}], 'ES','EN');
 assert.deepEqual(cards,[{id:row.id,title:row.titleEN,summary:row.summaryEN,locale:'EN',href:'/wydarzenia/'+row.id}]);
 assert.equal(m.publishedGroupCards([{...row,description:false}],'EN','PL')[0].summary,'');
 assert.equal(m.publishedGroupCards([{...row,titleES:'Grupo',summaryES:'Resumen'}],'ES','EN')[0].locale,'ES');
 assert.deepEqual(m.publishedGroupCards([],'PL','EN'),[]);
 assert.equal(m.publishedGroupCards(Array.from({length:20},(_,i)=>({...row,id:'gathering-'+i})),'EN','PL').length,12);
});
test('group feed fetches a bounded public-only projection and propagates outages',async()=>{
 const calls=[];
 const {publishedFeed}=loadServer(file('site-pages/feed-server.ts'),{'react':{cache:f=>f},'../supabase-server':{supabaseRest:async path=>{calls.push(path);return Response.json([{id:'gathering-example',titleDE:'Beispiel'}]);}}});
 const cards=await publishedFeed('groups','DE','EN');assert.equal(cards.length,1);
 const query=new URL('http://local.invalid/'+calls[0]);assert.equal(query.pathname,'/homepage_blocks');assert.equal(query.searchParams.get('published'),'not.is.null');assert.equal(query.searchParams.get('limit'),'200');assert.ok(!query.searchParams.get('select').includes('draft'));
 const failed=loadServer(file('site-pages/feed-server.ts'),{'react':{cache:f=>f},'../supabase-server':{supabaseRest:async()=>new Response('',{status:503})}});
 await assert.rejects(failed.publishedFeed('groups','EN','EN'),/unavailable/);
});
test('map renders without an iframe or embedded provider until the visitor chooses to load it',async()=>{
 const React=await import('react'),{renderToStaticMarkup}=await import('react-dom/server');
 const base={'./map.css':{},'../locale-provider':{useLocale:()=>({locale:'EN'})}};
 const load=profile=>loadServer(file('site-pages/map.tsx'),{...base,'../profile/context':{useCommunityProfile:()=>profile}}).MapBlockView;
 const props={block:{type:'map',title:'Example map',zoom:15},locale:'EN'};
 assert.equal(renderToStaticMarkup(React.createElement(load(null),props)),'');
 assert.equal(renderToStaticMarkup(React.createElement(load({name:'Example'}),props)),'');
 const html=renderToStaticMarkup(React.createElement(load({mapPoint:{latitude:0,longitude:0},address:'Example address'}),props));
 assert.ok(html.includes('Load map'));assert.ok(html.includes('Example address'));assert.ok(!/<iframe|<img|<script|<link/.test(html));assert.ok(!html.includes('/export/embed.html'));assert.ok(html.includes('noopener noreferrer'));
});
test('map/group interface messages cover all five languages',()=>{
 const {mapGroupsMessages,mapGroupsText}=loadServer(file('site-pages/map-groups-messages.ts'));
 for(const [key,copies] of Object.entries(mapGroupsMessages)){assert.equal(copies.length,4);for(const locale of ['PL','UA','EN','DE','ES'])assert.ok(mapGroupsText(key,locale).length>0);}
});
test('visitor load and close transitions mount and unmount only the fixed provider iframe',async()=>{
 const React=await import('react'),{renderToStaticMarkup}=await import('react-dom/server');
 let state='';
 const {MapBlockView}=loadServer(file('site-pages/map.tsx'),{'./map.css':{},'react':{...React,useState:()=>[state,v=>{state=v;}]},'../locale-provider':{useLocale:()=>({locale:'EN'})},'../profile/context':{useCommunityProfile:()=>({mapPoint:{latitude:0,longitude:0},address:'Example'})}});
 const props={block:{type:'map',title:'Example',zoom:15}};
 const buttons=node=>!node||typeof node!=='object'?[]:[...(node.type==='button'?[node]:[]),...React.Children.toArray(node.props?.children).flatMap(buttons)];
 let tree=MapBlockView(props);buttons(tree)[0].props.onClick();tree=MapBlockView(props);
 const html=renderToStaticMarkup(tree);assert.ok(html.includes('<iframe'));assert.ok(html.includes('https://www.openstreetmap.org/export/embed.html'));assert.ok(html.includes('referrerPolicy="no-referrer"'));assert.ok(html.includes('sandbox="allow-scripts allow-same-origin"'));
 buttons(tree)[0].props.onClick();assert.ok(!renderToStaticMarkup(MapBlockView(props)).includes('<iframe'));
});
test('legacy profile saves preserve map coordinates, explicit null clears them, and revision is passed unchanged',async()=>{
 const {defaultProfile}=loadServer(file('profile/model.ts'));let value;
 const route=loadServer(file('api/profile/route.ts'),{'../../supabase-server':{verifyAdministrator:async()=>({id:'example-owner'})},'../../profile/server':{getProfileEntry:async()=>({draft:{...defaultProfile,mapPoint:{latitude:0,longitude:1}}}),saveProfile:async(p,revision)=>{value={p,revision};return {draft:p};}}});
 const request=p=>new Request('https://local.test/api/profile',{method:'PUT',headers:{origin:'https://local.test',host:'local.test','content-type':'application/json'},body:JSON.stringify({profile:p,revision:7,action:'draft'})});
 assert.equal((await route.PUT(request(defaultProfile))).status,200);assert.deepEqual(value.p.mapPoint,{latitude:0,longitude:1});assert.equal(value.revision,7);
 assert.equal((await route.PUT(request({...defaultProfile,mapPoint:null}))).status,200);assert.equal(value.p.mapPoint,null);
 assert.equal((await route.PUT(request({...defaultProfile,mapPoint:{latitude:null,longitude:0}}))).status,400);
});

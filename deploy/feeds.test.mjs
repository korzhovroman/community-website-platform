import test from 'node:test';
import assert from 'node:assert/strict';
import {loadServer} from './load-server.mjs';
const model=loadServer(new URL('../app/site-pages/model.ts',import.meta.url));
test('dynamic blocks retain five independent copies, visibility and duplicate settings',()=>{
 const blocks=model.feedTypes.map(model.emptyFeedBlock),page={...model.emptyPage(),title:'Example',contentLocale:'EN',blocks,translations:{}};
 for(const locale of ['PL','UA','DE','ES'])page.translations[locale]={title:locale,description:'',blocks:blocks.map(b=>({...b,title:locale,limit:5,layout:'list',hidden:true}))};
 const parsed=model.readPageContent(page);assert.ok(parsed);
 assert.equal(model.resolvePage(parsed,'ES','DE').page.blocks[0].title,'ES');
 assert.equal(model.visiblePageBlocks(parsed.translations.DE.blocks).length,0);
 const duplicate=model.duplicatePageBlock(parsed.blocks,0);duplicate[1].limit=8;assert.equal(duplicate[0].limit,3);
 for(const invalid of [{limit:0},{limit:13},{limit:1.5},{limit:'3'},{layout:'free'},{source:'https://example.invalid'},{title:'x'.repeat(141)}])assert.equal(model.readPageContent({...page,blocks:[{...blocks[0],...invalid}]}),null);
});
function loader(serve){return loadServer(new URL('../app/site-pages/feed-server.ts',import.meta.url),{'react':{cache:f=>f},'../supabase-server':{supabaseRest:async path=>new Response(JSON.stringify(await serve(path)))}});}
test('news feed uses bounded public timed projection and default-language fallback',async()=>{
 const {publishedFeed}=loader(path=>{const q=new URLSearchParams(path.split('?')[1]);assert.equal(q.get('status'),'eq.Opublikowane');assert.equal(q.get('audience'),'eq.publiczne');assert.equal(q.get('archived'),'eq.false');assert.equal(q.get('limit'),'12');assert.match(q.get('and'),/publish_at.lte/);assert.match(q.get('and'),/unpublish_at.gt/);assert.doesNotMatch(q.get('select'),/body|created_by|draft/);return [{id:'n',slug:'example',publish_at:null,updated_at:'2026-01-02T00:00:00Z',news_translations:[{locale:'PL',title:'Polski'},{locale:'DE',title:'Deutsch',excerpt:'Zusammenfassung'}]}];});
 const items=await publishedFeed('news','ES','DE');assert.equal(items[0].date,'2026-01-02T00:00:00Z');assert.equal(items[0].title,'Deutsch');assert.equal(items[0].locale,'DE');assert.equal(items[0].href,'/aktualnosci/example');
});
test('sermons filter language before the limit and use only configured fallback',async()=>{
 const seen=[];const {publishedFeed}=loader(path=>{const q=new URLSearchParams(path.split('?')[1]);seen.push(q.get('language'));assert.equal(q.get('status'),'eq.Opublikowane');return q.get('language')==='eq.DE'?[{id:'s',title:'Deutsch',description:'',language:'DE',preacher:'Example',preached_on:'2026-01-01'}]:[];});
 assert.equal((await publishedFeed('sermons','ES','DE'))[0].locale,'DE');assert.deepEqual(seen,['eq.ES','eq.DE']);
});
test('upcoming projection never queries attendee data and resolves published calendar languages',async()=>{
 const {publishedFeed}=loader(path=>{assert.doesNotMatch(path,/rsvp|attendee|contact|draft/);if(path.startsWith('event_items'))return [];const q=new URLSearchParams(path.split('?')[1]);assert.ok(q.has('ends_at'));return [{id:'e',title:'Source',description:'Example',location:'Room',starts_at:'2090-01-01T10:00:00Z',content_locale:'EN',translations:{DE:{title:'Deutsch',description:'Text',location:'Raum'}}}];});
 const [item]=await publishedFeed('upcoming','DE','EN');assert.equal(item.title,'Deutsch');assert.equal(item.locale,'DE');assert.equal(item.href,'/wydarzenia');
});
test('feed instances do not share data and read failures remain errors',async()=>{
 const serve=title=>loader(()=>[{id:title,slug:title,news_translations:[{locale:'EN',title}]}]).publishedFeed('news','EN','EN');
 const [a,b]=await Promise.all([serve('A'),serve('B')]);assert.equal(a[0].title,'A');assert.equal(b[0].title,'B');
 const broken=loadServer(new URL('../app/site-pages/feed-server.ts',import.meta.url),{'react':{cache:f=>f},'../supabase-server':{supabaseRest:async()=>new Response('',{status:503})}});
 await assert.rejects(broken.publishedFeed('news','EN','EN'));
});
test('rendered blocks distinguish empty/error states and mark fallback content language',async()=>{
 const {renderToStaticMarkup}=await import('react-dom/server');
 const React=await import('react');
 const component=items=>loadServer(new URL('../app/site-pages/feed.tsx',import.meta.url),{'../locale-server':{configuredInstallation:async()=>({defaultLocale:'DE'}),serverLocale:async()=> 'ES'},'../localized-link':{__esModule:true,default:({href,children,...props})=>React.createElement('a',{href,...props},children)},'./feed.css':{},'./feed-server':{publishedFeed:async()=>{if(items instanceof Error)throw items;return items;}}}).PageFeed;
 const block=model.emptyFeedBlock('news');
 const empty=renderToStaticMarkup(await component([])({block}));assert.match(empty,/Todavía no hay contenido publicado/);assert.doesNotMatch(empty,/role="status"/);
 const failed=renderToStaticMarkup(await component(new Error())({block}));assert.match(failed,/Contenido no disponible/);assert.doesNotMatch(failed,/Todavía no hay contenido publicado/);
 const rendered=renderToStaticMarkup(await component([{id:'one',title:'Deutsch',summary:'<script>test</script>',locale:'DE',href:'/aktualnosci/example'}])({block}));assert.match(rendered,/<article lang="de">/);assert.match(rendered,/Idioma del contenido/);assert.match(rendered,/&lt;script&gt;/);assert.match(rendered,/<h2>Noticias<\/h2>/);
});

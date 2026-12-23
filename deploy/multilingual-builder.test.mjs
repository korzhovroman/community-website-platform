import test from 'node:test';
import assert from 'node:assert/strict';
import {loadServer} from './load-server.mjs';
const pages=loadServer(new URL('../app/site-pages/model.ts',import.meta.url));
const designs=loadServer(new URL('../app/design/model.ts',import.meta.url));
test('page translations keep independent content, fallback to configured default and retain legacy content',()=>{
 const p={...pages.emptyPage(),title:'English original',contentLocale:'EN',translations:{DE:{title:'Deutsch',description:'DE',blocks:[{type:'text',html:'<p>Deutsch</p>'}]}}};
 assert.ok(pages.readPageContent(p));assert.equal(pages.resolvePage(p,'DE','EN').page.title,'Deutsch');assert.equal(pages.resolvePage(p,'ES','DE').page.title,'Deutsch');assert.equal(pages.resolvePage(p,'ES','DE').locale,'DE');assert.equal(pages.resolvePage(p,'EN','DE').page.title,'English original');
 const edited=pages.writePageLocale(p,'ES',{...p,title:'Español'});assert.equal(pages.resolvePage(edited,'ES','EN').page.title,'Español');assert.equal(edited.title,p.title);assert.equal(edited.translations.DE.title,'Deutsch');
 assert.equal(pages.resolvePage({...pages.emptyPage(),title:'Legacy'},'ES','DE').locale,'DE');
});
test('all translated page blocks are validated and sanitized',()=>{
 const {safePageContent}=loadServer(new URL('../app/site-pages/server.ts',import.meta.url),{'../supabase-server':{}});
 const p={...pages.emptyPage(),title:'Base',contentLocale:'EN',translations:{ES:{title:'Español',description:'',blocks:[{type:'text',html:'<p>Hola</p><script>bad()</script><img src="https://tracker.invalid/x">'}]}}};
 assert.doesNotMatch(safePageContent(p).translations.ES.blocks[0].html,/script|tracker/);
 assert.equal(pages.readPageContent({...p,translations:{XX:p.translations.ES}}),null);
 assert.equal(pages.readPageContent({...p,translations:{DE:{...p.translations.ES,blocks:[{type:'button',label:'Bad',href:'javascript:bad()'}]}}}),null);
});
test('design localizes authored copy by stable link ids with per-field default fallback',()=>{
 const d={...designs.defaultDesign(),contentLocale:'EN',translations:{DE:{'header.action.label':'Besuch','menu.base-0.label':'Termine','footer.tagline':'Gemeinde'},ES:{'menu.base-0.label':'Eventos'}}};
 assert.doesNotThrow(()=>designs.parseDesign(d));const resolved=designs.resolveDesign(d,'ES','DE');assert.equal(resolved.header.action.label,'Besuch');assert.equal(resolved.menu.links[0].label,'Eventos');assert.equal(resolved.footer.tagline,'Gemeinde');assert.equal(resolved.theme,d.theme);
 assert.equal(designs.resolveDesign(d,'UA','DE').menu.links[0].label,'Termine');
 assert.throws(()=>designs.parseDesign({...d,translations:{ES:{'header.action.href':'javascript:bad()'}}}));
 assert.throws(()=>designs.parseDesign({...d,translations:{XX:{}}}));
});
test('private page list uses draft translation rather than published data',async()=>{
 const doc={...pages.emptyPage(),title:'English draft',contentLocale:'EN',translations:{DE:{title:'Deutscher Entwurf',description:'',blocks:[]}}};
 const server=loadServer(new URL('../app/site-pages/server.ts',import.meta.url),{'../supabase-server':{supabaseRest:async()=>Response.json([{slug:'example',draft:doc}])},'../locale-server':{configuredInstallation:async()=>({defaultLocale:'EN'})}});
 assert.deepEqual(await server.listPageDrafts(0,'DE'),[{slug:'example',title:'Deutscher Entwurf'}]);
});
test('preview locale headers are scoped to builder previews and cannot leak into administration',async()=>{
 const {proxy}=loadServer(new URL('../proxy.ts',import.meta.url),{'next/server':{NextResponse:{next:value=>value}}});
 const request=path=>({nextUrl:new URL('http://localhost'+path),headers:new Headers({'x-builder-preview-locale':'UA'}),cookies:{has:()=>false}});
 assert.equal(proxy(request('/redakcja/design-preview?lang=ES')).request.headers.get('x-builder-preview-locale'),'ES');
 assert.equal(proxy(request('/redakcja/strony/podglad/example?lang=EN')).request.headers.get('x-builder-preview-locale'),'EN');
 for(const path of ['/redakcja?lang=ES','/redakcja/design-preview?lang=XX','/de'])assert.equal(proxy(request(path)).request.headers.get('x-builder-preview-locale'),'');
});
test('server preview locale is selected independently from administration and enabled public languages',async()=>{
 const locale=loadServer(new URL('../app/locale-server.ts',import.meta.url),{'next/headers':{headers:async()=>new Headers({'x-platform-path':'/redakcja/design-preview','x-builder-preview-locale':'ES'})},'./installation-server':{installationState:async()=>({installed:true,settings:{defaultLocale:'DE',adminLocale:'UA',siteLanguages:['DE']}})}});
 assert.equal(await locale.serverLocale(),'ES');
});
test('design translation edits preserve other languages and shared structure',()=>{
 const d={...designs.defaultDesign(),contentLocale:'EN',translations:{DE:{'footer.tagline':'Gemeinde'},ES:{'footer.tagline':'Comunidad'}}};
 const display=designs.resolveDesign(d,'ES','DE');display.footer={...display.footer,tagline:'Comunidad nueva'};display.header={...display.header,layout:'center'};
 const changed=designs.writeDesignLocale(d,'ES',display,'DE');assert.equal(changed.footer.tagline,d.footer.tagline);assert.equal(changed.translations.DE['footer.tagline'],'Gemeinde');assert.equal(changed.translations.ES['footer.tagline'],'Comunidad nueva');assert.equal(changed.header.layout,'center');
});
test('an empty translated design field stays editable while public rendering uses fallback',()=>{
 const d={...designs.defaultDesign(),contentLocale:'EN',translations:{DE:{'header.action.label':''}}};
 assert.equal(designs.resolveDesign(d,'DE','EN',true).header.action.label,'');assert.equal(designs.resolveDesign(d,'DE','EN').header.action.label,d.header.action.label);assert.ok(designs.missingDesignFields(d,'DE','EN').includes('header.action.label'));
});
test('builder interface catalogue has all five entries for every message',()=>{
 const {builderUiMessages}=loadServer(new URL('../app/builder-ui-messages.ts',import.meta.url));
 for(const [source,entry] of Object.entries(builderUiMessages)){assert.deepEqual(Object.keys(entry).sort(),['DE','EN','ES','PL','UA']);assert.equal(entry.PL,source);assert.ok(Object.values(entry).every(value=>typeof value==='string'&&value.trim()));}
});

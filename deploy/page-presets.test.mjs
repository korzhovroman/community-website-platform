import test from 'node:test';
import assert from 'node:assert/strict';
import {loadServer} from './load-server.mjs';
const model=loadServer(new URL('../app/site-pages/model.ts',import.meta.url));
const presets=()=>loadServer(new URL('../app/site-pages/presets.ts',import.meta.url));
test('all three presets produce valid ordinary five-language pages for every installation source language',()=>{
 const {pagePresetIds,createPresetPage,presetSlugs}=presets();assert.equal(pagePresetIds.length,3);
 for(const source of ['PL','UA','EN','DE','ES'])for(const id of pagePresetIds){
  const page=createPresetPage(id,source);assert.equal(page.contentLocale,source);assert.equal(Object.keys(page.translations).length,4);assert.ok(model.readPageContent(page));assert.equal(page.showInMenu,false);assert.ok(model.isOrdinaryPageSlug(presetSlugs[id]));
  for(const locale of ['PL','UA','EN','DE','ES']){const resolved=model.resolvePage(page,locale,source);assert.equal(resolved.locale,locale);assert.equal(resolved.fallback,false);assert.ok(resolved.page.title);assert.ok(resolved.page.description);assert.ok(resolved.page.blocks.some(b=>b.type==='contacts'));assert.ok(resolved.page.blocks.some(b=>b.type==='button'));assert.ok(resolved.page.blocks.every(b=>['text','button','contacts','upcoming','news','sermons'].includes(b.type)));}
  assert.deepEqual(model.pageImageIds(page),[]);
 }
});
test('preset copies, repeated creation and independent installations share no mutable blocks',()=>{
 const {createPresetPage}=presets(),a=createPresetPage('first-visit','EN'),b=createPresetPage('first-visit','DE');
 const before=structuredClone(b); const original=a.translations.ES.blocks[0].html;a.blocks[0].html='Changed in A';a.translations.ES.blocks[1].html='Changed ES';
 assert.deepEqual(b,before);assert.equal(a.translations.ES.blocks[0].html,original);
 assert.notEqual(a.translations.ES.blocks[0].html,a.blocks[0].html);assert.notEqual(b.translations.ES.blocks[1].html,'Changed ES');assert.notEqual(createPresetPage('first-visit','EN').blocks[0].html,'Changed in A');
});
test('presets reuse live contacts and scoped feeds without inventing account, media, schedule or registration records',()=>{
 const {pagePresetIds,createPresetPage}=presets();for(const id of pagePresetIds){const page=createPresetPage(id,'EN');for(const copy of model.allPageCopies(page)){
  const raw=JSON.stringify(copy);assert.doesNotMatch(raw,/@|https?:|imageId|rsvp|occurrenceId|\+\d{2,}/);
  for(const block of copy.blocks){if(block.type==='button')assert.ok(model.pageButtonHref(block.href));if(['news','sermons','upcoming'].includes(block.type))assert.equal(block.limit,3);}
 }}
});
test('preset picker exposes three named native actions in each administration language and disables them while busy',async()=>{
 const {renderToStaticMarkup}=await import('react-dom/server');
 const {builderUiMessages}=loadServer(new URL('../app/builder-ui-messages.ts',import.meta.url));
 for(const locale of ['PL','UA','EN','DE','ES']){
  const {PagePresetPicker}=loadServer(new URL('../app/redakcja/strony/preset-picker.tsx',import.meta.url),{'../../locale-provider':{useLocale:()=>({locale})},'../../builder-ui-text':{useBuilderText:()=>key=>builderUiMessages[key][locale]}});
  const markup=renderToStaticMarkup(PagePresetPicker({disabled:true,onChoose:()=>{}}));
  assert.equal((markup.match(/<button/g)??[]).length,3);assert.equal((markup.match(/disabled=""/g)??[]).length,3);assert.equal((markup.match(/type="button"/g)??[]).length,3);assert.match(markup,/aria-label=/);assert.doesNotMatch(markup,/https?:|@/);
  assert.match(markup,new RegExp(presets().presetTitle('first-visit',locale)));
 }
});

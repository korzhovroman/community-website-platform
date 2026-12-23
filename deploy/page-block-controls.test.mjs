import test from 'node:test';
import assert from 'node:assert/strict';
import {loadServer} from './load-server.mjs';
const model=loadServer(new URL('../app/site-pages/model.ts',import.meta.url));
const contacts={type:'contacts',title:'',showName:true,showEmail:true,showPhone:true,showAddress:true,showWorshipTimes:true,showSocialLinks:true};
test('legacy blocks stay visible; visibility is typed in every language',()=>{
 const page={...model.emptyPage(),title:'Example',contentLocale:'EN',blocks:[{type:'text',html:'<p>Visible</p>'},{type:'text',html:'<p>Hidden</p>',hidden:true}],translations:{DE:{title:'Beispiel',description:'',blocks:[{...contacts,hidden:true}]}}};
 const parsed=model.readPageContent(page);assert.equal(parsed.blocks[1].hidden,true);assert.equal(parsed.translations.DE.blocks[0].hidden,true);assert.deepEqual(model.visiblePageBlocks(parsed.blocks),[page.blocks[0]]);
 assert.equal(model.readPageContent({...page,blocks:[{...page.blocks[0],hidden:'true'}]}),null);assert.equal(model.readPageContent({...page,translations:{DE:{...page.translations.DE,blocks:[{...contacts,hidden:1}]}}}),null);
});
test('duplicate inserts an independent copy including hidden state and preserves the 30-block bound',()=>{
 const block={type:'cover',title:'Example',description:'',imageId:null,imageAlt:'',buttonLabel:'',buttonHref:'',layout:'split',imagePosition:'center',hidden:true};const blocks=[block,{type:'text',html:'Last'}];
 const copied=model.duplicatePageBlock(blocks,0);assert.equal(copied.length,3);assert.deepEqual(copied[1],block);assert.notEqual(copied[1],block);copied[1].title='Changed';assert.equal(block.title,'Example');assert.equal(copied[2].html,'Last');assert.equal(model.duplicatePageBlock(Array(30).fill(block),0).length,30);
});
test('contacts store presentation flags only and cannot override published profile facts',()=>{
 const page={...model.emptyPage(),title:'Example',blocks:[contacts]};assert.deepEqual(model.readPageContent(page).blocks,[contacts]);
 for(const patch of [{email:'snapshot@example.invalid'},{profile:{name:'PRIVATE'}},{showEmail:'true'},{showPhone:undefined},{title:'x'.repeat(141)}])assert.equal(model.readPageContent({...page,blocks:[{...contacts,...patch}]}),null);
});

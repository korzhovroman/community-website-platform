import test from 'node:test';
import assert from 'node:assert/strict';
import {loadServer} from './load-server.mjs';
const {editorialGroups, editorialSection, editorialUrl}=loadServer(new URL('../app/editorial-navigation-model.ts',import.meta.url));
test('unified design replaces theme and footer navigation while preserving aliases',()=>{
 const sections=editorialGroups('administrator').flatMap(g=>g.items.map(i=>i.id));
 for(const id of ['news','events','appointments','users','sermons','weeklyPrayer','homepage','gatherings','about','social-news','support','site-settings','contact','design'])assert.ok(sections.includes(id),id);
 assert.ok(!sections.includes('footer'));assert.ok(!sections.includes('theme'));for(const id of ['theme','footer'])assert.equal(editorialSection('?section='+id,'administrator'),id);
 assert.equal(new Set(sections).size,sections.length); assert.equal(editorialGroups('administrator').length,5);
});
test('author only receives current content permissions and own account',()=>{
 assert.deepEqual(editorialGroups('author').flatMap(g=>g.items.map(i=>i.id)),['sermons','news','events','weeklyPrayer','support']);
 for(const id of ['users','site-settings','homepage','contact','footer','theme','design','appointments','bad','https://evil.test'])assert.equal(editorialSection('?section='+encodeURIComponent(id),'author'),'sermons');
 assert.equal(editorialSection('?section=account','author'),'account');
});
test('sermons are default; URL updates preserve other URL parts and only accept known sections',()=>{
 assert.equal(editorialSection('','administrator'),'sermons');
 assert.equal(editorialSection('?section=contact','administrator'),'contact');
 assert.equal(editorialUrl('https://church.test/redakcja?other=keep#top','sermons'),'/redakcja?other=keep&section=sermons#top');
 assert.throws(()=>editorialUrl('https://church.test/redakcja','invalid'));
});

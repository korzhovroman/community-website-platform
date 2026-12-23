import test from 'node:test';
import assert from 'node:assert/strict';
import {loadServer} from './load-server.mjs';
const {defaultDesign,parseDesign,validateDesign,designVariables,designMenu}=loadServer(new URL('../app/design/model.ts',import.meta.url));
test('design validates typed theme/chrome and permits sharp corners throughout',()=>{const d=defaultDesign();d.theme.buttonRadius=0;assert.deepEqual(parseDesign(d),d);assert.doesNotThrow(()=>validateDesign(d));assert.equal(designVariables(d)['--design-radius'],'0px');});
test('design rejects scripts, arbitrary fields, unsafe URLs and invalid ranges',()=>{for(const modify of [d=>d.header.action.href='javascript:alert(1)',d=>d.footer.links[0].href='//external.invalid',d=>d.header.logoSize=1000,d=>d.colors.surface='#fff;display:none',d=>d.header.layout='absolute',d=>d.menu.links.push({...d.menu.links[0]}),d=>d.script='bad']){const d=defaultDesign();modify(d);assert.throws(()=>parseDesign(d));}});
test('draft colours remain editable but low contrast cannot be published',()=>{const d=defaultDesign();d.colors.headerText=d.colors.headerBackground;assert.doesNotThrow(()=>parseDesign(d));assert.throws(()=>validateDesign(d));});
test('menu retains ordering and hidden/suppressed pages do not reappear',()=>{const d=defaultDesign();d.menu.links=[{id:'one',label:'Example',href:'/strona/example',visible:false,newTab:false}];d.menu.excludedPages=['hidden'];assert.deepEqual(designMenu(d,[{slug:'example',title:'Private'},{slug:'hidden',title:'Hidden'},{slug:'new',title:'New'}]).map(v=>v.href),['/strona/new']);});

test('safe legacy HTTP links survive design import without allowing credentials or scripts',()=>{const d=defaultDesign();d.footer.links[0].href='http://example.invalid/privacy';assert.equal(parseDesign(d).footer.links[0].href,'http://example.invalid/privacy');for(const href of ['http://name:secret@example.invalid/','http://example.invalid:8000/','http://example.invalid/\\x']){d.footer.links[0].href=href;assert.throws(()=>parseDesign(d));}});

test('outline buttons require contrast on cards and the enabled header action',()=>{const d=defaultDesign();d.theme.buttonStyle='outline';d.colors.surface=d.theme.accent;assert.throws(()=>validateDesign(d));d.colors.surface='#fffdf8';d.header.action.enabled=true;d.colors.headerBackground=d.theme.accent;d.colors.headerText='#ffffff';assert.throws(()=>validateDesign(d));});

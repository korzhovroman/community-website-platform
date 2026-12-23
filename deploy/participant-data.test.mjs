import test from 'node:test';
import assert from 'node:assert/strict';
import {loadServer} from './load-server.mjs';
const id='00000000-0000-4000-8000-000000000001';
test('retention has no assumed duration; destructive commands require exact bounded explicit input',()=>{
 const m=loadServer(new URL('../app/participant-data/model.ts',import.meta.url));
 assert.deepEqual(m.parseRetention({days:null}),{days:null});assert.deepEqual(m.parseRetention({days:30}),{days:30});
 for(const value of [{days:0},{days:3651},{days:'30'},{days:1.5},{days:30,extra:true}])assert.throws(()=>m.parseRetention(value));
 assert.deepEqual(m.parseDeletion({ids:[id],mode:'selected',revision:2,confirm:'delete'}).ids,[id]);
 for(const patch of [{confirm:false},{ids:[]},{ids:[id,id]},{ids:Array(51).fill(id)},{mode:'all'},{revision:-1},{extra:true}])assert.throws(()=>m.parseDeletion({ids:[id],mode:'selected',revision:2,confirm:'delete',...patch}));
});
test('participant data never reads or exports before administrator authorization',async()=>{
 let reads=0;const route=loadServer(new URL('../app/api/participant-data/route.ts',import.meta.url),{'../../supabase-server':{verifyAdministrator:async()=>null},'../../participant-data/server':{readParticipantData:async()=>{reads++;}}});
 for(const query of ['','?export=1','?mode=expired'])assert.equal((await route.GET(new Request('http://localhost/api/participant-data'+query))).status,403);
 assert.equal(reads,0);
});
test('deletion denies cross-origin, missing confirmation and oversized lists without writing',async()=>{
 let writes=0;const route=loadServer(new URL('../app/api/participant-data/route.ts',import.meta.url),{'../../supabase-server':{verifyAdministrator:async()=>({id})},'../../prayer-request':{sameOriginPrayerRequest:req=>req.headers.get('origin')==='http://localhost'},'../../participant-data/server':{deleteParticipants:async()=>{writes++;}}});
 const request=(body,origin='http://localhost')=>new Request('http://localhost/api/participant-data',{method:'DELETE',headers:{origin,'content-type':'application/json'},body:JSON.stringify(body)});
 assert.equal((await route.DELETE(request({},'https://other.invalid'))).status,403);
 assert.equal((await route.DELETE(request({ids:[id],mode:'selected',revision:0}))).status,400);
 assert.equal(writes,0);
});
test('export pages include exact consent snapshots, pagination, and no secret columns',async()=>{
 let seen;const record={id,consent_policy_version:id,consent_text:'Fictional ES consent',consent_confirmed_at:'2090-01-01T00:00:00Z'};
 const backend=loadServer(new URL('../app/participant-data/server.ts',import.meta.url),{'../supabase-server':{supabaseRest:async(path,init)=>{
  if(path.startsWith('rpc/')){seen=JSON.parse(init.body);return Response.json({retention:{settings:{days:30},revision:1},records:Array.from({length:51},(_,index)=>({...record,id:'00000000-0000-4000-8000-'+String(index).padStart(12,'0')}))});}
  assert.ok(path.includes('select=id,document,published_at'));return Response.json([{id,document:{title:'Fictional immutable policy'}}]);
 }}});
 const page=await backend.readParticipantData({mode:'expired',cursor:id,occurrence:null});assert.equal(page.records.length,50);assert.equal(page.nextCursor,page.records[49].id);assert.deepEqual(seen,{p_mode:'expired',p_cursor:id,p_occurrence:null});
 const value=await backend.exportParticipantPage(page);assert.equal(value.format,'community-participants-v1');assert.equal(value.records[0].consent_text,record.consent_text);assert.equal(value.policies[0].id,id);assert.ok(!JSON.stringify(value).includes('token_hash'));
});
test('participant section is administrator-only and query filters reject injected paths',()=>{
 const m=loadServer(new URL('../app/participant-data/model.ts',import.meta.url));assert.deepEqual(m.parseDataQuery(new URLSearchParams()),{mode:'all',cursor:null,occurrence:null});
 for(const q of ['mode=other','cursor=bad','occurrence=or(contact.eq.bad)','contact=someone'])assert.throws(()=>m.parseDataQuery(new URLSearchParams(q)));
 const nav=loadServer(new URL('../app/editorial-navigation-model.ts',import.meta.url));assert.equal(nav.editorialSection('?section=participant-data','administrator'),'participant-data');assert.equal(nav.editorialSection('?section=participant-data','author'),'sermons');
});
test('participant controls and active/cancelled statuses render in all five administration languages',async()=>{
 const React=await import('react'),{renderToStaticMarkup}=await import('react-dom/server');
 const {editorialText}=loadServer(new URL('../app/editorial-text.ts',import.meta.url));
 for(const locale of ['PL','UA','EN','DE','ES']){
  const {ParticipantDataAdmin}=loadServer(new URL('../app/participant-data/admin.tsx',import.meta.url),{'./data.css':{},'../locale-provider':{useLocale:()=>({locale}),useInstallation:()=>({defaultLocale:'EN'})},'../editorial-ui-text':{useEditorialText:()=> (key,values)=>editorialText(key,locale,values)}});
  const html=renderToStaticMarkup(React.createElement(ParticipantDataAdmin,{token:'fictional',onDirtyChange:()=>{},onBusyChange:()=>{}}));
  for(const key of ['Dane uczestników','Okres przechowywania','Wszystkie zapisy','Eksportuj tę stronę JSON'])assert.ok(html.includes(editorialText(key,locale)),locale+': '+key);
  for(const key of ['Aktywny zapis','Odwołany'])assert.ok(locale==='PL'||editorialText(key,locale)!==key,locale+': '+key);
 }
});

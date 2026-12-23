import test from 'node:test';import assert from 'node:assert/strict';import {loadServer} from './load-server.mjs';
test('sermon write API accepts five language codes, preserves authored text and rejects unknown languages',async()=>{
 let saved;const route=loadServer(new URL('../app/api/sermons/route.ts',import.meta.url),{
 '../../public-content-server':{},'../../public-cache':{invalidatePublicContent:()=>{}},'../../sermon-video-store':{sermonVideoStatus:()=> 'empty'},
 '../../supabase-server':{verifyNewsAuthor:async()=>({id:'owner'}),supabaseRest:async(_,init)=>{saved=JSON.parse(init.body);return new Response(null,{status:201});}},
 '../../sermons-server':{validSermonId:()=>true,findSermon:async()=>null,sermonDto:row=>({title:row.title,language:row.language,status:row.status})}
 });
 const send=language=>route.PUT(new Request('http://localhost/api/sermons',{method:'PUT',headers:{'content-type':'application/json'},body:JSON.stringify({id:crypto.randomUUID(),title:'Szkic',date:'2026-01-02',language,status:'Szkic',bibleBook:''})}));
 for(const language of ['PL','UA','EN','DE','ES']){const response=await send(language);assert.equal(response.status,200,language);assert.equal(saved.language,language);assert.equal(saved.title,'Szkic');assert.equal(saved.status,'Szkic');}
 assert.equal((await send('FR')).status,400);
});

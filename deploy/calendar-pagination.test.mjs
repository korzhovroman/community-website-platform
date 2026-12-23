import test from'node:test';import assert from'node:assert/strict';import{loadServer}from'./load-server.mjs';
const file=p=>new URL('../app/'+p,import.meta.url),id=n=>'00000000-0000-4000-8000-'+String(n).padStart(12,'0');
test('public pages expose a next cursor and never request an unbounded occurrence collection',async()=>{
 const calls=[];const rows=Array.from({length:101},(_,n)=>({id:id(n+1),event_id:id(900),starts_at:'2090-01-01T10:00:00+00:00',ends_at:'2090-01-01T11:00:00+00:00',title:'Fictional',description:'',location:'',rsvp_enabled:false,capacity:null}));
 const m=loadServer(file('calendar/server.ts'),{'../supabase-server':{supabaseRest:async(path,init)=>{calls.push({path,body:JSON.parse(init?.body??'{}')});return Response.json(rows);}}});
 const result=await m.listCalendar();assert.equal(result.occurrences.length,100);assert.ok(result.nextCursor);assert.equal(calls.length,1);assert.ok(!calls[0].path.includes('limit=200'));
});
test('cursors are scope/range bound, expire and reject malformed input before any database read',async()=>{
 const m=loadServer(file('calendar/pagination.ts')),base={scope:'public',month:'2090-06',day:null,since:new Date().toISOString(),id:id(1),start:'2090-06-01T10:00:00.123456+00:00'};
 const cursor=m.calendarCursor(base);assert.equal(m.readCalendarCursor(cursor,'public','2090-06').start,base.start);
 for(const args of [[cursor,'editor',null],[cursor,'public','2090-07'],[cursor,'public','2090-06','2090-06-01'],['bad cursor','public',null],['x'.repeat(601),'public',null],[m.calendarCursor({...base,since:'2000-01-01T00:00:00.000Z'}),'public','2090-06']])assert.throws(()=>m.readCalendarCursor(...args));
 let calls=0;const server=loadServer(file('calendar/server.ts'),{'../supabase-server':{supabaseRest:async()=>{calls++;return Response.json([]);}}});
 for(const month of ['2090-13','2090-1','2090-06);drop'])await assert.rejects(server.listCalendar(null,month));
 await assert.rejects(server.listCalendar(null,'2090-02','2090-02-31'));assert.equal(calls,0);
});
test('month/day pages use exact local-date RPC filters and a bounded day summary',async()=>{
 const calls=[];const m=loadServer(file('calendar/server.ts'),{'../supabase-server':{supabaseRest:async(path,init)=>{calls.push({path,body:JSON.parse(init.body)});return Response.json(path.includes('public_days')?[{day:'2090-06-01',count:350}]:[]);}}});
 const page=await m.listCalendar(null,'2090-06','2090-06-01');assert.deepEqual(page.days,[{day:'2090-06-01',count:350}]);assert.equal(page.nextCursor,null);assert.equal(calls.length,2);assert.equal(calls[0].body.p_day,'2090-06-01');assert.equal(calls[1].body.p_month,'2090-06-01');
});
test('editor pages use immutable ID ordering, limit 51 and keep private dates scoped to one series',async()=>{
 const calls=[];const rows=Array.from({length:51},(_,i)=>({id:id(i+1),draft:{rsvpFields:{firstName:false,lastName:false,phone:false}},revision:1,published_at:null}));
 const m=loadServer(file('calendar/server.ts'),{'../supabase-server':{supabaseRest:async(path)=>{calls.push(path);return Response.json(path.startsWith('church_calendar_events')?rows:[]);}}});
 const page=await m.listCalendarEditor();assert.equal(page.events.length,50);assert.ok(page.nextCursor);await m.listCalendarEditor(page.nextCursor);
 const query=new URL('http://local.invalid/'+calls[1]);assert.equal(query.searchParams.get('id'),'gt.'+id(50));assert.equal(query.searchParams.get('order'),'id.asc');assert.equal(query.searchParams.get('limit'),'51');
 await m.listCalendarEventDates(id(88));assert.ok(calls[2].includes('event_id=eq.'+id(88)));assert.ok(calls[2].includes('limit=53'));
});
test('private page and event-date scopes remain administrator-only and invalid public ranges are 400',async()=>{
 let reads=0;const route=loadServer(file('api/calendar/route.ts'),{'../../supabase-server':{verifyAdministrator:async()=>null},'../../calendar/server':{listCalendarEditor:async()=>{reads++;},listCalendarEventDates:async()=>{reads++;}}});
 for(const scope of ['editor&cursor=bad','event_dates&eventId='+id(1)])assert.equal((await route.GET(new Request('http://local.invalid/api/calendar?scope='+scope))).status,403);assert.equal(reads,0);
 const real=loadServer(file('api/calendar/route.ts'),{'../../supabase-server':{verifyAdministrator:async()=>null,supabaseRest:async()=>{throw Error('must not fetch');}}});assert.equal((await real.GET(new Request('http://local.invalid/api/calendar?month=2090-99'))).status,400);
});
test('page controls identify the current page and retain five-language navigation labels',async()=>{
 const React=await import('react'),{renderToStaticMarkup}=await import('react-dom/server');
 for(const[locale,label]of Object.entries({PL:'Strona',UA:'Сторінка',EN:'Page',DE:'Seite',ES:'Página'})){
 const{CalendarPager}=loadServer(file('calendar/paging-controls.tsx'),{'../locale-provider':{useLocale:()=>({locale})}});
 const html=renderToStaticMarkup(React.createElement(CalendarPager,{page:3,next:true,previous:true,loading:false,error:false,onNext(){},onPrevious(){},onReload(){},onRetry(){}}));assert.ok(html.includes(label+' 3'),html);
 }
});

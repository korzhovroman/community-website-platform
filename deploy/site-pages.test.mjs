import {test} from "node:test";
import assert from "node:assert/strict";
import {loadServer} from "./load-server.mjs";
const {emptyHomePage,emptyPage,HOME_PAGE_SLUG,isOrdinaryPageSlug,isPageSlug,isPageWriteTarget,pageButtonHref,readPageContent}=loadServer(new URL("../app/site-pages/model.ts",import.meta.url));

test("validates stable custom page slug",()=>{
 for(const bad of ["", "A-b","a--b","-a","a-","a?b","../x","a/b","a".repeat(73)])assert.equal(isPageSlug(bad),false,bad);
 assert.equal(isPageSlug("dla-dzieci-1"),true);
});
test("keeps menu order and sequence of editable blocks",()=>{
 const page={...emptyPage(),title:" Dla dzieci ",showInMenu:true,menuOrder:10,blocks:[{type:"video",url:" https://youtu.be/abcdefghijk "},{type:"text",html:"<p>Hello</p>"}]};
 const parsed=readPageContent(page);
 assert.equal(parsed.title,"Dla dzieci");
 assert.equal(parsed.showInMenu,true);
 assert.equal(parsed.menuOrder,10);
 assert.deepEqual(parsed.blocks,[{type:"video",url:"https://youtu.be/abcdefghijk"},{type:"text",html:"<p>Hello</p>"}]);
});
test("rejects arbitrary blocks, empty title, invalid menu order and oversized text",()=>{
 const p={...emptyPage(),title:"Dla dzieci"};
 for(const bad of [{...p,title:" "},{...p,menuOrder:0.1},{...p,showInMenu:"true"},{...p,blocks:[{type:"iframe",url:"https://evil.invalid"}]},{...p,blocks:[{type:"text",html:"a".repeat(24001)}]}])assert.equal(readPageContent(bad),null);
});

test("home slug cannot be taken by an ordinary page",()=>{
 assert.equal(isOrdinaryPageSlug(HOME_PAGE_SLUG),false);
 assert.equal(isPageWriteTarget(HOME_PAGE_SLUG,"home"),true);
 assert.equal(isPageWriteTarget(HOME_PAGE_SLUG,undefined),false);
 assert.equal(isPageWriteTarget("dla-dzieci","home"),false);
 assert.equal(isPageWriteTarget("dla-dzieci",undefined),true);
 assert.equal(emptyHomePage().showInMenu,false);
});
test("meeting details and button are safe structured blocks",()=>{
 const page={...emptyHomePage(),blocks:[{type:"gathering",title:" Spotkanie ",time:"Niedziela 11:00",location:"Example city"},{type:"button",label:"Zobacz",href:"/wydarzenia"}]};
 assert.deepEqual(readPageContent(page).blocks,[{type:"gathering",title:"Spotkanie",time:"Niedziela 11:00",location:"Example city"},{type:"button",label:"Zobacz",href:"/wydarzenia"}]);
 for(const bad of ["javascript:alert(1)","//outside.invalid","/\\outside.invalid","http://outside.invalid","https://user:pass@outside.invalid","https://outside.invalid/a\nb"]) assert.equal(pageButtonHref(bad),null,bad);
});

test('cover block keeps safe image, copy, layout and optional action',()=>{
 const cover={type:'cover',title:' Witaj ',description:'Dane fikcyjne',imageId:'00000000-0000-4000-8000-000000000001',imageAlt:'Sala demonstracyjna',buttonLabel:'Wydarzenia',buttonHref:'/wydarzenia',layout:'split',imagePosition:'center'};
 const page={...emptyHomePage(),blocks:[cover]};assert.equal(readPageContent(page)?.blocks[0].title,'Witaj');
 for(const patch of [{imageId:'https://remote.invalid/x.jpg'},{imageAlt:''},{layout:'absolute'},{imagePosition:'500px'},{buttonHref:'javascript:alert(1)'},{buttonLabel:''},{title:''}])assert.equal(readPageContent({...page,blocks:[{...cover,...patch}]}),null);
 assert.ok(readPageContent({...page,blocks:[{...cover,imageId:null,imageAlt:'',buttonLabel:'',buttonHref:''}]}));
});

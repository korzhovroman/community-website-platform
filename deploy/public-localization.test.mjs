import test from 'node:test';import assert from 'node:assert/strict';import{readFileSync}from'node:fs';import ts from'typescript';import{loadServer}from'./load-server.mjs';import React from'react';import{renderToStaticMarkup as render}from'react-dom/server';
const file=p=>new URL('../app/'+p,import.meta.url),i18n=loadServer(file('i18n.ts'));
test('builder video controls are localized before any provider iframe is loaded',()=>{
 for(const [locale,label]of Object.entries({PL:'Załaduj zewnętrzne wideo',UA:'Завантажити зовнішнє відео',EN:'Load external video',DE:'Externes Video laden',ES:'Cargar vídeo externo'})){
 const{PageVideo}=loadServer(file('site-pages/video-player.tsx'),{'../locale-provider':{useLocale:()=>({locale,t:s=>i18n.translate(s,locale)})}});
 const html=render(React.createElement(PageVideo,{url:'https://www.youtube.com/watch?v=abcdefghijk'}));assert.ok(html.includes(label),locale+': '+html);assert.ok(!html.includes('<iframe'));
 const{PageVideo:Active}=loadServer(file('site-pages/video-player.tsx'),{'react':{...React,useState:()=>[true,()=>{}]},'../locale-provider':{useLocale:()=>({locale,t:s=>i18n.translate(s,locale)})}});const active=render(React.createElement(Active,{url:'https://www.youtube.com/watch?v=abcdefghijk'}));assert.ok(active.includes('title="'+i18n.translate('Film',locale)+'"'));
 }
});
test('installer has five-language copy and maps every known setup failure without rendering unknown server text',()=>{
 const m=loadServer(file('install/messages.ts'));
 for(const[key,values]of Object.entries(m.setupMessages)){assert.equal(values.length,5,key);for(const locale of ['PL','UA','EN','DE','ES'])assert.ok(m.setupText(key,locale).trim());}
 const source=readFileSync(file('api/setup/route.ts'),'utf8');for(const[,error]of source.matchAll(/error: "([^"]+)"/g))assert.ok(m.setupErrorKey(error)!=='unconfirmed'||error.startsWith('Setup was not confirmed.'),error);
 assert.equal(m.setupErrorKey('upstream private details'),'unconfirmed');assert.equal(m.setupErrorKey('constructor'),'unconfirmed');
});
test('installer renders localized headings, labels and checking state in all five languages',()=>{
 const{setupText}=loadServer(file('install/messages.ts'));
 for(const locale of ['PL','UA','EN','DE','ES']){
 const{SetupForm}=loadServer(file('install/setup-form.tsx'),{'./setup.css':{},'../locale-provider':{LocaleScope:({children})=>children},'../editorial-validation':{EditorialFormBoundary:({children})=>children},'../time-zone-field':{TimeZoneField:()=>null}});
 const html=render(React.createElement(SetupForm,{initialLocale:locale}));for(const key of ['heading','language','token','email','password','checking','create'])assert.ok(html.includes(setupText(key,locale)),locale+': '+key);assert.ok(html.includes('lang="'+i18n.localeTag(locale)+'"'));
 }
});
test('extra-section loading, home failure and prayer image labels have all five translations',()=>{
 for(const locale of ['PL','UA','EN','DE','ES']){
 const{HomepageUnavailable}=loadServer(file('homepage-unavailable.tsx'),{'next/navigation':{useRouter:()=>({refresh(){}})},'./locale-provider':{useLocale:()=>({locale,t:s=>i18n.translate(s,locale)})},'./public-layout':{PublicHeader:()=>null,PublicFooter:()=>null}});
 const html=render(React.createElement(HomepageUnavailable));assert.ok(html.includes(i18n.translate('Nie udało się wczytać strony głównej.',locale)));if(locale!=='PL')assert.ok(!html.includes('Spróbuj ponownie'));
 assert.ok(locale==='PL'||i18n.translate('Wczytywanie…',locale)!=='Wczytywanie…');
 const{WeeklyPrayerContent}=loadServer(file('weekly-prayer-public.tsx'),{'./homepage-responsive-image':{HomepageResponsiveImage:props=>React.createElement('img',props)}});
 const copy={title:'Authored example',body:'Authored text',bibleReference:''};const item={id:'00000000-0000-4000-8000-000000000001',defaultLocale:'EN',translations:Object.fromEntries(['PL','UA','EN','DE','ES'].map(l=>[l,copy])),imageUrl:'/fictional.png',imageAlt:'Authored photo',startsOn:'2026-01-01',endsOn:'2026-01-07'};
 const prayer=render(React.createElement(WeeklyPrayerContent,{item,locale}));assert.ok(prayer.includes(i18n.translate('otwórz w nowym oknie',locale)));assert.ok(prayer.includes('Authored text'));
 }
});
test('fallback keeps an entire authored copy, identifies its actual language and never changes stored translations',()=>{
 const{resolveContentCopy}=loadServer(file('content-locale.ts'));
 const copies=Object.fromEntries(['PL','UA','EN','DE','ES'].map(l=>[l,{title:'',body:'',excerpt:'',imageAlt:''}]));copies.PL={title:'Original title',body:'Original body',excerpt:'Original excerpt',imageAlt:''};copies.DE={title:'Deutscher Titel',body:'Deutscher Text',excerpt:'Deutsche Zusammenfassung',imageAlt:''};
 const item={defaultLocale:'ES',translations:copies,imageUrl:''},before=structuredClone(item);
 const resolved=resolveContentCopy(item,'EN');assert.equal(resolved.locale,'PL');assert.equal(resolved.copy,copies.PL);assert.equal(resolved.fallback,true);
 copies.EN.title='Partial English';const article=resolveContentCopy(item,'EN',copy=>!!copy.title&&!!copy.body);assert.equal(article.locale,'PL');assert.equal(copies.EN.body,'');
 copies.EN.title='';assert.deepEqual(item,before);
 const{supportCopy}=loadServer(file('support-display.ts'));assert.equal(supportCopy(item,'EN').locale,'PL');assert.equal(supportCopy(item,'DE').locale,'DE');
 for(const defaultLocale of ['DE','ES']){const other={...item,defaultLocale,translations:{...copies,[defaultLocale]:{...copies.PL,title:'Own '+defaultLocale}}};assert.equal(resolveContentCopy(other,'UA').copy.title,'Own '+defaultLocale);}
});
test('news article fallback remains readable when a later installation default has no authored translation',()=>{
 const locale='EN',{NewsArticle}=loadServer(file('news-article.tsx'),{'./locale-provider':{useLocale:()=>({locale,t:s=>i18n.translate(s,locale)})},'./public-layout':{PublicHeader:()=>null,PublicFooter:()=>null},'./localized-link':props=>React.createElement('a',props),'./homepage-responsive-image':{HomepageResponsiveImage:()=>null}});
 const translations=Object.fromEntries(['PL','UA','EN','DE','ES'].map(l=>[l,{title:'',excerpt:'',body:'',imageAlt:''}]));translations.PL={title:'Original example',excerpt:'Original lead',body:'<p>Original authored body</p>',imageAlt:''};
 const html=render(React.createElement(NewsArticle,{item:{defaultLocale:'ES',translations,category:'Ogłoszenie',publishAt:'',date:'',imageUrl:''}}));assert.ok(html.includes('Original authored body'));assert.ok(html.includes('lang="pl"'));assert.ok(html.includes('Content language'));assert.ok(html.includes('Polski'));
});
test('installer locale parsing accepts only supported codes without enabling public site languages',()=>{
 const{setupLocale}=loadServer(file('installation-model.ts'));for(const[code,locale]of Object.entries({pl:'PL',uk:'UA',UA:'UA',EN:'EN',de:'DE',es:'ES'}))assert.equal(setupLocale(code),locale);for(const code of [undefined,['DE'],'fr','constructor'])assert.equal(setupLocale(code),'PL');
});
const publicModules=['homepage-sections','homepage-unavailable','homepage-public','homepage-block','homepage-newsletter-form','homepage-newsletter-fields','public-layout','public-footer','contact-public','contact-channels','about-public','social-news-public','gatherings','news-public','news-article','events-public','sermons-public','sermon-library','sermon-mini-player','weekly-prayer-public','support-public','support-card','support-copy-field','archived-sermon-public','not-found','umow-spotkanie/page','site-pages/video-player','site-pages/gallery','site-pages/contacts','site-pages/map','site-pages/feed','privacy/view'];
test('public section literal UI calls are registered and visible literal text contains only provider brands',()=>{
 const known=new Set(i18n.messages.map(row=>row[0]));for(const path of ['public-ui-messages.ts','i18n-admin.ts','profile/messages.ts','smtp/messages.ts','site-pages/map-groups-messages.ts','builder-ui-messages.ts'])for(const dict of Object.values(loadServer(file(path))))if(dict&&typeof dict==='object')for(const key of Object.keys(dict))known.add(key);
 const brands=new Set(['Google Calendar','Outlook','Apple Calendar','BLIK']);
 for(const name of publicModules){const source=readFileSync(file(name+'.tsx'),'utf8'),ast=ts.createSourceFile(name,source,ts.ScriptTarget.Latest,true,ts.ScriptKind.TSX);function visit(node){
 if(ts.isCallExpression(node)&&['t','translate'].includes(node.expression.getText(ast))&&node.arguments[0]&&ts.isStringLiteral(node.arguments[0]))assert.ok(known.has(node.arguments[0].text),name+': '+node.arguments[0].text);
 if(ts.isJsxText(node)&&/[a-ząćęłńóśźż]{3}/i.test(node.text.trim()))assert.ok(brands.has(node.text.trim()),name+': raw visible text '+node.text.trim());
 ts.forEachChild(node,visit);}visit(ast);}
});
test('partial article translations and metadata resolve to the same complete published copy',async()=>{
 const{resolveArticleCopy}=loadServer(file('content-locale.ts'));const translations=Object.fromEntries(['PL','UA','EN','DE','ES'].map(l=>[l,{title:'',body:'',excerpt:'',imageAlt:''}]));translations.PL={title:'Complete example',body:'<p>Complete authored body</p>',excerpt:'Complete lead',imageAlt:''};translations.EN.title='Partial title';
 const item={defaultLocale:'ES',translations,imageUrl:''};assert.equal(resolveArticleCopy(item,'EN').locale,'PL');
 const m=loadServer(file('page-metadata.ts'),{'./news-server':{getPublicNews:async()=>item},'./locale-server':{siteOrigin:()=> 'http://127.0.0.1:43912',configuredInstallation:async()=>({siteName:'Fictional'}),languageAlternates:async()=>({canonical:'http://127.0.0.1:43912/en/aktualnosci/example'})},'./profile/server':{getPublicProfile:async()=>null}});
 const meta=await m.getPageMetadata('/aktualnosci/example','EN');assert.equal(meta.title,'Complete example');assert.equal(meta.description,'Complete lead');assert.equal(translations.EN.title,'Partial title');
});

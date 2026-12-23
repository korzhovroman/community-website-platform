import test from 'node:test';
import assert from 'node:assert/strict';
import { loadServer } from './load-server.mjs';
const routing=loadServer(new URL('../app/locale-routing.ts',import.meta.url));
const i18n=loadServer(new URL('../app/i18n.ts',import.meta.url));
const dictionaries=loadServer(new URL('../app/i18n-de-es.ts',import.meta.url));
test('five public locales preserve links, queries, fragments and private routes',()=>{
 for(const [tag,locale] of [['pl','PL'],['uk','UA'],['en','EN'],['de','DE'],['es','ES']]){
  assert.equal(routing.pathLocale('/'+tag+'/wydarzenia'),locale);
  assert.equal(routing.localizedHref('/uk/wydarzenia?q=1#event',locale),`/${tag}/wydarzenia?q=1#event`);
  for(const path of ['/redakcja','/api/setup','/install','/images/logo.png'])assert.equal(routing.localizedHref(path,locale),path);
  assert.equal(i18n.validLocale(locale),locale);assert.equal(i18n.localeTag(locale),tag);
 }
 assert.equal(routing.pathLocale('/desktop'),null);
});
test('every public catalogue message has German and Spanish translations',()=>{
 for(const [source] of i18n.messages){assert.equal(dictionaries.germanSpanish[source]?.length,2,source);assert.ok(i18n.translate(source,'DE').trim());assert.ok(i18n.translate(source,'ES').trim());}
 assert.equal(i18n.translate('Zaloguj się','DE'),'Anmelden');assert.equal(i18n.translate('Hasło','ES'),'Contraseña');
 assert.equal(i18n.dateLocale('DE'),'de-DE');assert.equal(i18n.dateLocale('ES'),'es-ES');
});

test('content falls back to the installation language without changing authored translations',()=>{
 const {contentCopy}=loadServer(new URL('../app/content-locale.ts',import.meta.url));
 const item={defaultLocale:'ES',translations:{PL:{title:'Polski'},UA:{title:''},EN:{title:''},DE:{title:''},ES:{title:'Español'}}};
 assert.equal(contentCopy(item,'DE').title,'Español');assert.equal(item.translations.DE.title,'');assert.equal(contentCopy(item,'PL').title,'Polski');
});
test('homepage validation accepts German primary content and rejects a missing German required field',()=>{
 const home=loadServer(new URL('../app/homepage-model.ts',import.meta.url));const block=home.defaultHomeBlock('hero');
 for(const key of Object.keys(block.translations.PL))block.translations.PL[key]='';
 assert.ok(home.validateHomeBlock(block,'DE'));block.translations.DE.title='';assert.throws(()=>home.validateHomeBlock(block,'DE'));
});
test('legacy support documents retain original translations when DE/ES fields are not yet authored',()=>{
 const support=loadServer(new URL('../app/support-model.ts',import.meta.url));const item=support.defaultSupportGeneral();delete item.translations.DE;delete item.translations.ES;
 const parsed=support.validateSupportDocument(item);assert.equal(parsed.translations.DE.title,'');assert.equal(parsed.translations.PL.title,item.translations.PL.title);
});
test('all supported Bible-book filter labels are available in German and Spanish',()=>{
 const {BIBLE_BOOKS}=loadServer(new URL('../app/bible-books.ts',import.meta.url));const {bibleBookLabel}=loadServer(new URL('../app/bible-book-translations.ts',import.meta.url));
 assert.equal(BIBLE_BOOKS.length,66);for(const book of BIBLE_BOOKS)for(const locale of ['DE','ES'])assert.ok(bibleBookLabel(book,locale));assert.equal(bibleBookLabel(BIBLE_BOOKS[0],'DE'),'Genesis');assert.equal(bibleBookLabel(BIBLE_BOOKS[0],'ES'),'Génesis');
});

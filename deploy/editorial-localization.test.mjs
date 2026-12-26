import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import ts from 'typescript';
import {loadServer} from './load-server.mjs';
const {editorialMessages}=loadServer(new URL('../app/editorial-messages.ts',import.meta.url));
const {editorialText}=loadServer(new URL('../app/editorial-text.ts',import.meta.url));
const {builderUiMessages}=loadServer(new URL('../app/builder-ui-messages.ts',import.meta.url));
const {administrationMessages}=loadServer(new URL('../app/i18n-admin.ts',import.meta.url));
const {isUiMessage}=loadServer(new URL('../app/i18n.ts',import.meta.url));
const modules=['participant-data/admin','privacy/admin','rsvp-consent/admin','rsvp-consent/evidence','church-app','sermon-admin','event-admin','homepage-admin','support-admin','weekly-prayer-admin','appointment-admin','user-admin','site-settings-admin','installation-settings-admin','content-bulk','sermon-video-editor','sermon-metadata-field','rich-text-editor','editorial-navigation'];
test('editorial dictionary covers four translations and preserves every interpolation parameter',()=>{
 for(const [key,translations] of Object.entries(editorialMessages)){
  assert.equal(translations.length,4,key);const names=[...key.matchAll(/\{v\d+\}/g)].map(m=>m[0]).sort();
  for(const text of translations){assert.ok(text.trim(),key);assert.deepEqual([...text.matchAll(/\{v\d+\}/g)].map(m=>m[0]).sort(),names,key);}
 }
});
test('all literal UI translation calls in legacy editorial modules have five-language coverage',()=>{
 for(const name of modules){const filename=new URL('../app/'+name+'.tsx',import.meta.url),file=ts.createSourceFile(name,readFileSync(filename,'utf8'),ts.ScriptTarget.Latest,true,ts.ScriptKind.TSX);function visit(node){
  if(ts.isCallExpression(node)&&['t','toolbarButton'].includes(node.expression.getText(file))&&node.arguments[0]&&ts.isStringLiteral(node.arguments[0])){const key=node.arguments[0].text;assert.ok(editorialMessages[key]||editorialMessages[key.trim()]||builderUiMessages[key]||administrationMessages[key]||isUiMessage(key),name+': '+key);}
  ts.forEachChild(node,visit);
 }visit(file);}
});
test('translation leaves authored values intact, interpolates once and handles concrete server validation errors',()=>{
 assert.equal(editorialText('Wybierz {v0}','ES',{v0:'Szkic {v1}'}),'Seleccionar Szkic {v1}');
 assert.equal(editorialText('Unchanged author content','DE'),'Unchanged author content');
 assert.equal(editorialText('Nieprawidłowe pole: account (limit 32).','EN'),'Invalid field: account (limit 32).');
 assert.equal(editorialText('brak','DE'),'fehlt');assert.equal(editorialText('robocze','ES'),'borrador');
 assert.equal(editorialText('Szkic','PL'),'Szkic');assert.equal(editorialText('Szkic','UA'),'Чернетка');
 assert.equal(editorialText(' · Maksymalnie 100 na operację','DE'),' · Höchstens 100 je Vorgang');
});
test('localized labels never become stored status, role or module values',()=>{
 for(const name of modules){const file=ts.createSourceFile(name,readFileSync(new URL('../app/'+name+'.tsx',import.meta.url),'utf8'),ts.ScriptTarget.Latest,true,ts.ScriptKind.TSX);function visit(node){
  if(ts.isBinaryExpression(node)&&[ts.SyntaxKind.EqualsEqualsEqualsToken,ts.SyntaxKind.ExclamationEqualsEqualsToken].includes(node.operatorToken.kind))for(const side of [node.left,node.right])assert.ok(!(ts.isCallExpression(side)&&side.expression.getText(file)==='t'),name+': translated comparison');
  if(ts.isJsxElement(node)&&node.openingElement.tagName.getText(file)==='option'&&node.getText(file).includes('{t('))assert.ok(node.openingElement.attributes.properties.some(a=>a.name?.getText(file)==='value'),name+': option needs raw value');
  ts.forEachChild(node,visit);
 }visit(file);}
});
test('native required/range/format validation follows the administration locale',()=>{
 const {editorialValidationMessage}=loadServer(new URL('../app/editorial-validation.tsx',import.meta.url),{'./locale-provider':{},'./editorial-text':{editorialText}});
 assert.equal(editorialValidationMessage({valueMissing:true},'DE','',''),'Fülle dieses Feld aus.');
 assert.equal(editorialValidationMessage({rangeOverflow:true},'ES','','12'),'El valor no debe superar 12.');
});
test('metadata field labels translate while authored option values remain unchanged',async()=>{
 const React=await import('react');const{renderToStaticMarkup}=await import('react-dom/server');
 for(const locale of ['PL','UA','EN','DE','ES']){const{SermonMetadataField}=loadServer(new URL('../app/sermon-metadata-field.tsx',import.meta.url),{'./editorial-ui-text':{useEditorialText:()=> (s,v)=>editorialText(s,locale,v)}});
  const html=renderToStaticMarkup(React.createElement(SermonMetadataField,{label:'Kaznodzieja',value:'Szkic',options:['Szkic'],maxLength:100,onChange:()=>{}}));
  assert.match(html,/<option value="Szkic" selected="">Szkic<\/option>/);assert.ok(html.includes(editorialText('Dodaj nowe',locale)));assert.ok(html.includes(editorialText('Kaznodzieja',locale)));
 }
});

test('inherited block definitions, generated fields and visibility labels have editorial translations',()=>{
 const {homeDefinitions,homeBlockParts}=loadServer(new URL('../app/homepage-model.ts',import.meta.url));
 const invariant=new Set(['Telefon','E-mail','WhatsApp','Telegram','Facebook','Instagram','YouTube','Parking']);
 for(const definition of homeDefinitions){
  const labels=[definition.description,...definition.fields.map(f=>f.label),...definition.imageSlots.map(f=>f.label),...homeBlockParts(definition.id).map(f=>f.label)];
  if(!definition.title.startsWith('Poznajmy się · '))labels.push(definition.title);
  for(const label of labels)if(!invariant.has(label))for(const locale of ['UA','EN','DE','ES'])assert.ok(editorialMessages[label]||builderUiMessages[label]||administrationMessages[label]||isUiMessage(label)||editorialText(label,locale)!==label,definition.id+': '+label+' '+locale);
 }
});

test('the sign-in screen renders editorial session notices in all five languages',async()=>{
 const React=await import('react');const{renderToStaticMarkup}=await import('react-dom/server');
 const {translate}=loadServer(new URL('../app/i18n.ts',import.meta.url));
 for(const locale of ['PL','UA','EN','DE','ES']){
  const{AdminLogin}=loadServer(new URL('../app/editorial-login.tsx',import.meta.url),{
   './locale-provider':{useLocale:()=>({t:s=>translate(s,locale)})},
   './editorial-ui-text':{useEditorialText:()=>s=>editorialText(s,locale)},
   './public-layout':{Brand:()=>React.createElement('span',null,'Fictional community')},
  });
  for(const notice of ['Wylogowano z panelu.','Sesja wygasła. Zaloguj się ponownie.']){
   const html=renderToStaticMarkup(React.createElement(AdminLogin,{notice,onSuccess:()=>{},onCancel:()=>{}}));
   assert.ok(html.includes(editorialText(notice,locale)),locale+': '+notice);
  }
 }
});

test('sign-in resend countdown and availability follow all five administration languages',async()=>{
 const React=await import('react');const{renderToStaticMarkup}=await import('react-dom/server');
 const labels={
  PL:seconds=>`Wyślij ponownie za ${seconds} s`,
  UA:seconds=>`Надіслати повторно через ${seconds} с`,
  EN:seconds=>`Resend in ${seconds} s`,
  DE:seconds=>`Erneut senden in ${seconds} s`,
  ES:seconds=>`Reenviar en ${seconds} s`,
 };
 for(const [locale,label]of Object.entries(labels)){
  let state,index;const{AdminLogin}=loadServer(new URL('../app/editorial-login.tsx',import.meta.url),{
   react:{...React,useState:()=>[state[index++],()=>{}]},
   './editorial-ui-text':{useEditorialText:()=>(s,v)=>editorialText(s,locale,v)},
   './public-layout':{Brand:()=>React.createElement('span',null,'Fictional community')},
  });
  for(const seconds of [60,21,1,0])for(const busy of [false,true]){
   state=['','','','owner@example.invalid','',busy,seconds];index=0;
   const html=renderToStaticMarkup(React.createElement(AdminLogin,{onSuccess:()=>{},onCancel:()=>{}}));
   const expected=seconds?label(seconds):editorialText('Wyślij nowy kod',locale);
   const button=[...html.matchAll(/<button\b([^>]*)>(.*?)<\/button>/gs)].find(([, ,text])=>text===expected);
   assert.ok(button,`${locale}: ${seconds}s, busy=${busy}: ${html}`);
   assert.equal(/\bdisabled(?:=|\s|$)/.test(button[1]),busy||seconds>0,`${locale}: resend availability`);
  }
 }
});

test('password-change sign-in notices are localized in all five languages',async()=>{
 const React=await import('react');const{renderToStaticMarkup}=await import('react-dom/server');
 const notices=[
  'Hasło zostało zmienione. Zaloguj się ponownie nowym hasłem.',
  'Hasło zostało zmienione. Zaloguj się nowym hasłem. Nie udało się potwierdzić zakończenia pozostałych sesji.',
  'Nie potwierdzono zmiany hasła. Spróbuj zalogować się nowym hasłem.',
 ];
 for(const locale of ['PL','UA','EN','DE','ES']){
  const{AdminLogin}=loadServer(new URL('../app/editorial-login.tsx',import.meta.url),{
   './editorial-ui-text':{useEditorialText:()=>s=>editorialText(s,locale)},
   './public-layout':{Brand:()=>React.createElement('span',null,'Fictional community')},
  });
  for(const notice of notices){
   const expected=editorialText(notice,locale);
   if(locale!=='PL')assert.notEqual(expected,notice,locale+': untranslated password-change notice');
   const html=renderToStaticMarkup(React.createElement(AdminLogin,{notice,onSuccess:()=>{},onCancel:()=>{}}));
   assert.ok(html.includes('class="account-login-notice" role="status">'+expected+'</p>'),locale+': '+notice);
  }
 }
 assert.equal(editorialText(notices[0],'EN'),'Your password has been changed. Sign in again with your new password.');
});

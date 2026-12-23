import type {Locale} from "./news-model";
import {builderUiMessages} from "./builder-ui-messages";
import {translate} from "./i18n";
import {editorialMessages} from "./editorial-messages";
const patterns=Object.keys(editorialMessages).flatMap(key=>{
 const names=[...key.matchAll(/\{(v\d+)\}/g)].map(match=>match[1]),parts=key.split(/\{v\d+\}/g);
 return names.length>0&&names.length<=4&&/[A-Za-ząćęłńóśźż]/.test(parts.join(""))&&parts.slice(1,-1).every(Boolean)?[{key,names,parts}]:[];
});
function matchedMessage(source:string){
 if(source.length>8192)return null;
 for(const pattern of patterns){
  if(!source.startsWith(pattern.parts[0]))continue;
  let position=pattern.parts[0].length;const values:Record<string,string>={};let valid=true;
  for(let i=0;i<pattern.names.length;i++){
   const next=pattern.parts[i+1],end=next?source.indexOf(next,position):source.length;
   if(end<0){valid=false;break;}
   values[pattern.names[i]]=source.slice(position,end);position=end+next.length;
  }
  if(valid&&position===source.length)return {key:pattern.key,values};
 }
 return null;
}
export function editorialText(source:string|undefined,locale:Locale,values:Record<string,string|number|undefined>={}){
 if(source===undefined)return "";
 let key=source,parameters=values,padding=false;
 if(!editorialMessages[key]&&!builderUiMessages[key]){
  const trimmed=source.trim();
  if(editorialMessages[trimmed]||builderUiMessages[trimmed]){key=trimmed;padding=true;}
  else if(locale!=="PL"){const matched=matchedMessage(source);if(matched){key=matched.key;parameters={...matched.values,...values};}}
 }
 const message=editorialMessages[key];
 let translated=locale==='PL'?key:message?.[({UA:0,EN:1,DE:2,ES:3} as const)[locale]]??builderUiMessages[key]?.[locale]??translate(key,locale);
 if(padding)translated=(source.match(/^\s*/)?.[0]??"")+translated+(source.match(/\s*$/)?.[0]??"");
 return translated.replace(/\{(v\d+)\}/g,(token,name)=>parameters[name]===undefined?token:String(parameters[name]));
}

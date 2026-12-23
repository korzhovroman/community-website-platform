import {locales,type Locale} from "./news-model";
export function resolveContentCopy<T extends {title:string}>(item:{translations:Record<Locale,T>;defaultLocale?:Locale},locale:Locale,complete:(copy:T)=>boolean=copy=>!!copy.title.trim()){
 const order=[...new Set([locale,item.defaultLocale??"PL",...locales])];
 const language=order.find(key=>item.translations[key]&&complete(item.translations[key]))??order.find(key=>item.translations[key]?.title.trim())??locale;
 return {copy:item.translations[language],locale:language,fallback:language!==locale};
}
export function contentCopy<T extends {title:string}>(item:{translations:Record<Locale,T>;defaultLocale?:Locale},locale:Locale):T{return resolveContentCopy(item,locale).copy;}
export function resolveArticleCopy<T extends {title:string;body:string}>(item:{translations:Record<Locale,T>;defaultLocale?:Locale},locale:Locale){
 const hasBody=Object.values(item.translations).some(copy=>copy.title.trim()&&copy.body.trim());
 return resolveContentCopy(item,locale,copy=>!!copy.title.trim()&&(!hasBody||!!copy.body.trim()));
}

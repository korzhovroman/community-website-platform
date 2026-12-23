import {parseAppearance,appearanceVariables,validateAppearance,type Appearance} from "./style-model";
import {isInstallationLocale,type InstallationLocale as Locale} from "../installation-model";
import {defaultTheme,parseTheme,themeCssVariables,validColor,validateThemeForPublish,contrastRatio,colorLuminance,type Theme} from "../theme/model";
import {pageButtonHref} from "../site-pages/model";
import type {CSSProperties} from "react";
export type DesignLink={id:string;label:string;href:string;visible:boolean;newTab:boolean};
export type SiteDesign={appearance?:Appearance;contentLocale?:Locale;translations?:Partial<Record<Locale,Record<string,string>>>;theme:Theme;colors:{surface:string;muted:string;border:string;headerBackground:string;headerText:string;footerBackground:string;footerText:string};header:{layout:"left"|"center";position:"sticky"|"static";showName:boolean;showLanguages:boolean;logoSize:number;height:number;brandHref:string;action:{enabled:boolean;label:string;href:string}};menu:{links:DesignLink[];autoPages:boolean;excludedPages:string[]};footer:{enabled:boolean;layout:"columns"|"stacked";showBrand:boolean;showVisit:boolean;showContacts:boolean;showSocials:boolean;tagline:string;visitTitle:string;contactTitle:string;linksTitle:string;links:DesignLink[]}};
export type DesignEntry={draft:SiteDesign;published:SiteDesign|null;revision:number;publishedAt:string|null};
const baseLinks=[["/wydarzenia","Wydarzenia"],["/#visit","Odwiedź nas"],["/o-nas","O nas"],["/aktualnosci","Aktualności"],["/kazania","Nauczanie"],["/wesprzyj-nas","Wesprzyj nas"],["/kontakt","Kontakt"]];
export const defaultDesign=():SiteDesign=>({theme:{...defaultTheme},colors:{surface:"#fffdf8",muted:"#59685e",border:"#c8d2c9",headerBackground:"#fffdf8",headerText:"#153832",footerBackground:"#153832",footerText:"#fffdf8"},header:{layout:"left",position:"sticky",showName:true,showLanguages:true,logoSize:48,height:80,brandHref:"/",action:{enabled:false,label:"Odwiedź nas",href:"/kontakt"}},menu:{links:baseLinks.map(([href,label],i)=>({id:`base-${i}`,href,label,visible:true,newTab:false})),autoPages:true,excludedPages:[]},footer:{enabled:true,layout:"columns",showBrand:true,showVisit:true,showContacts:true,showSocials:true,tagline:"Razem we wspólnocie",visitTitle:"Odwiedź nas",contactTitle:"Kontakt",linksTitle:"Informacje",links:[{id:"privacy",label:"Polityka prywatności",href:"/polityka-prywatnosci",visible:true,newTab:false}]}});
function object(v:unknown,keys:string[]){if(!v||typeof v!=="object"||Array.isArray(v)||Object.keys(v).sort().join()!==[...keys].sort().join())throw Error("Nieprawidłowe ustawienia projektu.");return v as Record<string,unknown>;}
function text(v:unknown,max:number,required=true,multiline=false){if(typeof v!=="string"||v.length>max||(multiline?/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/:/[\u0000-\u001f\u007f]/).test(v)||required&&!v.trim())throw Error("Sprawdź podpisy i treść ustawień.");return v.trim();}
function bool(v:unknown){if(typeof v!=="boolean")throw Error("Nieprawidłowy przełącznik.");return v;}
function number(v:unknown,min:number,max:number){if(typeof v!=="number"||!Number.isInteger(v)||v<min||v>max)throw Error("Wartość poza dozwolonym zakresem.");return v;}
function href(v:unknown){let result=pageButtonHref(v);if(!result&&typeof v==='string'&&v.length<=1000&&!/[\\\u0000-\u0020\u007f]/.test(v)){try{const url=new URL(v);if(url.protocol==='http:'&&!url.username&&!url.password&&!url.port)result=url.href;}catch{}}if(!result)throw Error("Użyj ścieżki /… albo pełnego adresu HTTP(S).");return result;}
function links(v:unknown):DesignLink[]{if(!Array.isArray(v)||v.length>24)throw Error("Możesz dodać do 24 odnośników.");const ids=new Set<string>();return v.map(raw=>{const x=object(raw,["id","label","href","visible","newTab"]);if(typeof x.id!=="string"||!/^[-a-zA-Z0-9_]{1,80}$/.test(x.id)||ids.has(x.id))throw Error("Nieprawidłowy identyfikator odnośnika.");ids.add(x.id);return {id:x.id,label:text(x.label,80),href:href(x.href),visible:bool(x.visible),newTab:bool(x.newTab)};});}
export function parseDesign(v:unknown):SiteDesign{
 if(!v||typeof v!=="object"||Array.isArray(v))throw Error("Nieprawidłowe ustawienia projektu.");
 const {appearance,contentLocale,translations,...raw}=v as Record<string,unknown>;
 const x=object(raw,["theme","colors","header","menu","footer"]),colors=object(x.colors,["surface","muted","border","headerBackground","headerText","footerBackground","footerText"]),header=object(x.header,["layout","position","showName","showLanguages","logoSize","height","brandHref","action"]),action=object(header.action,["enabled","label","href"]),menu=object(x.menu,["links","autoPages","excludedPages"]),footer=object(x.footer,["enabled","layout","showBrand","showVisit","showContacts","showSocials","tagline","visitTitle","contactTitle","linksTitle","links"]);
 for(const value of Object.values(colors))if(!validColor(value))throw Error("Kolor musi mieć postać #RRGGBB.");
 if(!["left","center"].includes(String(header.layout))||!["sticky","static"].includes(String(header.position))||!["columns","stacked"].includes(String(footer.layout)))throw Error("Nieprawidłowy układ.");
 if(!Array.isArray(menu.excludedPages)||menu.excludedPages.length>100||menu.excludedPages.some(v=>typeof v!=="string"||v.length>72||!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(v)))throw Error("Nieprawidłowe strony menu.");
 const result:SiteDesign={theme:parseTheme(x.theme),colors:colors as SiteDesign["colors"],header:{layout:header.layout as "left"|"center",position:header.position as "sticky"|"static",showName:bool(header.showName),showLanguages:bool(header.showLanguages),logoSize:number(header.logoSize,24,96),height:number(header.height,56,128),brandHref:href(header.brandHref),action:{enabled:bool(action.enabled),label:text(action.label,80),href:href(action.href)}},menu:{links:links(menu.links),autoPages:bool(menu.autoPages),excludedPages:[...new Set(menu.excludedPages as string[])]},footer:{enabled:bool(footer.enabled),layout:footer.layout as "columns"|"stacked",showBrand:bool(footer.showBrand),showVisit:bool(footer.showVisit),showContacts:bool(footer.showContacts),showSocials:bool(footer.showSocials),tagline:text(footer.tagline,400,false,true),visitTitle:text(footer.visitTitle,80),contactTitle:text(footer.contactTitle,80),linksTitle:text(footer.linksTitle,80),links:links(footer.links)}};
 if(appearance!==undefined)result.appearance=parseAppearance(appearance);
 if(contentLocale!==undefined){if(!isInstallationLocale(contentLocale))throw Error("Nieprawidłowy język treści.");result.contentLocale=contentLocale;}
 if(translations!==undefined){
  if(!result.contentLocale||!translations||typeof translations!=="object"||Array.isArray(translations))throw Error("Nieprawidłowe tłumaczenia.");
  const allowed=designCopy(result);result.translations={};
  for(const [locale,copy] of Object.entries(translations)){
   if(!isInstallationLocale(locale)||locale===result.contentLocale||!copy||typeof copy!=="object"||Array.isArray(copy))throw Error("Nieprawidłowe tłumaczenia.");
   const parsed:Record<string,string>={};
   for(const [key,value] of Object.entries(copy)){
    if(!Object.hasOwn(allowed,key))throw Error("Nieobsługiwane pole tłumaczenia.");
    const max=key==='footer.tagline'?400:key.endsWith('Href')||key.endsWith('.href')?1000:80;
    parsed[key]=text(value,max,false,key==='footer.tagline');if(parsed[key]&&max===1000)parsed[key]=href(parsed[key]);
   }
   result.translations[locale]=parsed;
  }
 }
 return result;
}
export function validateDesign(d:SiteDesign){if(d.appearance)validateAppearance(d.appearance,[d.theme.background,d.colors.surface]);validateThemeForPublish(d.theme);if(d.theme.buttonStyle==='outline')for(const bg of [d.colors.surface,...(d.header.action.enabled?[d.colors.headerBackground]:[])])if(contrastRatio(d.theme.accent,bg)<4.5)throw Error("Zwiększ kontrast przycisków względem tła (minimum 4,5:1).");for(const [fg,bg] of [[d.theme.text,d.colors.surface],[d.colors.muted,d.theme.background],[d.colors.muted,d.colors.surface],[d.colors.headerText,d.colors.headerBackground],[d.colors.footerText,d.colors.footerBackground]])if(contrastRatio(fg,bg)<4.5)throw Error("Zwiększ kontrast tekstu względem tła (minimum 4,5:1).");}
export function designVariables(d:SiteDesign):CSSProperties{return {...themeCssVariables(d.theme),...(d.appearance?appearanceVariables(d.appearance):{}),colorScheme:colorLuminance(d.theme.background)<.179?"dark":"light","--design-surface":d.colors.surface,"--design-muted":d.colors.muted,"--design-border":d.colors.border,"--design-header-bg":d.colors.headerBackground,"--design-header-text":d.colors.headerText,"--design-footer-bg":d.colors.footerBackground,"--design-footer-text":d.colors.footerText,"--design-radius":d.theme.buttonRadius+"px","--design-logo-size":d.header.logoSize+"px","--design-header-height":d.header.height+"px","--design-accent-ink":colorLuminance(d.theme.accent)>.179?"#000000":"#ffffff"} as CSSProperties;}
export function designMenu(d:SiteDesign,pages:Array<{slug:string;title:string}>):DesignLink[]{const result=d.menu.links.filter(link=>link.visible);const known=new Set(d.menu.links.map(link=>link.href));if(d.menu.autoPages)for(const page of pages)if(!known.has('/strona/'+page.slug)&&!d.menu.excludedPages.includes(page.slug))result.push({id:'page-'+page.slug,label:page.title,href:'/strona/'+page.slug,visible:true,newTab:false});return result;}

export function designCopy(d:SiteDesign):Record<string,string>{
 return {'header.brandHref':d.header.brandHref,'header.action.label':d.header.action.label,'header.action.href':d.header.action.href,'footer.tagline':d.footer.tagline,'footer.visitTitle':d.footer.visitTitle,'footer.contactTitle':d.footer.contactTitle,'footer.linksTitle':d.footer.linksTitle,...Object.fromEntries(d.menu.links.flatMap(link=>[[`menu.${link.id}.label`,link.label],[`menu.${link.id}.href`,link.href]])),...Object.fromEntries(d.footer.links.flatMap(link=>[[`footer.links.${link.id}.label`,link.label],[`footer.links.${link.id}.href`,link.href]]))};
}
function applyDesignCopy(d:SiteDesign,copy:Record<string,string>):SiteDesign{
 const get=(key:string)=>copy[key];
 return {...d,header:{...d.header,brandHref:get('header.brandHref'),action:{...d.header.action,label:get('header.action.label'),href:get('header.action.href')}},menu:{...d.menu,links:d.menu.links.map(link=>({...link,label:get(`menu.${link.id}.label`),href:get(`menu.${link.id}.href`)}))},footer:{...d.footer,tagline:get('footer.tagline'),visitTitle:get('footer.visitTitle'),contactTitle:get('footer.contactTitle'),linksTitle:get('footer.linksTitle'),links:d.footer.links.map(link=>({...link,label:get(`footer.links.${link.id}.label`),href:get(`footer.links.${link.id}.href`)}))}};
}
export function resolveDesign(d:SiteDesign,locale:Locale,defaultLocale:Locale,editing=false):SiteDesign{
 const base=d.contentLocale??defaultLocale;if(locale===base)return d;
 const copy=designCopy(d);for(const source of [d.translations?.[defaultLocale],d.translations?.[locale]])for(const [key,value] of Object.entries(source??{}))if(value.trim()&&Object.hasOwn(copy,key))copy[key]=value;
 if(editing)for(const [key,value] of Object.entries(d.translations?.[locale]??{}))if(Object.hasOwn(copy,key))copy[key]=value;
 return applyDesignCopy(d,copy);
}
export function missingDesignFields(d:SiteDesign,locale:Locale,defaultLocale:Locale){
 if(locale===(d.contentLocale??defaultLocale))return [];
 return Object.entries(designCopy(d)).filter(([key,value])=>value.trim()&&!key.endsWith('.href')&&!key.endsWith('Href')&&!d.translations?.[locale]?.[key]?.trim()).map(([key])=>key);
}
export function writeDesignLocale(document:SiteDesign,locale:Locale,value:SiteDesign,defaultLocale:Locale):SiteDesign{
 const base=document.contentLocale??defaultLocale,old=designCopy(document),before=designCopy(resolveDesign(document,locale,defaultLocale,true)),next=designCopy(value);
 const translations:SiteDesign['translations']={};for(const [language,copy] of Object.entries(document.translations??{}))translations[language as Locale]=Object.fromEntries(Object.entries(copy).filter(([key])=>Object.hasOwn(next,key)));
 if(locale===base)return {...value,contentLocale:base,translations};
 const patch={...translations[locale]};for(const [key,text] of Object.entries(next))if(text!==before[key])patch[key]=text;
 translations[locale]=patch;
 return {...applyDesignCopy(value,{...next,...Object.fromEntries(Object.entries(old).filter(([key])=>Object.hasOwn(next,key)))}),contentLocale:base,translations};
}

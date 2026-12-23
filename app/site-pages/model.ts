import {parseBlockStyle,type BlockStyle} from "./block-style";
import {isInstallationLocale,type InstallationLocale as Locale} from "../installation-model";
export const isPageCoverId=(value:unknown):value is string=>typeof value==='string'&&/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(value);
export type CoverBlock={type:"cover";title:string;description:string;imageId:string|null;imageAlt:string;buttonLabel:string;buttonHref:string;layout:"split"|"stacked";imagePosition:"top"|"center"|"bottom"};
export type ContactsBlock={type:"contacts";title:string;showName:boolean;showEmail:boolean;showPhone:boolean;showAddress:boolean;showWorshipTimes:boolean;showSocialLinks:boolean};
export const contactVisibilityKeys=["showName","showEmail","showPhone","showAddress","showWorshipTimes","showSocialLinks"] as const;
export const defaultContactsBlock=():ContactsBlock=>({type:"contacts",title:"",showName:true,showEmail:true,showPhone:true,showAddress:true,showWorshipTimes:true,showSocialLinks:true});
export type GalleryImage={id:string;imageId:string;alt:string;caption:string};
export type GalleryBlock={type:"gallery";title:string;columns:1|2|3;images:GalleryImage[]};
export const emptyGalleryBlock=():GalleryBlock=>({type:"gallery",title:"",columns:3,images:[]});
export type MapBlock={type:"map";title:string;zoom:number};
export const emptyMapBlock=():MapBlock=>({type:"map",title:"",zoom:15});
export const feedTypes=["upcoming","news","sermons","groups"] as const;
export type FeedBlock={[Type in typeof feedTypes[number]]:{type:Type;title:string;limit:number;layout:"cards"|"list"}}[typeof feedTypes[number]];
export const emptyFeedBlock=(type:FeedBlock["type"]):FeedBlock=>({type,title:"",limit:3,layout:"cards"});
export type PageBlock = {hidden?:boolean;style?:BlockStyle} & (MapBlock | FeedBlock | GalleryBlock | ContactsBlock | CoverBlock | {type:"text"; html:string} | {type:"video"; url:string} | {type:"gathering";title:string;time:string;location:string} | {type:"button";label:string;href:string});
export type PageCopy={title:string;description:string;blocks:PageBlock[]};
export type PageContent = {contentLocale?:Locale;translations?:Partial<Record<Locale,PageCopy>>;title:string;description:string; showInMenu:boolean; menuOrder:number; blocks:PageBlock[]};
export type EditorPage = {slug:string;draft:PageContent;published:PageContent|null;revision:number};
export const isPageSlug = (slug:unknown):slug is string => typeof slug==="string" && slug.length<=72 && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug);
export const HOME_PAGE_SLUG = "strona-glowna";
export const isOrdinaryPageSlug = (slug:unknown):slug is string => isPageSlug(slug)&&slug!==HOME_PAGE_SLUG;
export function isPageWriteTarget(slug:unknown,target:unknown){
 return target==="home"?slug===HOME_PAGE_SLUG:target===undefined&&isOrdinaryPageSlug(slug);
}
export function pageButtonHref(candidate:unknown):string|null{
 if(typeof candidate!=="string"||candidate.length>1000)return null;
 const href=candidate.trim();
 if(/[\u0000-\u0020\u007f\\]/.test(href))return null;
 if(/^\/(?!\/)/.test(href))return href;
 try{const u=new URL(href);return u.protocol==="https:"&&!u.username&&!u.password&&!u.port?u.href:null;}catch{return null;}
}
export const emptyHomePage=():PageContent=>({title:"Strona kościoła",description:"Baza dla niezależnych witryn wspólnot.",showInMenu:false,menuOrder:100,blocks:[{type:"text",html:"<p>Witamy we wspólnocie.</p>"}]});
export const emptyPage = (): PageContent => ({title:"",description:"",showInMenu:false,menuOrder:100,blocks:[{type:"text",html:""}]});
function readSinglePageContent(value:unknown):PageContent|null {
 if (!value || typeof value!=="object") return null;
 const x=value as Record<string,unknown>;
 if (typeof x.title!=="string"||!x.title.trim()||x.title.length>140||typeof x.description!=="string"||x.description.length>280||typeof x.showInMenu!=="boolean"||typeof x.menuOrder!=="number"||!Number.isInteger(x.menuOrder)||x.menuOrder<0||x.menuOrder>9999||!Array.isArray(x.blocks)||x.blocks.length>30) return null;
 const blocks:PageBlock[]=[];
 for(const raw of x.blocks){
  if (!raw||typeof raw!=="object"||Array.isArray(raw)||(raw.hidden!==undefined&&typeof raw.hidden!=="boolean")) return null;
  if(raw.type==="text"&&typeof raw.html==="string"&&raw.html.length<=24000) blocks.push({type:"text",html:raw.html});
  else if(raw.type==="video"&&typeof raw.url==="string"&&raw.url.length<=1000) blocks.push({type:"video",url:raw.url.trim()});
  else if(raw.type==="gathering"&&typeof raw.title==="string"&&raw.title.trim()&&raw.title.length<=140&&typeof raw.time==="string"&&raw.time.trim()&&raw.time.length<=140&&typeof raw.location==="string"&&raw.location.trim()&&raw.location.length<=200) blocks.push({type:"gathering",title:raw.title.trim(),time:raw.time.trim(),location:raw.location.trim()});
  else if(raw.type==="button"&&typeof raw.label==="string"&&raw.label.trim()&&raw.label.length<=80&&pageButtonHref(raw.href)) blocks.push({type:"button",label:raw.label.trim(),href:pageButtonHref(raw.href)!});
  else if(raw.type==="cover"){
   if(typeof raw.title!=="string"||!raw.title.trim()||raw.title.length>140||typeof raw.description!=="string"||raw.description.length>1000||typeof raw.imageAlt!=="string"||raw.imageAlt.length>280||(raw.imageId!==null&&(!isPageCoverId(raw.imageId)||!raw.imageAlt.trim()))||typeof raw.buttonLabel!=="string"||raw.buttonLabel.length>80||typeof raw.buttonHref!=="string"||!['split','stacked'].includes(raw.layout)||!['top','center','bottom'].includes(raw.imagePosition))return null;
   const label=raw.buttonLabel.trim(),href=raw.buttonHref.trim();
   if((!!label!==!!href)||(href&&!pageButtonHref(href)))return null;
   blocks.push({type:'cover',title:raw.title.trim(),description:raw.description.trim(),imageId:raw.imageId,imageAlt:raw.imageAlt.trim(),buttonLabel:label,buttonHref:href?pageButtonHref(href)!:'',layout:raw.layout,imagePosition:raw.imagePosition});
  }
  else if(raw.type==="map"){
   if(Object.keys(raw).some(key=>!["type","title","zoom","hidden","style"].includes(key))||typeof raw.title!=="string"||raw.title.length>140||!Number.isInteger(raw.zoom)||raw.zoom<3||raw.zoom>18)return null;
   blocks.push({type:"map",title:raw.title.trim(),zoom:raw.zoom});
  }
  else if(feedTypes.includes(raw.type)){
   if(Object.keys(raw).some(key=>!["type","title","limit","layout","hidden","style"].includes(key))||typeof raw.title!=="string"||raw.title.length>140||typeof raw.limit!=="number"||!Number.isInteger(raw.limit)||raw.limit<1||raw.limit>12||!["cards","list"].includes(raw.layout))return null;
   blocks.push({type:raw.type,title:raw.title.trim(),limit:raw.limit,layout:raw.layout});
  }
  else if(raw.type==="gallery"){
   if(Object.keys(raw).some(key=>!["type","title","columns","images","hidden","style"].includes(key))||typeof raw.title!=="string"||raw.title.length>140||![1,2,3].includes(raw.columns)||!Array.isArray(raw.images)||raw.images.length>12)return null;
   const ids=new Set<string>(),images:GalleryImage[]=[];
   for(const image of raw.images){
    if(!image||typeof image!=="object"||Array.isArray(image)||Object.keys(image).sort().join()!=="alt,caption,id,imageId"||!isPageCoverId(image.id)||ids.has(image.id)||!isPageCoverId(image.imageId)||typeof image.alt!=="string"||image.alt.length>280||/[\u0000-\u001f\u007f]/.test(image.alt)||typeof image.caption!=="string"||image.caption.length>400||/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/.test(image.caption))return null;
    ids.add(image.id);images.push({id:image.id,imageId:image.imageId,alt:image.alt.trim(),caption:image.caption.trim()});
   }
   blocks.push({type:"gallery",title:raw.title.trim(),columns:raw.columns,images});
  }
  else if(raw.type==="contacts"){
   if(Object.keys(raw).some(key=>!["type","title","hidden","style",...contactVisibilityKeys].includes(key))||typeof raw.title!=="string"||raw.title.length>140||contactVisibilityKeys.some(key=>typeof raw[key]!=="boolean"))return null;
   blocks.push({type:"contacts",title:raw.title.trim(),showName:raw.showName,showEmail:raw.showEmail,showPhone:raw.showPhone,showAddress:raw.showAddress,showWorshipTimes:raw.showWorshipTimes,showSocialLinks:raw.showSocialLinks});
  }
  else return null;
  if(raw.style!==undefined){try{blocks[blocks.length-1].style=parseBlockStyle(raw.style);}catch{return null;}}
  if(raw.hidden!==undefined)blocks[blocks.length-1].hidden=raw.hidden;
 }
 return {title:x.title.trim(),description:x.description.trim(),showInMenu:x.showInMenu,menuOrder:x.menuOrder,blocks};
}

export function readPageContent(value:unknown):PageContent|null{
 const page=readSinglePageContent(value);if(!page)return null;
 const x=value as Record<string,unknown>;
 if(x.contentLocale!==undefined){if(!isInstallationLocale(x.contentLocale))return null;page.contentLocale=x.contentLocale;}
 if(x.translations!==undefined){
  if(!page.contentLocale||!x.translations||typeof x.translations!=="object"||Array.isArray(x.translations))return null;
  page.translations={};
  for(const [locale,raw] of Object.entries(x.translations)){
   if(!isInstallationLocale(locale)||locale===page.contentLocale||!raw||typeof raw!=="object"||Array.isArray(raw)||Object.keys(raw).sort().join()!=="blocks,description,title")return null;
   const copy=readSinglePageContent({...raw,showInMenu:false,menuOrder:0});if(!copy)return null;
   page.translations[locale]={title:copy.title,description:copy.description,blocks:copy.blocks};
  }
 }
 return page;
}
export function pageCopy(page:PageContent):PageCopy{return {title:page.title,description:page.description,blocks:page.blocks};}
export function hasPageTranslation(page:PageContent,locale:Locale,defaultLocale:Locale){return locale===(page.contentLocale??defaultLocale)||!!page.translations?.[locale];}
export function resolvePage(page:PageContent,locale:Locale,defaultLocale:Locale){
 const base=page.contentLocale??defaultLocale;
 const found=hasPageTranslation(page,locale,defaultLocale)?locale:hasPageTranslation(page,defaultLocale,defaultLocale)?defaultLocale:base;
 const copy=found===base?pageCopy(page):page.translations![found]!;
 return {page:{...page,...copy},locale:found,fallback:found!==locale};
}
export function writePageLocale(document:PageContent,locale:Locale,value:PageContent):PageContent{
 const base=document.contentLocale??locale;
 const shared={...document,contentLocale:base,showInMenu:value.showInMenu,menuOrder:value.menuOrder};
 return locale===base?{...shared,...pageCopy(value)}:{...shared,translations:{...document.translations,[locale]:pageCopy(value)}};
}
export function allPageCopies(page:PageContent){return [pageCopy(page),...Object.values(page.translations??{})];}

export const visiblePageBlocks=(blocks:PageBlock[])=>blocks.filter(block=>block.hidden!==true);
export function duplicatePageBlock(blocks:PageBlock[],index:number):PageBlock[]{
 if(!Number.isInteger(index)||index<0||index>=blocks.length||blocks.length>=30)return blocks;
 return [...blocks.slice(0,index+1),structuredClone(blocks[index]),...blocks.slice(index+1)];
}

export function pageImageIds(page:PageContent){
 const ids=new Set<string>();
 for(const block of allPageCopies(page).flatMap(copy=>copy.blocks)){
  if(block.type==="cover"&&block.imageId)ids.add(block.imageId);
  if(block.type==="gallery")for(const image of block.images)ids.add(image.imageId);
  if(block.type==="text")for(const match of block.html.matchAll(/src="\/api\/page-cover\/([0-9a-f-]{36})"/g))ids.add(match[1]);
 }
 return [...ids];
}

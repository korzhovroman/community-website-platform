import "server-only";
import {cache} from "react";
import {supabaseRest} from "../supabase-server";
import {defaultTheme,parseTheme} from "../theme/model";
import {configuredInstallation} from "../locale-server";
import {getPublicFooter} from "../public-content-server";
import {homeText} from "../homepage-copy";
import {homePartVisible} from "../homepage-visibility";
import {defaultDesign,parseDesign,type DesignEntry,type SiteDesign} from "./model";
const db=(path:string,init:RequestInit={})=>supabaseRest(path,{...init,signal:AbortSignal.timeout(6000)});
function entry(row:Record<string,unknown>):DesignEntry{if(typeof row.revision!=="number"||!Number.isSafeInteger(row.revision)||row.revision<1||(row.published_at!==null&&typeof row.published_at!=="string"))throw Error("Nieprawidłowa wersja projektu.");return {draft:parseDesign(row.draft),published:row.published===null?null:parseDesign(row.published),revision:row.revision,publishedAt:row.published_at as string|null};}
export async function storedDesign():Promise<DesignEntry|null>{const r=await db('church_site_design?select=draft,published,revision,published_at&id=eq.site&limit=1');if(!r.ok)throw Error("Nie można wczytać projektu.");const rows=await r.json();return rows[0]?entry(rows[0]):null;}
export const getPublishedDesign=cache(async():Promise<SiteDesign|null>=>{try{const r=await db('church_site_design?select=published&id=eq.site&published=not.is.null&limit=1');if(!r.ok)return null;const [row]=await r.json();return row?parseDesign(row.published):null;}catch{return null;}});
export async function getDesignEntry():Promise<DesignEntry>{
 const current=await storedDesign();if(current)return current;
 const [r,footer,settings]=await Promise.all([db('church_site_theme?select=draft&id=eq.site&limit=1'),getPublicFooter(),configuredInstallation()]);if(!r.ok)throw Error("Nie można wczytać poprzedniego wyglądu.");const [old]=await r.json();const draft=defaultDesign();draft.contentLocale=settings.defaultLocale;draft.translations={};draft.theme=old?parseTheme(old.draft):{...defaultTheme};
 if(old){draft.colors={...draft.colors,surface:draft.theme.background,muted:draft.theme.text,headerBackground:draft.theme.background,headerText:draft.theme.text,footerBackground:draft.theme.text,footerText:draft.theme.background};}
 if(!footer)draft.footer.enabled=false;
 else{const text=(key:string,fallback:string)=>homeText(footer,settings.defaultLocale,key)||fallback;draft.footer={...draft.footer,showBrand:homePartVisible(footer,'brand'),showContacts:homePartVisible(footer,'contact'),showVisit:homePartVisible(footer,'visit'),showSocials:homePartVisible(footer,'socials'),tagline:homePartVisible(footer,'tagline')?text('tagline',''):'',visitTitle:text('visitTitle',draft.footer.visitTitle),contactTitle:text('contactTitle',draft.footer.contactTitle),linksTitle:text('informationTitle',draft.footer.linksTitle)};const link=homeText(footer,settings.defaultLocale,'privacyHref');draft.footer.links=homePartVisible(footer,'links')&&link?[{id:'privacy',label:text('privacyLabel',draft.footer.links[0].label),href:link,visible:true,newTab:false}]:[];}
 return {draft:parseDesign(draft),published:null,revision:0,publishedAt:null};
}
export async function saveDesign(design:SiteDesign,revision:number,publish:boolean,actor:string):Promise<DesignEntry|null>{const response=await db('rpc/save_church_site_design',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({p_design:design,p_revision:revision,p_publish:publish,p_actor:actor})});if(!response.ok)throw Error("Nie można potwierdzić zapisu projektu.");const row=await response.json();return row===null?null:entry(row);}

export type DesignVersion={version:number;published_at:string;revision:number|null};
export async function designHistory(before:number|null){
 const r=await db('church_site_design_history?select=version,published_at,revision&order=version.desc&limit=21'+(before?'&version=lt.'+before:''));if(!r.ok)throw Error('Nie można wczytać historii.');const rows=await r.json() as DesignVersion[];return {versions:rows.slice(0,20),nextCursor:rows.length>20?rows[19].version:null};
}
export async function designVersion(version:number){const r=await db('church_site_design_history?select=version,design,published_at,revision&version=eq.'+version+'&limit=1');if(!r.ok)throw Error('Nie można wczytać historii.');const [row]=await r.json();return row?{...row,design:parseDesign(row.design)}:null;}

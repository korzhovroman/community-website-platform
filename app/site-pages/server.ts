import "server-only";
import {configuredInstallation,serverLocale} from "../locale-server";
import type {Locale} from "../news-model";
import sanitizeHtml from "sanitize-html";
import { supabaseRest } from "../supabase-server";
import { sanitizeNewsBody } from "../rich-text";
import { videoEmbed } from "../video";
import { HOME_PAGE_SLUG, isOrdinaryPageSlug, readPageContent, type EditorPage, allPageCopies,resolvePage,type PageContent } from "./model";

export function safePageContent(value:unknown):PageContent|null {
 const page=readPageContent(value);
 if (!page) return null;
 for(const block of allPageCopies(page).flatMap(copy=>copy.blocks)){
  if (block.type==="text") block.html=sanitizeHtml(sanitizeNewsBody(block.html), { allowedTags: ["p","h2","h3","h4","strong","em","ul","ol","li","blockquote","a","br","hr","img"], allowedAttributes: {a:["href","target","rel"],img:["src","alt","title","loading","decoding","width","height"]},
   exclusiveFilter: frame => frame.tag === "img" && !/^\/api\/page-cover\/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(frame.attribs.src ?? "") });
  else if(block.type==="video"&&!videoEmbed(block.url)) return null;
 }
 return page;
}

const db = (resource:string, init:RequestInit={})=> supabaseRest(resource,{...init,signal:AbortSignal.timeout(6000),redirect:"error"});

export async function listPageDrafts(offset:number,locale?:Locale):Promise<Array<{slug:string;title:string}>> {
 const response=await db(`template_pages?select=slug,draft&slug=neq.${HOME_PAGE_SLUG}&order=slug&limit=50&offset=${offset}`);
 if(!response.ok) throw new Error("Nie można odczytać stron.");
 const settings=await configuredInstallation(),selected=locale??settings.defaultLocale;
 return (await response.json() as Array<{slug:string;draft:unknown}>).flatMap(row=>{const page=readPageContent(row.draft);return page&&isOrdinaryPageSlug(row.slug)?[{slug:row.slug,title:resolvePage(page,selected,settings.defaultLocale).page.title}]:[];});
}

export async function getPageDraft(slug:string):Promise<EditorPage|null> {
 const response=await db(`template_pages?select=slug,draft,published,revision&slug=eq.${encodeURIComponent(slug)}&limit=1`);
 if(!response.ok) throw new Error("Nie można odczytać strony.");
 const [page]=await response.json() as EditorPage[];
 if(!page)return null;
 const draft=safePageContent(page.draft);
 const published=page.published?safePageContent(page.published):null;
 if(!draft)throw new Error("Nieprawidłowe dane strony.");
 return {slug:page.slug,draft,published,revision:page.revision};
}

export async function savePage(slug:string,page:PageContent,revision:number,publish:boolean,editorId:string):Promise<EditorPage|null>{
 const response=await db("rpc/save_template_page",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({p_slug:slug,p_page:page,p_revision:revision,p_publish:publish,p_editor:editorId})});
 if(!response.ok)throw new Error("Nie można zapisać strony.");
 const [saved]=await response.json() as EditorPage[];
 return saved??null;
}

const isConfigured = () => Boolean((process.env.SUPABASE_URL||process.env.NEXT_PUBLIC_SUPABASE_URL)&&process.env.SUPABASE_SERVICE_ROLE_KEY);
async function readPublished(slug:string,locale?:Locale):Promise<PageContent|null>{
 if(!isConfigured())return null;
 const response=await db(`template_pages?select=published&slug=eq.${encodeURIComponent(slug)}&published=not.is.null&limit=1`);
 if(!response.ok)throw new Error("Nie można odczytać opublikowanej strony.");
 const [page]=await response.json() as {published:unknown}[];
 if(!page)return null;
 const published=safePageContent(page.published);
 if(!published)throw new Error("Nieprawidłowe dane opublikowanej strony.");
 const settings=await configuredInstallation();const selected=locale??await serverLocale();const resolved=resolvePage(published,selected,settings.defaultLocale);return {...resolved.page,translations:undefined,contentLocale:resolved.locale};
}

export async function getPublishedPage(slug:string,locale?:Locale){
 return isOrdinaryPageSlug(slug)?readPublished(slug,locale):null;
}
export async function getPublishedHomePage(locale?:Locale){
 return readPublished(HOME_PAGE_SLUG,locale);
}

export async function listPublishedMenuPages():Promise<PublishedPageTitle[]>{
 if(!isConfigured())return [];
 const query=new URLSearchParams({select:"slug,published","published->>showInMenu":"eq.true",slug:`neq.${HOME_PAGE_SLUG}`,order:"published->menuOrder.asc,slug.asc",limit:"100"});
 try{
  const response=await db(`template_pages?${query}`);
  if(!response.ok)return [];
  return publishedTitles(await response.json());
 }catch{return [];}
}

export async function listPublishedPages():Promise<PublishedPageTitle[]> {
 const result: PublishedPageTitle[]=[];
 for(let offset=0;offset<10000;offset+=500){
  const response=await db(`template_pages?select=slug,published&published=not.is.null&slug=neq.${HOME_PAGE_SLUG}&order=slug&limit=500&offset=${offset}`);
  if(!response.ok)throw Error("Nie można odczytać stron.");
  const rows=await response.json();
  result.push(...publishedTitles(rows));
  if(rows.length<500)break;
 }
 return result;
}

export type PublishedPageTitle={slug:string;title:string;contentLocale?:Locale;titles?:Partial<Record<Locale,string>>};
function publishedTitles(rows:Array<{slug:string;published:unknown}>):PublishedPageTitle[]{return rows.flatMap(row=>{const page=readPageContent(row.published);return page&&isOrdinaryPageSlug(row.slug)?[{slug:row.slug,title:page.title,contentLocale:page.contentLocale,titles:Object.fromEntries(Object.entries(page.translations??{}).map(([locale,copy])=>[locale,copy.title]))}]:[];});}

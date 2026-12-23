import {validateBlockStyle} from "../../site-pages/block-style";
import {isInstallationLocale} from "../../installation-model";
import {configuredInstallation} from "../../locale-server";
import { HomepageSizeError, homepageReadBody } from "../../homepage-server";
import { sameOriginPrayerRequest } from "../../prayer-request";
import { verifyAdministrator } from "../../supabase-server";
import { pageImageIds, allPageCopies, HOME_PAGE_SLUG, isPageSlug, isPageWriteTarget } from "../../site-pages/model";
import { getPageDraft, listPageDrafts, safePageContent, savePage } from "../../site-pages/server";

import {pageCoverExists} from "../../page-cover/server";
const reply=(body:unknown,status=200)=>Response.json(body,{status,headers:{"cache-control":"private, no-store","x-robots-tag":"noindex"}});
export async function GET(request:Request){
 try{
  if(!await verifyAdministrator(request))return reply({error:"Brak uprawnień."},403);
  const params=new URL(request.url).searchParams;
  const slug=params.get("slug");
  if(slug!==null){
   if(!isPageSlug(slug))return reply({error:"Nieprawidłowy adres."},400);
   const page=await getPageDraft(slug);
   return page?reply({page}):reply({error:"Strona nie istnieje."},404);
  }
  const offset=Number(params.get("offset")??0);
  if(!Number.isInteger(offset)||offset<0||offset>1000000)return reply({error:"Nieprawidłowa strona listy."},400);
  const selected=params.get("lang");if(selected!==null&&!isInstallationLocale(selected))return reply({error:"Nieprawidłowy język treści."},400);const pages=await listPageDrafts(offset,selected??undefined);
  return reply({pages,hasMore:pages.length===50});
 }catch{return reply({error:"Nie można odczytać danych. Sprawdź konfigurację bazy."},503);}
}

export async function PUT(request:Request){
 if(!sameOriginPrayerRequest(request))return reply({error:"Niedozwolone źródło formularza."},403);
 if(request.headers.get("content-type")?.split(";")[0].trim().toLowerCase()!=="application/json")return reply({error:"Wymagany JSON."},415);
 try{
  const editor=await verifyAdministrator(request);
  if(!editor)return reply({error:"Brak uprawnień."},403);
  let input;
  try{input=JSON.parse(new TextDecoder().decode(await homepageReadBody(request,640*1024)));}
  catch(err){return err instanceof HomepageSizeError?reply({error:"Treść strony jest za duża."},413):reply({error:"Nieprawidłowy JSON."},400);}
  if(!input||!isPageWriteTarget(input.slug,input.target)||!Number.isInteger(input.revision)||input.revision<0||input.revision>=2147483647||!["draft","publish"].includes(input.action))return reply({error:"Nieprawidłowe dane strony."},400);
  const page=safePageContent(input.page);
  if(!page)return reply({error:"Sprawdź tytuł, treść, kolejność i adresy YouTube / Vimeo."},400);
  const previous=await getPageDraft(input.slug);
  if(previous?.draft.contentLocale&&page.contentLocale&&previous.draft.contentLocale!==page.contentLocale)return reply({error:'Nie można zmienić języka źródłowego dokumentu.'},400);
  if(Object.keys(previous?.draft.translations??{}).length&&page.translations===undefined)return reply({error:'Wczytaj dokument wraz z tłumaczeniami.'},409);
  if(!page.contentLocale)page.contentLocale=previous?.draft.contentLocale??(await configuredInstallation()).defaultLocale;
  for(const block of allPageCopies(page).flatMap(copy=>copy.blocks)){
   if(input.action==='publish'&&!block.hidden){
    if(block.style)try{validateBlockStyle(block.style);}catch(error){return reply({error:error instanceof Error?error.message:'Sprawdź style bloku.'},400);}
    if(block.type==='cover'&&!block.imageId)return reply({error:'Dodaj zdjęcie okładki przed publikacją.'},400);
    if(block.type==='gallery'&&(!block.images.length||block.images.some(image=>!image.alt.trim())))return reply({error:'Dodaj zdjęcia i opisy alt przed publikacją galerii.'},400);
   }
  }
  const imageIds=pageImageIds(page);
  if(imageIds.length>120)return reply({error:'Dokument może zawierać do 120 różnych zdjęć.'},400);
  for(let offset=0;offset<imageIds.length;offset+=4){
   const exists=await Promise.all(imageIds.slice(offset,offset+4).map(pageCoverExists));
   if(exists.some(value=>!value))return reply({error:'Nie znaleziono zdjęcia w tej witrynie.'},400);
  }
  if(input.slug===HOME_PAGE_SLUG){page.showInMenu=false;page.menuOrder=100;}
  const saved=await savePage(input.slug,page,input.revision,input.action==="publish",editor.id);
  if(!saved)return reply({error:"Strona została zmieniona lub adres jest już zajęty. Wczytaj aktualną wersję; kopia robocza pozostaje w formularzu."},409);
  return reply({page:saved});
 }catch{return reply({error:"Nie można potwierdzić zapisu. Sprawdź dane przed ponowieniem."},503);}
}

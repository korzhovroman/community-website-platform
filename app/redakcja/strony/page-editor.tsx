"use client";
import {BlockStyleFields} from "../../site-pages/style-fields";
import {useBuilderText} from "../../builder-ui-text";
import {useEffect,useRef,useState,type FormEvent} from "react";
import Link from "next/link";
import {RichTextEditor} from "../../rich-text-editor";
import {emptyHomePage,emptyPage,HOME_PAGE_SLUG,isPageWriteTarget,type EditorPage,type PageBlock,type PageContent,emptyMapBlock,emptyGalleryBlock,emptyFeedBlock,defaultContactsBlock,contactVisibilityKeys,duplicatePageBlock,resolvePage,hasPageTranslation,writePageLocale} from "../../site-pages/model";

import {ContentLanguage} from "../../builder-languages";
import {useInstallation} from "../../locale-provider";
import type {InstallationLocale as Locale} from "../../installation-model";
import type {SetStateAction} from "react";
import {ContactsBlockView} from "../../site-pages/contacts";
import {useCommunityProfile} from "../../profile/context";
import {GalleryFields} from "./gallery-fields";
import {PagePresetPicker} from "./preset-picker";
import {createPresetPage,presetSlugs,type PagePresetId} from "../../site-pages/presets";
import {CoverFields} from "./cover-fields";
type ListEntry={slug:string;title:string};
const blockNames={map:"Mapa wspólnoty",groups:"Grupy",upcoming:"Najbliższe wydarzenia",news:"Aktualności",sermons:"Kazania",gallery:"Obraz / galeria",cover:"Okładka",text:"Tekst",video:"Wideo",gathering:"Spotkanie",button:"Przycisk",contacts:"Kontakty wspólnoty"};
function newBlock(type:PageBlock["type"]):PageBlock{
 switch(type){
  case "map":return emptyMapBlock();
  case "groups":case "upcoming":case "news":case "sermons":return emptyFeedBlock(type);
  case "gallery":return emptyGalleryBlock();
  case "contacts":return defaultContactsBlock();
  case "cover":return {type,title:"",description:"",imageId:null,imageAlt:"",buttonLabel:"",buttonHref:"",layout:"split",imagePosition:"center"};
  case "text":return{type,html:""};
  case "video":return{type,url:""};
  case "gathering":return{type,title:"",time:"",location:""};
  case "button":return{type,label:"",href:""};
 }
}
export function PageEditor({home=false,initial=null,token,onDirtyChange,onBusyChange}:{home?:boolean;initial?:EditorPage|null;token:string;onDirtyChange:(v:boolean)=>void;onBusyChange:(v:boolean)=>void}){
 const t=useBuilderText();
 const profile=useCommunityProfile();
 const {defaultLocale}=useInstallation();
 const [editLocale,setEditLocale]=useState<Locale>(defaultLocale);
 const [slug,setSlug]=useState(home?HOME_PAGE_SLUG:"");
 const [document,setDocument]=useState<PageContent>(()=>({...initial?.draft??(home?emptyHomePage():emptyPage()),contentLocale:initial?.draft.contentLocale??defaultLocale}));
 const resolved=resolvePage(document,editLocale,defaultLocale),page=resolved.page;
 const hasTranslation=hasPageTranslation(document,editLocale,defaultLocale);
 function setPage(value:SetStateAction<PageContent>){setDocument(old=>writePageLocale(old,editLocale,typeof value==='function'?value(resolvePage(old,editLocale,defaultLocale).page):value));}
 function selectLanguage(locale:Locale){if(revision===0&&!document.title.trim()&&!Object.keys(document.translations??{}).length)setDocument(old=>({...old,contentLocale:locale}));setEditLocale(locale);setEditorKeys(resolvePage(document,locale,defaultLocale).page.blocks.map(()=>crypto.randomUUID()));}

 const [entries,setEntries]=useState<ListEntry[]>([]);
 const [listOffset,setListOffset]=useState(0);
 const [more,setMore]=useState(false);
 const [revision,setRevision]=useState(initial?.revision??0);
 const [published,setPublished]=useState(Boolean(initial?.published));
 const [dirty,setDirty]=useState(false);
 const [status,setStatus]=useState("");
 const [busy,setBusy]=useState(false);
 const lock=useRef(false);
 useEffect(()=>{onDirtyChange(dirty);return()=>onDirtyChange(false);},[dirty,onDirtyChange]);
 useEffect(()=>{onBusyChange(busy);return()=>onBusyChange(false);},[busy,onBusyChange]);
 const auth={authorization:`Bearer ${token}`};
 async function uploadImage(file:File){
  if(!window.confirm(t("Potwierdzasz prawo do użycia zdjęcia?")))throw Error("Przesyłanie anulowane.");
  setBusy(true);
  try{const form=new FormData();form.set("file",file);form.set("rightsConfirmed","true");
   const response=await fetch("/api/page-cover",{method:"POST",headers:auth,body:form});const value=await response.json();
   if(!response.ok)throw Error(value.error);return value.url as string;
  }finally{lock.current=false;setBusy(false);}
 }
 const [action,setAction]=useState<"draft"|"publish">("draft");
 const [editorKeys,setEditorKeys]=useState<string[]>(()=>page.blocks.map((_,i)=>`initial-${i}`));
 const replacePage=(value:EditorPage)=>{
  setEditorKeys(resolvePage(value.draft,editLocale,defaultLocale).page.blocks.map(()=>crypto.randomUUID()));
  setSlug(value.slug); setDocument({...value.draft,contentLocale:value.draft.contentLocale??defaultLocale});setRevision(value.revision);setPublished(Boolean(value.published));setDirty(false);
 };
 const clear=()=>{
  if(dirty&&!window.confirm(t("Porzucić niezapisane zmiany?")))return;
  setEditorKeys([crypto.randomUUID()]);setSlug("");setRevision(0);setPublished(false);setDocument({...emptyPage(),contentLocale:defaultLocale,translations:{}});setEditLocale(defaultLocale);setDirty(false);setStatus("");
 };
 const choosePreset=(id:PagePresetId)=>{
  if(home||revision!==0||busy)return;
  if(dirty&&!window.confirm(t("Zastąpić niezapisane treści nowej strony we wszystkich językach?")))return;
  const next=createPresetPage(id,document.contentLocale??defaultLocale);
  setDocument(next);setSlug(presetSlugs[id]);setEditorKeys(resolvePage(next,editLocale,defaultLocale).page.blocks.map(()=>crypto.randomUUID()));
  setAction("draft");setDirty(true);setStatus("Układ jest gotowy do edycji. Zapisz szkic, aby otworzyć podgląd.");
 };
 const list=async(offset=0)=>{
  setBusy(true);setStatus("");
  try{
   const res=await fetch(`/api/site-pages?offset=${offset}&lang=${editLocale}`,{cache:"no-store",headers:auth});
   const data=await res.json();
   if(!res.ok)throw new Error(data.error);
   setEntries(data.pages);setMore(data.hasMore);setListOffset(offset);
   if(!data.pages.length)setStatus("Brak stron w tej części listy.");
  }catch(err){setStatus(err instanceof Error?err.message:"Nie można wczytać listy.");}
  finally{lock.current=false;setBusy(false);}
 };
 const open=async(target:string)=>{
  if(dirty&&!window.confirm(t("Porzucić niezapisane zmiany?")))return;
  setBusy(true);setStatus("");
  try{
   const res=await fetch(`/api/site-pages?slug=${encodeURIComponent(target)}`,{cache:"no-store",headers:auth});
   const data=await res.json();
   if(!res.ok)throw new Error(data.error);
   replacePage(data.page);
  }catch(err){setStatus(err instanceof Error?err.message:"Nie można otworzyć strony.");}
  finally{lock.current=false;setBusy(false);}
 };
 const change=<K extends keyof EditorPage["draft"]>(key:K,value:EditorPage["draft"][K])=>{setPage(old=>({...old,[key]:value}));setDirty(true);};
 const editBlock=(i:number,block:PageBlock)=>{setPage(old=>({...old,blocks:old.blocks.map((b,j)=>j===i?{...b,...block}:b)}));setDirty(true);};
 const addBlock=(type:PageBlock["type"])=>{
  if(page.blocks.length>=30)return;
  setEditorKeys(keys=>[...keys,crypto.randomUUID()]);
  change("blocks",[...page.blocks,newBlock(type)]);
 };
 const duplicate=(i:number)=>{
  if(page.blocks.length>=30)return;
  setEditorKeys(keys=>[...keys.slice(0,i+1),crypto.randomUUID(),...keys.slice(i+1)]);
  change("blocks",duplicatePageBlock(page.blocks,i));
 };
 const dropBlock=(i:number)=>{
  setEditorKeys(keys=>keys.filter((_,idx)=>idx!==i));
  change("blocks",page.blocks.filter((_,idx)=>idx!==i));
 };
 const move=(i:number,step:number)=>{
  const j=i+step;
  if(j<0||j>=page.blocks.length)return;
  const blocks=[...page.blocks];const keys=[...editorKeys];
  [blocks[i],blocks[j]]=[blocks[j],blocks[i]];[keys[i],keys[j]]=[keys[j],keys[i]];
  setEditorKeys(keys);
  change("blocks",blocks);
 };
 const submit=async(e:FormEvent<HTMLFormElement>)=>{
  e.preventDefault();
  if(lock.current)return;
  if(!isPageWriteTarget(slug,home?"home":undefined)){setStatus("Użyj małych liter a–z, cyfr i myślników. Adres strony głównej jest zarezerwowany.");return;}
  if(action==="publish"&&!window.confirm(t("Opublikować tę wersję strony i zmiany w menu?")))return;
  lock.current=true;setBusy(true);setStatus("");
  try{
   const res=await fetch("/api/site-pages",{method:"PUT",headers:{"content-type":"application/json",...auth},body:JSON.stringify({slug,page:document,revision,action,...(home?{target:"home"}:{})})});
   const data=await res.json();
   if(!res.ok)throw new Error(data.error);
   replacePage(data.page);setStatus(action==="publish"?"Opublikowano stronę.":"Zapisano szkic.");
  }catch(err){setStatus(err instanceof Error?err.message:"Nie można potwierdzić zapisu.");}
  finally{lock.current=false;setBusy(false);}
 };
 return <>
  {!home&&<section><h2>{t("Moje strony")}</h2><button type="button" disabled={busy} onClick={()=>void list()}>{t("Wczytaj listę stron")}</button>{" "}<button type="button" disabled={busy} onClick={clear}>{t("Nowa strona")}</button>
  {entries.length>0&&<ul>{entries.map(p=><li key={p.slug}><button type="button" disabled={busy} onClick={()=>void open(p.slug)}>{p.title} · /{p.slug}</button></li>)}</ul>}
  {listOffset>0&&<button type="button" disabled={busy} onClick={()=>void list(listOffset-50)}>{t("Poprzednie")}</button>}{" "}
  {more&&<button type="button" disabled={busy} onClick={()=>void list(listOffset+50)}>{t("Następne")}</button>}</section>}
  {!home&&revision===0&&<PagePresetPicker disabled={busy} onChoose={choosePreset}/>}
  <ContentLanguage value={editLocale} source={document.contentLocale??defaultLocale} fallback={resolved.locale} onChange={selectLanguage} disabled={busy} onCreate={!hasTranslation?()=>{setDocument(old=>writePageLocale(old,editLocale,structuredClone(page)));setDirty(true);}:undefined} onRemove={editLocale!==(document.contentLocale??defaultLocale)&&hasTranslation?()=>{setDocument(old=>{const translations={...old.translations};delete translations[editLocale];return {...old,translations};});setEditLocale(document.contentLocale??defaultLocale);setEditorKeys(document.blocks.map(()=>crypto.randomUUID()));setDirty(true);}:undefined}/>
  <form onSubmit={submit}><fieldset disabled={busy||!hasTranslation}><legend>{home?t("Układ strony głównej"):revision?t("Edycja strony"):t("Nowa strona")}</legend>
   {!home&&<div><label>{t("Adres strony")}<input required disabled={revision>0} value={slug} onChange={e=>{setSlug(e.target.value.toLowerCase());setDirty(true);}} maxLength={72} placeholder={t("np. dla-dzieci")}/></label>{revision>0&&<p>{t("Adres istniejącej strony jest stały: /strona/")}{slug}</p>}</div>}
   <div><label>{t("Tytuł")}<input required maxLength={140} value={page.title} onChange={e=>change("title",e.target.value)}/></label></div>
   <div><label>{t("Krótki opis")}<textarea maxLength={280} value={page.description} onChange={e=>change("description",e.target.value)}/></label></div>
   {!home&&<div><label><input type="checkbox" checked={page.showInMenu} onChange={e=>change("showInMenu",e.target.checked)}/> {t("Pokaż w menu")}</label>{" "}
   {page.showInMenu&&<label>{t("Kolejność menu")}<input type="number" min="0" max="9999" step="1" value={page.menuOrder} onChange={e=>change("menuOrder",Number(e.target.value))}/></label>}</div>}
   {page.blocks.map((b,i)=><fieldset key={editorKeys[i]} data-block-hidden={b.hidden===true}><legend>{i+1}. {t(blockNames[b.type])}{b.hidden&&` · ${t("Ukryty blok")}`}</legend><BlockStyleFields value={b.style} onChange={style=>editBlock(i,{...b,style})}/>{b.hidden&&<p className="builder-block-state" role="status">{t("Blok jest ukryty w podglądzie i po publikacji. Jego treść pozostaje w edytorze.")}</p>}
    {b.type==="groups"||b.type==="upcoming"||b.type==="news"||b.type==="sermons"?<>
     <label>{t("Nagłówek bloku (opcjonalny)")}<input maxLength={140} value={b.title} onChange={e=>editBlock(i,{...b,title:e.target.value})}/></label>
     <label>{t("Liczba pozycji")}<input type="number" min={1} max={12} required value={b.limit} onChange={e=>editBlock(i,{...b,limit:Number(e.target.value)})}/></label>
     <label>{t("Układ bloku")}<select value={b.layout} onChange={e=>editBlock(i,{...b,layout:e.target.value as "cards"|"list"})}><option value="cards">{t("Karty")}</option><option value="list">{t("Lista")}</option></select></label>
     <p>{t("Treść aktualizuje się automatycznie. Podgląd pokazuje wyłącznie opublikowane materiały tej witryny.")}</p>
    {b.type==="groups"&&<p>{t("Grupy pochodzą z opublikowanych, widocznych wpisów w sekcji Poznajmy się.")}</p>}</>:b.type==="map"?<><label>{t("Nagłówek bloku (opcjonalny)")}<input maxLength={140} value={b.title} onChange={event=>editBlock(i,{...b,title:event.target.value})}/></label><label>{t("Powiększenie mapy")}<input type="number" min="3" max="18" required value={b.zoom} onChange={event=>editBlock(i,{...b,zoom:Number(event.target.value)})}/></label><p>{t("Adres i punkt mapy pochodzą z opublikowanego profilu. Ustaw współrzędne w profilu wspólnoty.")}</p></>:b.type==="gallery"?<GalleryFields token={token} block={b} onChange={block=>editBlock(i,block)} onBusyChange={setBusy}/>:b.type==="cover"?<CoverFields token={token} block={b} onChange={block=>editBlock(i,block)} onBusyChange={setBusy}/>:b.type==="text"?<RichTextEditor onUploadImage={uploadImage} label={`${t("Tekst")} ${i+1}`} value={b.html} translate={t} disabled={busy||!hasTranslation} onChange={html=>editBlock(i,{type:"text",html})}/>
    :b.type==="video"?<label>{t("Link YouTube lub Vimeo")}<input type="url" required maxLength={1000} value={b.url} onChange={e=>editBlock(i,{type:"video",url:e.target.value})}/></label>
    :b.type==="gathering"?<>
     <label>{t("Nazwa spotkania")}<input required maxLength={140} value={b.title} onChange={e=>editBlock(i,{...b,title:e.target.value})}/></label>{" "}
     <label>{t("Termin")}<input required maxLength={140} value={b.time} onChange={e=>editBlock(i,{...b,time:e.target.value})}/></label>{" "}
     <label>{t("Miejsce")}<input required maxLength={200} value={b.location} onChange={e=>editBlock(i,{...b,location:e.target.value})}/></label>
    </>:b.type==="contacts"?<>
     <p>{t("Dane pochodzą wyłącznie z opublikowanego profilu wspólnoty. Publikacja zmian profilu aktualizuje ten blok automatycznie.")}</p>
     <label>{t("Nagłówek kontaktów (opcjonalny)")}<input maxLength={140} value={b.title} onChange={event=>editBlock(i,{...b,title:event.target.value})}/></label>
     {contactVisibilityKeys.map(key=><label key={key}><input type="checkbox" checked={b[key]} onChange={event=>editBlock(i,{...b,[key]:event.target.checked})}/>{t(({showName:"Nazwa wspólnoty",showEmail:"Pokaż e-mail",showPhone:"Pokaż telefon",showAddress:"Pokaż adres",showWorshipTimes:"Pokaż czas nabożeństw",showSocialLinks:"Pokaż media społecznościowe"})[key])}</label>)}
     {profile?<ContactsBlockView block={b} locale={resolved.locale}/>:<p role="status">{t("Najpierw opublikuj profil wspólnoty. Do tego czasu blok nie pojawi się na stronie.")}</p>}
    </>:<>
     <label>{t("Etykieta przycisku")}<input required maxLength={80} value={b.label} onChange={e=>editBlock(i,{...b,label:e.target.value})}/></label>{" "}
     <label>{t("Adres przycisku")}<input required maxLength={1000} value={b.href} placeholder={t("/wydarzenia lub https://…")} onChange={e=>editBlock(i,{...b,href:e.target.value})}/></label>
    </>}
    <div className="builder-block-actions"><button type="button" disabled={page.blocks.length>=30} onClick={()=>duplicate(i)}>{t("Duplikuj blok")}</button><button type="button" onClick={()=>editBlock(i,{...b,hidden:!b.hidden})}>{b.hidden?t("Pokaż blok"):t("Ukryj blok")}</button><button type="button" disabled={i===0} onClick={()=>move(i,-1)}>{t("Wyżej")}</button>{" "}<button type="button" disabled={i===page.blocks.length-1} onClick={()=>move(i,1)}>{t("Niżej")}</button>{" "}<button type="button" onClick={()=>dropBlock(i)}>{t("Usuń blok")}</button></div>
   </fieldset>)}
   <div>{(["upcoming","news","sermons","groups"] as const).map(type=><button type="button" key={type} disabled={page.blocks.length>=30} onClick={()=>addBlock(type)}>{t("Dodaj: "+blockNames[type])}</button>)}<button type="button" disabled={page.blocks.length>=30} onClick={()=>addBlock("gallery")}>{t("Dodaj obraz / galerię")}</button><button type="button" disabled={page.blocks.length>=30} onClick={()=>addBlock("map")}>{t("Dodaj mapę")}</button>{" "}<button type="button" disabled={page.blocks.length>=30} onClick={()=>addBlock("contacts")}>{t("Dodaj kontakty wspólnoty")}</button>{" "}<button type="button" disabled={page.blocks.length>=30} onClick={()=>addBlock("cover")}>{t("Dodaj okładkę")}</button>{" "}<button type="button" disabled={page.blocks.length>=30} onClick={()=>addBlock("text")}>{t("Dodaj tekst")}</button>{" "}<button type="button" disabled={page.blocks.length>=30} onClick={()=>addBlock("video")}>{t("Dodaj wideo")}</button>{" "}<button type="button" disabled={page.blocks.length>=30} onClick={()=>addBlock("gathering")}>{t("Dodaj spotkanie")}</button>{" "}<button type="button" disabled={page.blocks.length>=30} onClick={()=>addBlock("button")}>{t("Dodaj przycisk")}</button></div>
   <div><label>{t("Co zrobić?")}<select value={action} onChange={e=>setAction(e.target.value==="publish"?"publish":"draft")}><option value="draft">{t("Zapisz szkic")}</option><option value="publish">{t("Opublikuj stronę")}</option></select></label>{" "}<button type="submit">{busy?t("Pracuję…"):t("Wykonaj")}</button></div>
   </fieldset></form>
  <p role="status" aria-live="polite">{t(status)}</p>
  {revision>0&&<p><Link target="_blank" rel="noopener noreferrer" href={`/redakcja/strony/podglad/${slug}?lang=${editLocale}`}>{t("Podgląd zapisanego szkicu")}</Link>{published&&<> · <Link target="_blank" rel="noopener noreferrer" href={home?"/":`/strona/${slug}`}>{t("Otwórz publiczną stronę")}</Link></>}</p>}
 </>;
}

"use client";
import {useBuilderText} from "../../builder-ui-text";
import {useRef,useState} from "react";
import type {CoverBlock} from "../../site-pages/model";
import {PageCover} from "../../site-pages/page-cover";
export function CoverFields({block,onChange,onBusyChange,token}:{token:string;block:CoverBlock;onChange:(b:CoverBlock)=>void;onBusyChange:(v:boolean)=>void}){
 const t=useBuilderText();
 const file=useRef<HTMLInputElement>(null),[rights,setRights]=useState(false),[message,setMessage]=useState(''),[narrow,setNarrow]=useState(false);
 const set=<K extends keyof CoverBlock>(k:K,v:CoverBlock[K])=>onChange({...block,[k]:v});
 async function upload(){
 const selected=file.current?.files?.[0];if(!selected||!rights){setMessage('Wybierz zdjęcie i potwierdź prawo do użycia.');return;}
 onBusyChange(true);setMessage('');
 try{const data=new FormData();data.set('file',selected);data.set('rightsConfirmed','true');const r=await fetch('/api/page-cover',{method:'POST',headers:{authorization:`Bearer ${token}`},body:data});const x=await r.json();if(!r.ok)throw Error(x.error);onChange({...block,imageId:x.imageId});if(file.current)file.current.value='';setMessage('Zdjęcie przesłane. Zapisz szkic lub opublikuj stronę.');}
 catch(e){setMessage(e instanceof Error?e.message:'Nie udało się przesłać zdjęcia.');}finally{onBusyChange(false);}
 }
 return <div className="cover-editor"><label>{t("Nagłówek okładki")}<input required maxLength={140} value={block.title} onChange={e=>set('title',e.target.value)}/></label><label>{t("Opis okładki")}<textarea rows={3} maxLength={1000} value={block.description} onChange={e=>set('description',e.target.value)}/></label>
 <label>{t("Zdjęcie okładki")}<input type="file" ref={file} accept="image/jpeg,image/png,image/webp,image/avif"/></label><p>{t("JPG, PNG, WebP lub AVIF, do 8 MiB. Plik szkicu jest prywatny.")}</p><label><input type="checkbox" checked={rights} onChange={e=>setRights(e.target.checked)}/> {t("Mam prawo do użycia zdjęcia")}</label><button type="button" onClick={()=>void upload()}>{t("Prześlij zdjęcie okładki")}</button>{block.imageId&&<button type="button" onClick={()=>set('imageId',null)}>{t("Usuń zdjęcie z okładki")}</button>}
 <label>{t("Opis zdjęcia dla czytnika ekranu")}<input required={!!block.imageId} maxLength={280} value={block.imageAlt} onChange={e=>set('imageAlt',e.target.value)}/></label><label>{t("Tekst przycisku okładki")}<input maxLength={80} value={block.buttonLabel} onChange={e=>set('buttonLabel',e.target.value)}/></label><label>{t("Adres przycisku okładki")}<input maxLength={1000} required={!!block.buttonLabel.trim()} value={block.buttonHref} onChange={e=>set('buttonHref',e.target.value)} placeholder={t("/wydarzenia lub https://…")}/></label>
 <label>{t("Układ okładki")}<select value={block.layout} onChange={e=>set('layout',e.target.value as CoverBlock['layout'])}><option value="split">{t("Tekst obok zdjęcia")}</option><option value="stacked">{t("Zdjęcie nad tekstem")}</option></select></label><label>{t("Kadrowanie zdjęcia")}<select value={block.imagePosition} onChange={e=>set('imagePosition',e.target.value as CoverBlock['imagePosition'])}><option value="center">{t("Środek")}</option><option value="top">{t("Góra")}</option><option value="bottom">{t("Dół")}</option></select></label>
 <p role="status">{t(message)}</p><button type="button" aria-pressed={narrow} onClick={()=>setNarrow(!narrow)}>{narrow?t("Szeroki podgląd okładki"):t("Mobilny podgląd okładki")}</button><div className="cover-preview" style={{maxWidth:narrow?390:'100%'}}><PageCover block={block}/></div></div>;
}

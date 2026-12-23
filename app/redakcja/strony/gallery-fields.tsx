"use client";
import {useRef,useState} from "react";
import Image from "next/image";
import {useBuilderText} from "../../builder-ui-text";
import {isPageCoverId,pageCoverUrl} from "../../page-cover/model";
import type {GalleryBlock,GalleryImage} from "../../site-pages/model";
import "../../site-pages/gallery.css";
export function GalleryFields({block,onChange,onBusyChange,token}:{block:GalleryBlock;onChange:(block:GalleryBlock)=>void;onBusyChange:(value:boolean)=>void;token:string}){
 const t=useBuilderText(),file=useRef<HTMLInputElement>(null),[rights,setRights]=useState(false),[message,setMessage]=useState(''),[busy,setBusy]=useState(false),lock=useRef(false);
 function edit(id:string,patch:Partial<GalleryImage>){onChange({...block,images:block.images.map(image=>image.id===id?{...image,...patch}:image)});}
 function move(index:number,step:number){const images=[...block.images],target=index+step;if(target<0||target>=images.length)return;[images[index],images[target]]=[images[target],images[index]];onChange({...block,images});}
 async function upload(){
  if(lock.current)return;
  const selected=Array.from(file.current?.files??[]);
  if(!selected.length||!rights){setMessage('Wybierz zdjęcia i potwierdź prawo do użycia.');return;}
  if(selected.length+block.images.length>12){setMessage('Galeria może zawierać do 12 zdjęć.');return;}
  lock.current=true;setBusy(true);onBusyChange(true);setMessage('');const images=[...block.images];
  try{
   for(const selectedFile of selected){
    const form=new FormData();form.set('file',selectedFile);form.set('rightsConfirmed','true');
    const response=await fetch('/api/page-cover',{method:'POST',headers:{authorization:`Bearer ${token}`},body:form,signal:AbortSignal.timeout(60000)});const result=await response.json();
    if(!response.ok||!isPageCoverId(result.imageId))throw Error(result.error||'Nie udało się przesłać zdjęcia.');
    images.push({id:crypto.randomUUID(),imageId:result.imageId,alt:'',caption:''});
   }
   setMessage('Zdjęcia przesłane. Uzupełnij opisy alt i zapisz szkic.');
  }catch{setMessage('Przesyłanie przerwane. Dodane zdjęcia zachowano; sprawdź pliki i spróbuj ponownie.');}
  finally{onChange({...block,images});if(file.current)file.current.value='';setRights(false);lock.current=false;setBusy(false);onBusyChange(false);}
 }
 return <div className="builder-gallery-editor"><label>{t('Nagłówek galerii (opcjonalny)')}<input maxLength={140} value={block.title} onChange={event=>onChange({...block,title:event.target.value})}/></label><label>{t('Kolumny na dużym ekranie')}<select value={block.columns} onChange={event=>onChange({...block,columns:Number(event.target.value) as GalleryBlock['columns']})}>{[1,2,3].map(value=><option key={value} value={value}>{value}</option>)}</select></label><p>{t('Na telefonie zdjęcia układają się w jedną kolumnę. Podpisy i opisy alt edytujesz dla wybranego języka.')}</p>
 <ol>{block.images.map((image,index)=><li key={image.id}><Image src={pageCoverUrl(image.imageId)!} width={480} height={320} alt={image.alt} unoptimized/><label>{t('Opis zdjęcia dla czytnika ekranu')} ({index+1})<input maxLength={280} value={image.alt} onChange={event=>edit(image.id,{alt:event.target.value})}/></label><label>{t('Podpis zdjęcia')} ({index+1})<textarea rows={2} maxLength={400} value={image.caption} onChange={event=>edit(image.id,{caption:event.target.value})}/></label><div className="builder-gallery-photo-actions"><button type="button" disabled={busy||index===0} onClick={()=>move(index,-1)}>{t('Wyżej')}</button><button type="button" disabled={busy||index===block.images.length-1} onClick={()=>move(index,1)}>{t('Niżej')}</button><button type="button" disabled={busy} onClick={()=>onChange({...block,images:block.images.filter(item=>item.id!==image.id)})}>{t('Usuń zdjęcie')}</button></div></li>)}</ol>
 <div className="builder-gallery-upload"><label>{t('Wybierz zdjęcia')}<input ref={file} type="file" multiple accept="image/jpeg,image/png,image/webp,image/avif" disabled={busy||block.images.length>=12}/></label><p>{t('Do 12 zdjęć w galerii. JPG, PNG, WebP lub AVIF, do 8 MiB każde. Pliki szkicu są prywatne.')}</p><label><input type="checkbox" checked={rights} disabled={busy} onChange={event=>setRights(event.target.checked)}/>{t('Mam prawo do użycia zdjęć')}</label><button type="button" disabled={busy||block.images.length>=12} onClick={()=>void upload()}>{t(busy?'Przesyłanie zdjęć…':'Prześlij zdjęcia')}</button><p role="status">{t(message)}</p></div></div>;
}

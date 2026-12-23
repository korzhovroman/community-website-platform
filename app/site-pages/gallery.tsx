"use client";
import {useEffect,useId,useRef,useState,type PointerEvent} from "react";
import Image from "next/image";
import {pageCoverUrl} from "../page-cover/model";
import {useBuilderText} from "../builder-ui-text";
import {useLocale} from "../locale-provider";
import {localeTag} from "../i18n";
import type {GalleryBlock} from "./model";
import "./gallery.css";
export function PageGallery({block}:{block:GalleryBlock}){
 const t=useBuilderText(),{locale}=useLocale(),label=useId(),dialog=useRef<HTMLDialogElement>(null);
 const [index,setIndex]=useState<number|null>(null),pointer=useRef<{x:number;y:number}|null>(null);
 const opened=index!==null&&index<block.images.length,item=opened?block.images[index!]:null;
 const step=(direction:number)=>setIndex(value=>value===null?null:(value+direction+block.images.length)%block.images.length);
 useEffect(()=>{
  const node=dialog.current;if(!node)return;
  if(!opened){if(node.open)node.close();return;}
  if(!node.open)node.showModal();
  const previous=document.body.style.overflow;document.body.style.overflow='hidden';
  return()=>{document.body.style.overflow=previous;};
 },[opened]);
 function swipe(event:PointerEvent){
  const start=pointer.current;pointer.current=null;
  if(!start||block.images.length<2)return;
  const x=event.clientX-start.x,y=event.clientY-start.y;
  if(Math.abs(x)>50&&Math.abs(x)>Math.abs(y)*1.5)step(x<0?1:-1);
 }
 if(!block.images.length)return null;
 return <div className="builder-gallery">
  {block.title&&<h2>{block.title}</h2>}
  <div className={`builder-gallery-grid builder-gallery-columns-${Math.min(block.columns,block.images.length)}`}>{block.images.map((image,i)=><figure key={image.id}>
   <button type="button" className="builder-gallery-open" onClick={()=>setIndex(i)} aria-label={`${t('Powiększ zdjęcie')}: ${image.alt||t('Zdjęcie')} (${i+1}/${block.images.length})`}><Image src={pageCoverUrl(image.imageId)!} alt={image.alt} width={1200} height={900} unoptimized loading="lazy"/></button>
   {image.caption&&<figcaption>{image.caption}</figcaption>}
  </figure>)}</div>
  <dialog ref={dialog} className="builder-gallery-dialog" aria-labelledby={label+'-title'} aria-describedby={label+'-position'} onCancel={()=>setIndex(null)} onClose={()=>setIndex(null)} onClick={event=>{if(event.target===event.currentTarget)setIndex(null);}} onKeyDown={event=>{if(event.key==='Tab'){
    const buttons=Array.from(event.currentTarget.querySelectorAll<HTMLButtonElement>('button:not(:disabled)')),first=buttons[0],last=buttons.at(-1);
    if(event.shiftKey&&event.target===first){event.preventDefault();last?.focus();}
    else if(!event.shiftKey&&event.target===last){event.preventDefault();first?.focus();}
    return;
   }if(event.altKey||event.ctrlKey||event.metaKey||block.images.length<2)return;if(event.key==='ArrowRight'){event.preventDefault();step(1);}if(event.key==='ArrowLeft'){event.preventDefault();step(-1);}}}>
   <div className="builder-gallery-dialog-header" lang={localeTag(locale)}><h2 id={label+'-title'}>{t('Podgląd zdjęcia')}</h2><button type="button" autoFocus onClick={()=>setIndex(null)}>{t('Zamknij galerię')}</button></div>
   {item&&<figure className="builder-gallery-slide"><div className="builder-gallery-image" onPointerDown={event=>{if(event.pointerType==='touch')pointer.current={x:event.clientX,y:event.clientY};}} onPointerUp={swipe} onPointerCancel={()=>{pointer.current=null;}}><Image key={item.id} src={pageCoverUrl(item.imageId)!} alt={item.alt} width={1800} height={1400} unoptimized/></div>{item.caption&&<figcaption>{item.caption}</figcaption>}</figure>}
   <div className="builder-gallery-navigation" lang={localeTag(locale)}><button type="button" disabled={block.images.length<2} onClick={()=>step(-1)}>{t('Poprzednie zdjęcie')}</button><p id={label+'-position'} aria-live="polite" aria-atomic="true">{index===null?0:index+1} / {block.images.length}</p><button type="button" disabled={block.images.length<2} onClick={()=>step(1)}>{t('Następne zdjęcie')}</button></div>
  </dialog>
 </div>;
}

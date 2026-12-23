"use client";
import {useEffect,useRef,useState,type ReactNode} from "react";
import {DesignSurface} from "./context";
import {parseDesign,type SiteDesign} from "./model";
export function DesignPreview({initial,children}:{initial:SiteDesign;children:ReactNode}){
 const [design,setDesign]=useState(initial),root=useRef<HTMLDivElement>(null);
 useEffect(()=>{const receive=(event:MessageEvent)=>{if(event.source!==parent||event.origin!==location.origin||event.data?.type!=="site-design-preview")return;try{setDesign(parseDesign(event.data.design));}catch{}};window.addEventListener('message',receive);parent.postMessage({type:'site-design-ready'},location.origin);return()=>window.removeEventListener('message',receive);},[]);
 useEffect(()=>{root.current?.querySelectorAll('main').forEach(element=>element.inert=true);},[]);
 return <div ref={root} onClickCapture={event=>{if(event.target instanceof Element&&(event.target.closest('a')||event.target.closest('main button'))){event.preventDefault();event.stopPropagation();}}} onSubmitCapture={event=>{event.preventDefault();event.stopPropagation();}}><DesignSurface design={design}>{children}</DesignSurface></div>;
}

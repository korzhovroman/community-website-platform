"use client";
import {useBuilderText} from "./builder-ui-text";
import {useEffect,useState} from "react";
import {PageEditor} from "./redakcja/strony/page-editor";
import {ThemeEditor} from "./redakcja/wyglad/theme-editor";
import {HOME_PAGE_SLUG,type EditorPage} from "./site-pages/model";
import type {ThemeEntry} from "./theme/server";
type Props={token:string;onDirtyChange:(v:boolean)=>void;onBusyChange:(v:boolean)=>void};
export function BuilderAdmin(props:Props & {mode:"pages"|"theme"}){
 const t=useBuilderText();
 const [home,setHome]=useState(false),[dirty,setDirty]=useState(false),[busy,setBusy]=useState(false),[attempt,setAttempt]=useState(0);
 const [loaded,setLoaded]=useState(false),[page,setPage]=useState<EditorPage|null>(null),[theme,setTheme]=useState<ThemeEntry>(),[error,setError]=useState("");
 const {token,mode,onDirtyChange,onBusyChange}=props;
 useEffect(()=>{onDirtyChange(dirty);return()=>onDirtyChange(false);},[dirty,onDirtyChange]);
 useEffect(()=>{onBusyChange(busy||!loaded&&!error);return()=>onBusyChange(false);},[busy,loaded,error,onBusyChange]);
 useEffect(()=>{
  const abort=new AbortController();
  const endpoint=mode==="theme"?"/api/theme":home?`/api/site-pages?slug=${HOME_PAGE_SLUG}`:"/api/site-pages";
  fetch(endpoint,{headers:{authorization:`Bearer ${token}`},signal:abort.signal,cache:"no-store"}).then(async res=>{
   if(mode==="pages"&&home&&res.status===404)return {page:null};
   const data=await res.json();if(!res.ok)throw Error(data.error);return data;
  }).then(data=>{if(!abort.signal.aborted){setPage(data.page??null);setTheme(data.theme);setDirty(false);setLoaded(true);}}).catch(e=>{if(!abort.signal.aborted)setError(e.message||"Nie można wczytać konstruktora.");});
  return()=>abort.abort();
 },[home,mode,token,attempt]);
 function switchHome(value:boolean){if(value===home||busy)return;if(dirty&&!window.confirm(t("Porzucić niezapisane zmiany?")))return;setDirty(false);setLoaded(false);setHome(value);}
 return <main className="admin-content account-settings builder-admin"><div className="admin-heading"><div><p className="eyebrow">{t("Witryna")}</p><h1>{mode==="theme"?t("Wygląd witryny"):t("Konstruktor stron")}</h1><p>{t("Szkic i podgląd są prywatne. Dopiero publikacja zmienia witrynę.")}</p></div></div>
 {mode==="pages"&&<div className="builder-actions"><button type="button" disabled={busy||!loaded&&!error} aria-pressed={!home} onClick={()=>switchHome(false)}>{t("Strony")}</button><button type="button" disabled={busy||!loaded&&!error} aria-pressed={home} onClick={()=>switchHome(true)}>{t("Nowa strona główna")}</button></div>}
 {error?<><p role="alert">{t(error)}</p><button type="button" onClick={()=>{setLoaded(false);setError("");setAttempt(n=>n+1);}}>{t("Spróbuj ponownie")}</button></>:!loaded?<p role="status">{t("Wczytywanie…")}</p>:mode==="theme"&&theme?<ThemeEditor initial={theme} token={token} onDirtyChange={setDirty} onBusyChange={setBusy}/>:<PageEditor key={home?"home":"pages"} home={home} initial={page} token={token} onDirtyChange={setDirty} onBusyChange={setBusy}/>}
 </main>;
}

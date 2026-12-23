"use client";
import { useEffect, useRef, useState } from "react";
import { defaultTheme, themeCssVariables, themeRanges,validateThemeForPublish, type Theme, type ThemeNumericKey } from "../../theme/model";
import type { ThemeEntry } from "../../theme/server";

const numberLabels: Record<ThemeNumericKey,string>={buttonRadius:"Zaokrąglenie przycisku",buttonSize:"Rozmiar tekstu przycisku",buttonPaddingX:"Odstęp przycisku w poziomie",buttonPaddingY:"Odstęp przycisku w pionie",contentWidth:"Szerokość treści",sectionSpacing:"Odstęp sekcji"};
export function ThemeEditor({initial,token,onDirtyChange,onBusyChange}:{initial:ThemeEntry;token:string;onDirtyChange:(v:boolean)=>void;onBusyChange:(v:boolean)=>void}){
  const [entry,setEntry]=useState(initial),[theme,setTheme]=useState(initial.draft),[busy,setBusy]=useState(false),[message,setMessage]=useState(""),[error,setError]=useState(""),[stale,setStale]=useState(false),[narrow,setNarrow]=useState(false);
  const lock=useRef(false);
  const dirty=JSON.stringify(theme)!==JSON.stringify(entry.draft);
  useEffect(()=>{onDirtyChange(dirty);return()=>onDirtyChange(false);},[dirty,onDirtyChange]);
  useEffect(()=>{onBusyChange(busy);return()=>onBusyChange(false);},[busy,onBusyChange]);
  const update=<K extends keyof Theme>(key:K,value:Theme[K])=>setTheme(t=>({...t,[key]:value}));
  let contrastError="";
  try{validateThemeForPublish(theme);}catch(e){if(e instanceof Error)contrastError=e.message;}
  async function save(action:"draft"|"publish"|"reload"){
    if(action==="publish"&&!window.confirm("Opublikować wygląd dla wszystkich odwiedzających?"))return;
    if(action==="reload"&&!window.confirm("Zastąpić niezapisane zmiany najnowszym szkicem?"))return;
    if(lock.current)return;lock.current=true;
    setBusy(true);setError("");setMessage("");
    try{
      const response=await fetch("/api/theme",action==="reload"?{cache:"no-store",headers:{authorization:`Bearer ${token}`}}:{method:"PUT",headers:{"content-type":"application/json",authorization:`Bearer ${token}`},body:JSON.stringify({theme,action,revision:entry.revision})});
      const data=await response.json() as {theme?:ThemeEntry;error?:string};
      if(!response.ok||!data.theme){if(response.status===409)setStale(true);throw Error(data.error??"Nie udało się zapisać wyglądu.");}
      setEntry(data.theme);setTheme(data.theme.draft);setStale(false);
      setMessage(action==="reload"?"Wczytano bieżącą wersję.":action==="publish"?"Opublikowano wygląd.":"Zapisano szkic bez zmian publicznych.");
    }catch(e){setError(e instanceof Error?e.message:"Nie udało się zapisać wyglądu.");}
    finally{lock.current=false;setBusy(false);}
  }
  return <><fieldset disabled={busy}><legend>Ustawienia</legend>
    {(["bodyFont","headingFont"] as const).map(key=><label key={key}>{key==="bodyFont"?"Krój tekstu":"Krój nagłówków"} <select value={theme[key]} onChange={e=>update(key,e.target.value as Theme[typeof key])}><option value="system">Bezszeryfowy</option><option value="serif">Szeryfowy</option><option value="humanist">Humanistyczny</option></select></label>)}
    {(["background","text","accent"] as const).map((key,i)=><label key={key}>{["Kolor tła","Kolor tekstu","Kolor przycisku"][i]} <input type="color" value={theme[key]} onChange={e=>update(key,e.target.value)}/></label>)}
    <label>Styl przycisku <select value={theme.buttonStyle} onChange={e=>update("buttonStyle",e.target.value as Theme["buttonStyle"])}><option value="solid">Wypełnienie</option><option value="outline">Obrys</option></select></label>
    {(Object.keys(themeRanges) as ThemeNumericKey[]).map(key=><label key={key}>{numberLabels[key]}: {theme[key]} px <input type="range" min={themeRanges[key][0]} max={themeRanges[key][1]} value={theme[key]} onChange={e=>update(key,Number(e.target.value))}/></label>)}
    <button type="button" onClick={()=>setTheme(defaultTheme)}>Ustaw wartości domyślne</button>
    <button type="button" disabled={stale} onClick={()=>void save("draft")}>Zapisz szkic</button>
    <button type="button" disabled={stale||!!contrastError} onClick={()=>void save("publish")}>Opublikuj wygląd</button>
    <button type="button" onClick={()=>void save("reload")}>Wczytaj aktualny szkic</button>
  </fieldset>
  {contrastError&&<p role="status">{contrastError}</p>}
  {message&&<p role="status">{message}</p>}{error&&<p role="alert">{error}</p>}
  <p>{entry.published?"Dostępna jest opublikowana wersja.":"Witryna używa jeszcze wyglądu domyślnego."} Rewizja: {entry.revision}</p>
  <h2>Podgląd roboczy</h2><button type="button" aria-pressed={narrow} onClick={()=>setNarrow(!narrow)}>{narrow?"Pokaż szeroki ekran":"Pokaż telefon"}</button>
  <div style={{...themeCssVariables(theme),maxWidth:narrow?"390px":"100%",fontFamily:"var(--theme-font-body)",background:"var(--theme-background)",color:"var(--theme-text)",margin:"1rem auto",padding:"1rem",border:"1px solid currentColor"}}>
  <div style={{maxWidth:"var(--theme-content-width)",margin:"auto",paddingBlock:"var(--theme-section-spacing)"}}>
  <h3 style={{fontFamily:"var(--theme-font-headings)"}}>Niedzielne spotkanie</h3><p>Przykładowa treść. Zapis na wydarzenie nie jest częścią podglądu.</p>
  <span style={{display:"inline-block",fontSize:"var(--theme-button-size)",padding:"var(--theme-button-padding-y) var(--theme-button-padding-x)",border:"2px solid var(--theme-button-border)",borderRadius:"var(--theme-button-radius)",background:"var(--theme-button-background)",color:"var(--theme-accent-text)"}}>Zapisz się</span></div></div></>;
}

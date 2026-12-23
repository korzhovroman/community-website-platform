"use client";
import {useEffect,useState} from "react";
import {CalendarEditor} from "./redakcja/wydarzenia/calendar-editor";
import "./calendar/admin.css";
import type {CalendarRow} from "./calendar/model";
import {useCalendarText} from "./calendar/ui-text";
export function CalendarAdmin({token,onDirtyChange,onBusyChange}:{token:string;onDirtyChange:(v:boolean)=>void;onBusyChange:(v:boolean)=>void}){
 const t=useCalendarText();
 const [data,setData]=useState<{events:CalendarRow[];nextCursor:string|null}>(),[error,setError]=useState(""),[attempt,setAttempt]=useState(0);
 useEffect(()=>{
  const controller=new AbortController();
  fetch("/api/calendar?scope=editor",{headers:{authorization:`Bearer ${token}`},cache:"no-store",signal:controller.signal}).then(async response=>{if(!response.ok)throw Error("Nie można wczytać kalendarza.");return response.json();}).then(value=>{if(!controller.signal.aborted)setData(value);}).catch(()=>{if(!controller.signal.aborted)setError("Nie można wczytać kalendarza.");});
  return()=>controller.abort();
 },[token,attempt,t]);
 return <main className="admin-content calendar-admin"><div className="admin-heading"><div><p className="eyebrow">{t("Treści")}</p><h1>{t("Kalendarz i zapisy")}</h1><p>{t("Szkice i lista uczestników są dostępne tylko administratorowi.")}</p></div></div>{data?<CalendarEditor initial={data.events} occurrences={[]} initialNextCursor={data.nextCursor} token={token} onDirtyChange={onDirtyChange} onBusyChange={onBusyChange}/>:error?<><p role="alert">{t(error)}</p><button type="button" onClick={()=>{setError("");setAttempt(n=>n+1);}}>{t("Spróbuj ponownie")}</button></>:<p role="status">{t("Wczytywanie…")}</p>}</main>;
}

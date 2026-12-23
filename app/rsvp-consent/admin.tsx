"use client";
import {useEffect, useRef, useState} from "react";
import {useInstallation} from "../locale-provider";
import {useEditorialText} from "../editorial-ui-text";
import {installationLocales, languageNames, type InstallationLocale as Locale} from "../installation-model";
import {emptyConsent, type ConsentEntry} from "./model";
import "./consent.css";
export function ConsentAdmin({token,onDirtyChange,onBusyChange}:{token:string;onDirtyChange:(dirty:boolean)=>void;onBusyChange:(busy:boolean)=>void}) {
 const t=useEditorialText(),{defaultLocale}=useInstallation();
 const [entry,setEntry]=useState<ConsentEntry>(),[settings,setSettings]=useState(()=>emptyConsent(defaultLocale)),[locale,setLocale]=useState<Locale>(defaultLocale);
 const [busy,setBusy]=useState(false),[stale,setStale]=useState(false),[message,setMessage]=useState("");const lock=useRef(false);
 const dirty=Boolean(entry&&JSON.stringify(settings)!==JSON.stringify(entry.settings));
 useEffect(()=>{onDirtyChange(dirty);return()=>onDirtyChange(false);},[dirty,onDirtyChange]);
 useEffect(()=>{
  const controller=new AbortController();fetch('/api/rsvp-consent?scope=editor',{headers:{authorization:`Bearer ${token}`},signal:controller.signal}).then(async response=>{const x=await response.json();if(!response.ok)throw Error(x.error);if(!controller.signal.aborted){setEntry(x.consent);setSettings(x.consent.settings);}}).catch(()=>{if(!controller.signal.aborted)setMessage("Ustawienia zgody są chwilowo niedostępne.");});return()=>controller.abort();
 },[token]);
 async function perform(job:()=>Promise<void>){if(lock.current)return;lock.current=true;setBusy(true);onBusyChange(true);setMessage("");try{await job();}catch(error){setMessage(error instanceof Error?error.message:"Nie można potwierdzić zapisu zgody.");}finally{lock.current=false;setBusy(false);onBusyChange(false);}}
 async function read(response:Response){const x=await response.json();if(!response.ok){if(response.status===409)setStale(true);throw Error(x.error||"Nie można potwierdzić zapisu zgody.");}return x.consent as ConsentEntry;}
 async function save(){if(!entry||stale)return;await perform(async()=>{const value=await read(await fetch('/api/rsvp-consent',{method:'PUT',headers:{authorization:`Bearer ${token}`,'content-type':'application/json'},body:JSON.stringify({settings,revision:entry.revision}),signal:AbortSignal.timeout(15000)}));setEntry(value);setSettings(value.settings);setMessage("Zapisano ustawienia zgody. Otwarte formularze wymagają aktualnego potwierdzenia.");});}
 async function reload(){if(dirty&&!window.confirm(t("Odrzucić niezapisane zmiany?")))return;await perform(async()=>{const value=await read(await fetch('/api/rsvp-consent?scope=editor',{headers:{authorization:`Bearer ${token}`},signal:AbortSignal.timeout(10000)}));setEntry(value);setSettings(value.settings);setStale(false);setMessage("Wczytano aktualne ustawienia zgody.");});}
 return <main className="admin-content consent-admin"><div className="admin-heading"><div><p className="eyebrow">{t("Witryna")}</p><h1>{t("Zgoda przy zapisach")}</h1><p>{t("Wspólne ustawienie dla zapisów na wydarzenia. Domyślnie wyłączone.")}</p></div></div>
 <form className="user-create profile-form" onSubmit={event=>{event.preventDefault();void save();}} aria-busy={busy||(!entry&&!message)}>
 {!entry&&!message&&<p role="status">{t("Trwa operacja…")}</p>}{entry&&<p>{t(dirty?"Niezapisane zmiany":"Wszystkie zmiany zapisane")}</p>}
 <fieldset disabled={busy||!entry}><legend>{t("Zgoda przy zapisach")}</legend><label className="profile-rights"><input type="checkbox" checked={settings.enabled} onChange={event=>setSettings({...settings,enabled:event.target.checked})}/>{t("Wymagaj zgody przy nowym zapisie")}</label>
 <p>{t("Włączenie wymaga opublikowanej polityki i tekstu zgody w głównym języku strony. Zapis ustawień działa od razu; nie publikuje szkicu polityki.")}</p>
 <label>{t("Język treści")}<select value={locale} onChange={event=>setLocale(event.target.value as Locale)}>{installationLocales.map(language=><option value={language} key={language}>{languageNames[language]} · {t(settings.texts[language]?"Gotowe":"Brak")}</option>)}</select></label>
 <label>{t("Tekst zgody")} — {locale}<textarea rows={5} maxLength={1000} value={settings.texts[locale]} onChange={event=>setSettings({...settings,texts:{...settings.texts,[locale]:event.target.value}})}/></label>
 <p>{t("Domyślny język strony")} {languageNames[defaultLocale]}. {t("Puste tłumaczenia używają głównego języka, potem źródłowego, z oznaczeniem na formularzu.")}</p>
 <button className="button button-primary" disabled={stale}>{t("Zapisz ustawienia")}</button></fieldset></form>
 <button type="button" className="button button-secondary" disabled={busy} onClick={()=>void reload()}>{t("Wczytaj aktualną wersję")}</button><p role="status">{t(message)}</p>
 <p>{t("Pole zgody nigdy nie jest zaznaczone automatycznie. Zachowujemy tekst, język, wersję polityki i czas potwierdzenia; bez IP i danych przeglądarki.")}</p><p>{t("Zmiana ustawień lub polityki wymaga ponownego potwierdzenia przed nowym zapisem. Nie zmienia wcześniejszych zapisów ani odwołania kodem.")}</p>
 </main>;
}

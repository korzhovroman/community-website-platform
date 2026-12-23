"use client";
import {useEffect,useState} from 'react';
import {useBuilderText} from '../builder-ui-text';
import {useLocale,useInstallation} from '../locale-provider';
import {localeTag} from '../i18n';
import {parseDesign,type SiteDesign} from './model';
import type {DesignVersion} from './server';
export function DesignHistory({token,busy,onBusyChange,onRestore}:{token:string;busy:boolean;onBusyChange:(value:boolean)=>void;onRestore:(design:SiteDesign)=>void}){
 const t=useBuilderText(),{locale}=useLocale(),{timeZone}=useInstallation();
 const [rows,setRows]=useState<DesignVersion[]>([]),[cursor,setCursor]=useState<number|null>(null),[error,setError]=useState(''),[attempt,setAttempt]=useState(0),[ready,setReady]=useState(false);
 useEffect(()=>{const abort=new AbortController();fetch('/api/design?scope=history',{headers:{authorization:'Bearer '+token},cache:'no-store',signal:abort.signal}).then(async r=>{if(!r.ok)throw Error();return r.json();}).then(data=>{if(!abort.signal.aborted){setRows(data.versions);setCursor(data.nextCursor);setReady(true);}}).catch(()=>{if(!abort.signal.aborted)setError('Nie można wczytać historii.');});return()=>abort.abort();},[token,attempt]);
 async function read(version:number|null){
  if(busy)return;
  if(version!==null&&!window.confirm(t('Wczytać tę wersję do formularza? Zastąpi niezapisane zmiany. Witryna zmieni się dopiero po publikacji.')))return;
  onBusyChange(true);setError('');
  try{const response=await fetch(version===null?'/api/design?scope=history&before='+cursor:'/api/design?scope=version&version='+version,{headers:{authorization:'Bearer '+token},cache:'no-store',signal:AbortSignal.timeout(15000)});if(!response.ok)throw Error();const data=await response.json();if(version!==null)onRestore(parseDesign(data.version.design));else{setRows(old=>[...old,...data.versions]);setCursor(data.nextCursor);}}catch{setError('Nie można wczytać historii.');}finally{onBusyChange(false);}
 }
 return <section className="design-history"><h2>{t('Historia publikacji')}</h2><p>{t('Wybrana wersja trafia do formularza i podglądu. Zapisz szkic lub opublikuj ją osobno. Przywracane są wszystkie języki projektu.')}</p>{error&&<p role="alert">{t(error)}</p>}<button type="button" disabled={busy} onClick={()=>{setError('');setReady(false);setAttempt(v=>v+1);}}>{t('Odśwież historię')}</button>{!ready&&!error?<p role="status">{t('Wczytywanie…')}</p>:rows.length?<ol>{rows.map(row=><li key={row.version}><strong>{t('Wersja')} {row.version}</strong> · <time dateTime={row.published_at}>{new Intl.DateTimeFormat(localeTag(locale),{dateStyle:'medium',timeStyle:'short',timeZone:timeZone??'Europe/Warsaw'}).format(new Date(row.published_at))}</time> <button type="button" disabled={busy} onClick={()=>void read(row.version)}>{t('Wczytaj do szkicu')} {row.version}</button></li>)}</ol>:!error&&<p>{t('Brak opublikowanych wersji.')}</p>}{cursor&&<button type="button" disabled={busy} onClick={()=>void read(null)}>{t('Starsze wersje')}</button>}</section>;
}

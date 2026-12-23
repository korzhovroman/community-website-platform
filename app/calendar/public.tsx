"use client";
import {RsvpConsentProvider} from '../rsvp-consent/context';
import {useEffect,useRef,useState} from 'react';
import {useInstallation} from '../locale-provider';
import {legacyTimeZone,zonedLocal} from '../time-zone';
import {CalendarView} from '../wydarzenia/calendar-view';
import type {Occurrence} from './model';
type Page={occurrences:Occurrence[];rsvpAvailable:boolean;nextCursor:string|null;days:{day:string;count:number}[]|null};
export function PublicCalendar(){
 const {timeZone}=useInstallation();
 const [range,setRange]=useState<{mode:'list'|'calendar';month:string;day:string}>(()=>({mode:'calendar',month:zonedLocal(new Date().toISOString(),timeZone??legacyTimeZone).slice(0,7),day:''}));
 const [trail,setTrail]=useState<(string|null)[]>([null]),[attempt,setAttempt]=useState(0),[data,setData]=useState<Page>(),[busy,setBusy]=useState(true),[error,setError]=useState(false);
 const flight=useRef(false),cursor=trail[trail.length-1];
 useEffect(()=>{
  const controller=new AbortController(),q=new URLSearchParams();
  if(range.mode==='calendar'){q.set('month',range.month);if(range.day)q.set('day',range.day);}
  if(cursor)q.set('cursor',cursor);
  fetch('/api/calendar?'+q,{signal:controller.signal,cache:'no-store'}).then(async response=>{if(!response.ok)throw Error();return response.json() as Promise<Page>;}).then(value=>{if(!controller.signal.aborted){setData(value);setError(false);}}).catch(()=>{if(!controller.signal.aborted)setError(true);}).finally(()=>{if(!controller.signal.aborted){flight.current=false;setBusy(false);}});
  return()=>controller.abort();
 },[range,cursor,attempt]);
 function begin(){if(flight.current)return false;flight.current=true;setBusy(true);setError(false);return true;}
 const paging={...range,page:trail.length,next:!!data?.nextCursor,previous:trail.length>1,loading:busy,error,
  onNext:()=>{if(data?.nextCursor&&begin())setTrail(old=>[...old,data.nextCursor]);},
  onPrevious:()=>{if(trail.length>1&&begin())setTrail(old=>old.slice(0,-1));},
  onReload:()=>{if(begin()){setTrail([null]);setAttempt(old=>old+1);}},
  onRetry:()=>{if(begin())setAttempt(old=>old+1);},
  onRange:(mode:'list'|'calendar',month:string,day:string)=>{if(!busy&&begin()){setRange({mode,month,day});setTrail([null]);}}
 };
 return <RsvpConsentProvider><CalendarView occurrences={busy||error?[]:data?.occurrences??[]} rsvpAvailable={data?.rsvpAvailable??false} pagination={paging} days={busy||error?null:data?.days??null}/></RsvpConsentProvider>;
}

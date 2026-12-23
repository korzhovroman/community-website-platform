"use client";
import {createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode} from "react";
import {useLocale} from "../locale-provider";
import type {ConsentView} from "./model";
const Context = createContext<{consent?: ConsentView; error: boolean; reload: () => void}>({error:false,reload:()=>{}});
export const useRsvpConsent = () => useContext(Context);
export function RsvpConsentProvider({children}: {children: ReactNode}) {
 const {locale} = useLocale();
 const [attempt,setAttempt] = useState(0);
 const [state,setState] = useState<{locale:string;attempt:number;consent?:ConsentView;error:boolean}>();
 const reload = useCallback(()=>setAttempt(value=>value+1),[]);
 useEffect(()=>{
  const controller = new AbortController();
  fetch('/api/rsvp-consent?lang='+locale,{cache:'no-store',signal:AbortSignal.any([controller.signal,AbortSignal.timeout(10000)])}).then(async response=>{
   if(!response.ok)throw Error();return response.json();
  }).then(value=>{if(!controller.signal.aborted)setState({locale,attempt,consent:value.consent,error:false});}).catch(()=>{if(!controller.signal.aborted)setState({locale,attempt,error:true});});
  return ()=>controller.abort();
 },[locale,attempt]);
 const value=useMemo(()=>({consent:state?.locale===locale&&state.attempt===attempt?state.consent:undefined,error:state?.locale===locale&&state.attempt===attempt?state.error:false,reload}),[state,locale,attempt,reload]);
 return <Context.Provider value={value}>{children}</Context.Provider>;
}

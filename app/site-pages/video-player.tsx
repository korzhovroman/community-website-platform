"use client";
import {useLocale} from "../locale-provider";
import {useState} from "react";
import {videoEmbed} from "../video";
export function PageVideo({url}:{url:string}){
 const {t}=useLocale();
 const [active,setActive]=useState(false);
 const embed=videoEmbed(url);
 if(!embed)return null;
 return active?<iframe title={t("Film")} src={embed} allow="fullscreen; picture-in-picture" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" style={{width:"100%",aspectRatio:"16 / 9",border:0}}/>:<button type="button" onClick={()=>setActive(true)}>{t("Załaduj zewnętrzne wideo")}</button>;
}

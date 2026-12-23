"use client";
import {useState} from "react";
import {useCommunityProfile} from "../profile/context";
import {useLocale} from "../locale-provider";
import {localeTag} from "../i18n";
import type {Locale} from "../news-model";
import type {MapBlock} from "./model";
import {mapLinks} from "./map-model";
import {mapGroupsText} from "./map-groups-messages";
import "./map.css";
export function MapBlockView({block,locale:contentLocale}:{block:MapBlock;locale?:Locale}){
 const profile=useCommunityProfile(),context=useLocale(),locale=contentLocale??context.locale;
 const [loadedKey,setLoadedKey]=useState("");
 if(!profile?.mapPoint)return null;
 const t=(key:string)=>mapGroupsText(key,locale),urls=mapLinks(profile.mapPoint,block.zoom);
 const active=loadedKey===urls.embed;
 return <section className="builder-map" lang={localeTag(locale)}><h2>{block.title.trim()||t("Mapa wspólnoty")}</h2>
  {profile.address&&<p className="builder-map-address">{profile.address}</p>}
  {active?<><iframe title={block.title.trim()||t("Mapa wspólnoty")} src={urls.embed} referrerPolicy="no-referrer" sandbox="allow-scripts allow-same-origin"/><p>{t("Jeśli mapa się nie wyświetla, użyj linku do OpenStreetMap.")}</p></>:<div className="builder-map-placeholder"><p>{t("Mapa jest wyłączona do czasu Twojej zgody. Jej wczytanie połączy przeglądarkę z OpenStreetMap, przekazując adres IP i współrzędne miejsca.")}</p></div>}
  <button className="site-button" type="button" aria-expanded={active} onClick={()=>setLoadedKey(active?"":urls.embed)}>{t(active?"Zamknij mapę":"Wczytaj mapę")}</button>
  <a href={urls.link} target="_blank" rel="noopener noreferrer">{t("Otwórz w OpenStreetMap")}</a>
 </section>;
}

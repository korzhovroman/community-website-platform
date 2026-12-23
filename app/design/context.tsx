"use client";
import {createContext,useContext,type ReactNode} from "react";
import {designVariables,resolveDesign,type SiteDesign} from "./model";
import {useLocale,useInstallation} from "../locale-provider";
const Context=createContext<SiteDesign|null>(null);
export const useRawSiteDesign=()=>useContext(Context);
export function useSiteDesign(){const raw=useRawSiteDesign(),{locale}=useLocale(),{defaultLocale}=useInstallation();return raw?resolveDesign(raw,locale,defaultLocale):null;}
export function DesignProvider({design,children}:{design:SiteDesign|null;children:ReactNode}){return <Context.Provider value={design}>{children}</Context.Provider>;}
export function DesignSurface({design,children}:{design:SiteDesign;children:ReactNode}){const enabled=useInstallation().glassEnabled??true;return <DesignProvider design={design}><div className="site-design published-site-theme" data-appearance={design.appearance?"true":undefined} data-glass-enabled={enabled} style={designVariables(design)}>{children}</div></DesignProvider>;}

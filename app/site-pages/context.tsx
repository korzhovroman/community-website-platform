"use client";
import {useRawSiteDesign,DesignSurface,DesignProvider} from "../design/context";
import {usePathname} from "next/navigation";
import {themeCssVariables,type Theme} from "../theme/model";
import {createContext,useContext,type ReactNode} from "react";
import {useLocale,useInstallation} from "../locale-provider";
import type {PublishedPageTitle} from "./server";
type MenuPage=PublishedPageTitle;
const MenuContext=createContext<MenuPage[]>([]);
export function usePageMenu(){const pages=useContext(MenuContext),{locale}=useLocale(),{defaultLocale}=useInstallation();return pages.map(page=>({...page,title:locale===(page.contentLocale??defaultLocale)?page.title:page.titles?.[locale]??(defaultLocale===(page.contentLocale??defaultLocale)?page.title:page.titles?.[defaultLocale]??page.title)}));}
export function PageMenuProvider({pages,children}:{pages:MenuPage[];children:ReactNode}){return <MenuContext.Provider value={pages}>{children}</MenuContext.Provider>;}

export function PublicThemeBoundary({theme,children}:{theme:Theme|null;children:ReactNode}){
 const design=useRawSiteDesign(),glass=useInstallation().glassEnabled??true;
 const pathname=usePathname()??"/";
 const privateRoute=/^\/(?:redakcja|install)(?:\/|$)/.test(pathname);
 if(privateRoute)return <DesignProvider design={null}>{children}</DesignProvider>;
 if(design&&!privateRoute)return <DesignSurface design={design}>{children}</DesignSurface>;
 return <div className={theme?"published-site-theme":"public-appearance"} data-glass-enabled={glass} style={theme?themeCssVariables(theme):undefined}>{children}</div>;
}

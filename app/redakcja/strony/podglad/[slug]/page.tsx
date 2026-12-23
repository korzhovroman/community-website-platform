import {getPublishedDesign} from "../../../../design/server";
import {DesignSurface} from "../../../../design/context";
import {builderUiMessages} from "../../../../builder-ui-messages";
import {localeTag} from "../../../../i18n";
import {configuredInstallation} from "../../../../locale-server";
import {isInstallationLocale} from "../../../../installation-model";
import {LocaleScope} from "../../../../locale-provider";
import {resolvePage} from "../../../../site-pages/model";
import {getPublicTheme} from "../../../../theme/server";
import {themeCssVariables} from "../../../../theme/model";
import {cookies} from "next/headers";
import {notFound,redirect} from "next/navigation";
import Link from "next/link";
import {verifyEditorialToken} from "../../../../supabase-server";
import {getPageDraft} from "../../../../site-pages/server";
import {isPageSlug} from "../../../../site-pages/model";
import {SitePageContent} from "../../../../site-pages/view";
export const dynamic="force-dynamic";
export async function generateMetadata(){const settings=await configuredInstallation();return {title:builderUiMessages["Podgląd zapisanego szkicu"][settings.adminLocale],robots:{index:false,follow:false}};}
export default async function Draft({params,searchParams}:{params:Promise<{slug:string}>;searchParams:Promise<{lang?:string}>}){
 const token=(await cookies()).get("news_author_session")?.value;
 const editor=token?await verifyEditorialToken(token).catch(()=>null):null;
 if(editor?.role!=="administrator")redirect("/redakcja");
 const {slug}=await params;
 if(!isPageSlug(slug))notFound();
 const page=await getPageDraft(slug);
 if(!page)notFound();
 const [theme,design]=await Promise.all([getPublicTheme(),getPublishedDesign()]);const settings=await configuredInstallation(),query=await searchParams,locale=isInstallationLocale(query.lang)?query.lang:settings.defaultLocale,resolved=resolvePage(page.draft,locale,settings.defaultLocale);
 const content=<main className="builder-public" style={theme?themeCssVariables(theme):undefined}><div lang={localeTag(settings.adminLocale)}><Link href="/redakcja?section=pages">{builderUiMessages["Wróć do stron"][settings.adminLocale]}</Link><p role="status">{builderUiMessages["Podgląd zapisanego szkicu. Strona publiczna nie zmieniła się."][settings.adminLocale]}</p></div><SitePageContent page={{...resolved.page,contentLocale:resolved.locale}}/></main>;
 return <LocaleScope locale={locale}>{design?<DesignSurface design={design}>{content}</DesignSurface>:content}</LocaleScope>;
}

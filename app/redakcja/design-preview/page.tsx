import {cookies} from "next/headers";
import {redirect} from "next/navigation";
import {verifyEditorialToken} from "../../supabase-server";
import {getDesignEntry} from "../../design/server";
import {DesignPreview} from "../../design/preview";
import {getPublishedHomePage} from "../../site-pages/server";
import {BuilderPublic} from "../../site-pages/public";
import {PublicHomepage} from "../../homepage-public";
import {getHomepageForRender} from "../../public-content-server";
import {homepageSections} from "../../homepage-sections";
import {configuredInstallation} from "../../locale-server";
import {isInstallationLocale} from "../../installation-model";
import {builderUiMessages} from "../../builder-ui-messages";
import {LocaleScope} from "../../locale-provider";
export const dynamic="force-dynamic";
export async function generateMetadata(){const settings=await configuredInstallation();return {title:builderUiMessages["Podgląd całej strony"][settings.adminLocale],robots:{index:false,follow:false},alternates:{canonical:null,languages:{}}};}
export default async function Preview({searchParams}:{searchParams:Promise<{lang?:string}>}){
 const token=(await cookies()).get('news_author_session')?.value,user=token?await verifyEditorialToken(token).catch(()=>null):null;
 if(user?.role!=='administrator')redirect('/redakcja');
 const settings=await configuredInstallation(),query=await searchParams,locale=isInstallationLocale(query.lang)?query.lang:settings.defaultLocale;
 const [entry,home]=await Promise.all([getDesignEntry(),getPublishedHomePage(locale)]);const blocks=home?null:await getHomepageForRender();
 return <LocaleScope locale={locale}><DesignPreview initial={entry.draft}>{home?<BuilderPublic page={home}/>:<PublicHomepage blocks={blocks!} locale={locale} sections={homepageSections(blocks!,locale)}/>}</DesignPreview></LocaleScope>;
}

import {notFound} from "next/navigation";
import {getPublishedPage} from "./server";
import {SitePageContent} from "./view";
import type {PageContent} from "./model";
import {PublicHeader,PublicFooter} from "../public-layout";
export function BuilderPublic({page}:{page:PageContent}){return <div className="site-shell"><PublicHeader/><main className="builder-public"><SitePageContent page={page}/></main><PublicFooter/></div>;}
export async function CustomPage({slug}:{slug:string}){const page=await getPublishedPage(slug);if(!page)notFound();return <BuilderPublic page={page}/>;}

import type { Metadata } from "next";
import { PublicHeader, PublicFooter } from "../public-layout";
import { SermonLibrary } from "../sermons-public";
import { getPublicSermons } from "../public-content-server";
import { serverLocale } from "../locale-server";
import { getPageMetadata } from "../page-metadata";
import { translate } from "../i18n";
import { linkedSermonPreacher, linkedSermonSeries } from "../sermon-link";
export const dynamic = "force-dynamic";
export async function generateMetadata(): Promise<Metadata> { return getPageMetadata("/kazania", await serverLocale()); }
export default async function SermonsPage({searchParams}:{searchParams:Promise<{sermon?:string|string[];preacher?:string|string[];series?:string|string[]}>}){const locale = await serverLocale(); const items=await getPublicSermons().catch(()=>null);const query=await searchParams;const selected=items?.find(item=>item.id===query.sermon);const preacher=linkedSermonPreacher(items,query.preacher);const series=linkedSermonSeries(items,query.series);return <div className="site-shell"><PublicHeader/><main>{items?<SermonLibrary initialItems={items} initialSelectedId={selected?.id} initialPreacher={preacher} initialSeries={series}/>:<div className="sermon-section"><h1>{translate("Kazania", locale)}</h1><p role="alert">{translate("Nie udało się pobrać kazań. Odśwież stronę.", locale)}</p></div>}</main><PublicFooter/></div>;}

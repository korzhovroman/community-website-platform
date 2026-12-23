import {CustomPage} from "../../site-pages/public";
import {getPageMetadata} from "../../page-metadata";
import {serverLocale} from "../../locale-server";
export const dynamic="force-dynamic";
type Props={params:Promise<{slug:string}>};
export async function generateMetadata({params}:Props){return getPageMetadata("/strona/"+(await params).slug,await serverLocale());}
export default async function Page({params}:Props){return <CustomPage slug={(await params).slug}/>;}

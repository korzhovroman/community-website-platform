import {SetupForm} from "./setup-form";
import {setupLocale} from "../installation-model";
import {setupText} from "./messages";
type Props={searchParams:Promise<{lang?:string|string[]}>};
export async function generateMetadata({searchParams}:Props){const locale=setupLocale((await searchParams).lang);return {title:setupText("installation",locale)+" · Community Website Platform",robots:{index:false,follow:false}};}
export default async function InstallationPage({searchParams}:Props){return <SetupForm initialLocale={setupLocale((await searchParams).lang)}/>;}

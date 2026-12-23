import {storedDesign} from "../../design/server";
import { homepageReadBody, HomepageSizeError } from "../../homepage-server";
import { sameOriginPrayerRequest } from "../../prayer-request";
import { verifyAdministrator } from "../../supabase-server";
import { parseTheme,validateThemeForPublish, type Theme } from "../../theme/model";
import { getThemeEntry, saveTheme } from "../../theme/server";

export const dynamic = "force-dynamic";
const reply = (value: unknown, status=200) => Response.json(value,{status,headers:{"cache-control":"private, no-store"}});
const denied = () => reply({error:"Brak uprawnień administratora."},403);
export async function GET(request: Request) {
  if(!await verifyAdministrator(request).catch(()=>null))return denied();
  try{const current=await storedDesign();return reply({theme:current?{draft:current.draft.theme,published:current.published?.theme??null,revision:current.revision,publishedAt:current.publishedAt}:await getThemeEntry()});}
  catch{return reply({error:"Wygląd jest chwilowo niedostępny."},503);}
}
export async function PUT(request: Request) {
  if(!sameOriginPrayerRequest(request))return denied();
  const editor = await verifyAdministrator(request).catch(()=>null);
  if(!editor)return denied();
  if(!/^application\/json(?:\s*;|$)/i.test(request.headers.get("content-type")??""))return reply({error:"Nieprawidłowy format."},415);
  let theme: Theme, revision: number, publish: boolean;
  try {
    const body: unknown = JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(await homepageReadBody(request,8192)));
    if (!body||typeof body!=="object"||Array.isArray(body))throw Error("Nieprawidłowy formularz.");
    const input=body as Record<string,unknown>;
    if (Object.keys(input).length!==3 || typeof input.revision!=="number" || !Number.isSafeInteger(input.revision) || input.revision<0 || (input.action!=="draft" && input.action!=="publish"))throw Error("Nieprawidłowa wersja lub operacja.");
    revision=input.revision; publish=input.action==="publish"; theme=parseTheme(input.theme);
    if(publish)validateThemeForPublish(theme);
  } catch(e) {return e instanceof HomepageSizeError?reply({error:"Formularz przekracza 8 KiB."},413):reply({error:e instanceof SyntaxError?"Nieprawidłowy JSON.":e instanceof Error?e.message:"Nieprawidłowy formularz."},400);}
  try{
    const saved=await saveTheme(theme,revision,publish,editor.id);
    return saved?reply({theme:saved}):reply({error:"Ustawienia zmieniono w innym oknie. Wczytaj aktualną wersję przed zapisem."},409);
  }catch{return reply({error:"Ustawienia są chwilowo niedostępne."},503);}
}

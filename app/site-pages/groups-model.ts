import {isGatheringId} from "../gathering-data";
import {locales,type Locale} from "../news-model";
// Fetch only the public card projection, never draft, contacts or media.
export const groupCardSelect=["id","enabled:published->enabled","deleted:published->deleted","heading:published->parts->heading","description:published->parts->description",...locales.flatMap(locale=>[`title${locale}:published->translations->${locale}->title`,`summary${locale}:published->translations->${locale}->summary`])].join(",");
export type GroupCardRow={id:string;enabled?:boolean;deleted?:boolean;heading?:boolean;description?:boolean}&Partial<Record<`title${Locale}`|`summary${Locale}`,string|null>>;
export function publishedGroupCards(rows:GroupCardRow[],locale:Locale,fallback:Locale){
 return rows.flatMap(row=>{
  if(!isGatheringId(row.id)||row.enabled===false||row.deleted===true||row.heading===false)return [];
  const language=[...new Set([locale,fallback,...locales])].find(key=>typeof row[`title${key}`]==="string"&&row[`title${key}`]!.trim());
  if(!language)return [];
  return [{id:row.id,title:row[`title${language}`]!.trim(),summary:row.description===false||typeof row[`summary${language}`]!=="string"?"":row[`summary${language}`]!,href:"/wydarzenia/"+encodeURIComponent(row.id),locale:language}];
 }).sort((a,b)=>a.title.localeCompare(b.title,locale==="UA"?"uk":locale.toLowerCase())||a.id.localeCompare(b.id)).slice(0,12);
}

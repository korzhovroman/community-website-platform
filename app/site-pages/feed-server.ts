import "server-only";
import {groupCardSelect,publishedGroupCards,type GroupCardRow} from "./groups-model";
import {cache} from "react";
import {supabaseRest} from "../supabase-server";
import {resolveCalendarCopy} from "../calendar/model";
import {expandEventOccurrences,eventIsUpcoming} from "../event-model";
import {mapEvent,type StoredEvent} from "../event-data";
import type {Locale} from "../news-model";
import type {FeedBlock} from "./model";
export type FeedItem={id:string;title:string;summary:string;href:string;locale:Locale;date?:string;meta?:string;timeZone?:string};
type Copy={locale:Locale;title:string;excerpt?:string};
function copy(copies:Copy[],locale:Locale,fallback:Locale){return copies.find(c=>c.locale===locale&&c.title.trim())??copies.find(c=>c.locale===fallback&&c.title.trim())??copies.find(c=>c.title.trim());}
async function rows<T>(path:string):Promise<T[]>{
 const response=await supabaseRest(path,{cache:"no-store",signal:AbortSignal.timeout(6000)});
 if(!response.ok)throw Error("Published feed unavailable");
 return response.json();
}
export const publishedFeed=cache(async(type:FeedBlock["type"],locale:Locale,fallback:Locale):Promise<FeedItem[]>=>{
 if(type==="groups"){
  const query=new URLSearchParams({select:groupCardSelect,published:"not.is.null",or:"(id.like.gathering-*,id.in.(grupy-biblijne,spotkania-modlitewne,spotkania-mlodziezowe,spotkania-studenckie,klub-dla-dzieci-i-mlodziezy,planszowki))",order:"id.asc",limit:"200"});
  return publishedGroupCards(await rows<GroupCardRow>("homepage_blocks?"+query),locale,fallback);
 }
 const now=new Date().toISOString();
 if(type==="news"){
  const query=new URLSearchParams({select:"id,slug,publish_at,updated_at,news_translations(locale,title,excerpt)",status:"eq.Opublikowane",audience:"eq.publiczne",archived:"eq.false",and:`(or(publish_at.is.null,publish_at.lte.${now}),or(unpublish_at.is.null,unpublish_at.gt.${now}))`,order:"updated_at.desc,id.asc",limit:"12"});
  const items=await rows<{id:string;slug:string;publish_at:string|null;updated_at:string;news_translations:Copy[]}>("news_items?"+query);
  return items.flatMap(item=>{const c=copy(item.news_translations,locale,fallback);return c?[{id:item.id,title:c.title,summary:c.excerpt??"",href:"/aktualnosci/"+encodeURIComponent(item.slug),locale:c.locale,date:item.publish_at??item.updated_at}]:[];});
 }
 if(type==="sermons"){
  const query=(language:Locale)=>"sermons?"+new URLSearchParams({select:"id,title,description,preacher,preached_on,language",status:"eq.Opublikowane",language:"eq."+language,order:"preached_on.desc,id.asc",limit:"12"});
  type Row={id:string;title:string;description:string;preacher:string;preached_on:string;language:Locale};
  let items=await rows<Row>(query(locale));
  if(!items.length&&locale!==fallback)items=await rows<Row>(query(fallback));
  return items.map(item=>({id:item.id,title:item.title,summary:item.description,href:"/kazania?sermon="+item.id,locale:item.language,date:item.preached_on,meta:item.preacher}));
 }
 const [calendar,legacy]=await Promise.all([
  rows<{id:string;title:string;description:string;location:string;starts_at:string;time_zone?:string;content_locale?:Locale;translations?:Partial<Record<Locale,{title:string;description:string;location:string}>>}>("church_calendar_occurrences?"+new URLSearchParams({select:"id,title,description,location,starts_at,content_locale,translations,time_zone",ends_at:"gte."+now,order:"starts_at.asc,id.asc",limit:"12"})),
  rows<StoredEvent>("event_items?"+new URLSearchParams({select:"id,slug,status,audience,featured,archived,starts_at,ends_at,location_name,address,recurrence,recurrence_count,event_translations(locale,title,summary,translation_status)",status:"eq.Opublikowane",audience:"eq.publiczne",archived:"eq.false",or:`(ends_at.gte.${now},and(ends_at.is.null,starts_at.gte.${now}),recurrence.neq.none)`,order:"starts_at.asc,id.asc",limit:"200"}))
 ]);
 const upcoming:FeedItem[]=calendar.map(item=>{
  const resolved=resolveCalendarCopy({title:item.title,description:item.description,location:item.location,contentLocale:item.content_locale,translations:item.translations},locale,fallback);
  return {id:item.id,title:resolved.copy.title,summary:resolved.copy.description,href:"/wydarzenia",locale:resolved.locale,date:item.starts_at,timeZone:item.time_zone??"Europe/Warsaw",meta:resolved.copy.location};
 });
 for(const row of legacy)for(const item of expandEventOccurrences({...mapEvent(row),defaultLocale:fallback})){
  if(!eventIsUpcoming(item,Date.parse(now)))continue;
  const c=copy(Object.entries(item.translations).map(([locale,c])=>({locale:locale as Locale,title:c.title,excerpt:c.summary})),locale,fallback);
  if(c)upcoming.push({id:"legacy-"+item.occurrenceKey,title:c.title,summary:c.excerpt??"",href:"/wydarzenia/"+encodeURIComponent(item.slug),locale:c.locale,date:item.startsAt,timeZone:"Europe/Warsaw",meta:item.locationName});
 }
 return upcoming.sort((a,b)=>Date.parse(a.date!)-Date.parse(b.date!)||a.id.localeCompare(b.id)).slice(0,12);
});

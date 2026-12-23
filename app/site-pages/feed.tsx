import {mapGroupsText} from "./map-groups-messages";
import {configuredInstallation,serverLocale} from "../locale-server";
import {localeTag} from "../i18n";
import Link from "../localized-link";
import {builderUiMessages} from "../builder-ui-messages";
import {publishedFeed,type FeedItem} from "./feed-server";
import type {Locale} from "../news-model";
import type {FeedBlock} from "./model";
import "./feed.css";
export async function PageFeed({block,titleLocale}:{block:FeedBlock;titleLocale?:Locale}){
 const [settings,locale]=await Promise.all([configuredInstallation(),serverLocale()]);
 const t=(key:string)=>builderUiMessages[key]?.[locale]??mapGroupsText(key,locale);
 const heading=block.title||t({groups:"Grupy",upcoming:"Najbliższe wydarzenia",news:"Aktualności",sermons:"Kazania"}[block.type]);
 let items:FeedItem[]=[];let failed=false;
 try{items=(await publishedFeed(block.type,locale,settings.defaultLocale)).slice(0,block.limit);}catch{failed=true;}
 const href={groups:null,upcoming:"/wydarzenia",news:"/aktualnosci",sermons:"/kazania"}[block.type];
 return <section className="builder-feed" data-feed={block.type} data-layout={block.layout} lang={localeTag(locale)}>
  <div className="builder-feed-heading"><h2 lang={block.title&&titleLocale?localeTag(titleLocale):undefined}>{heading}</h2>{href&&<Link href={href}>{t("Zobacz wszystkie")}</Link>}</div>
  {failed?<p role="status">{t("Nie można teraz wczytać materiałów. Spróbuj ponownie później.")}</p>:!items.length?<p>{t("Brak opublikowanych materiałów.")}</p>:<ul>{items.map(item=><li key={item.id}><article lang={localeTag(item.locale)}>
   {item.date&&<time dateTime={item.date}>{new Intl.DateTimeFormat(localeTag(locale),{dateStyle:"medium",...(block.type==="upcoming"?{timeStyle:"short" as const}:{}),timeZone:item.date.length===10?"UTC":item.timeZone??settings.timeZone??"Europe/Warsaw"}).format(new Date(item.date.length===10?item.date+"T12:00:00Z":item.date))}</time>}{block.type==="upcoming"&&item.timeZone&&<span className="builder-feed-zone"> {item.timeZone}</span>}
   <h3><Link href={item.href}>{item.title}</Link></h3>{item.meta&&<p className="builder-feed-meta">{item.meta}</p>}{item.summary&&<p>{item.summary.length>360?item.summary.slice(0,360)+"…":item.summary}</p>}
   {item.locale!==locale&&<p className="builder-feed-language">{t("Język materiału")}: {item.locale==="UA"?"UK":item.locale}</p>}
  </article></li>)}</ul>}
 </section>;
}

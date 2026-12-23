import {MapBlockView} from "./map";
import {PageLanguageNote} from '../builder-languages';
import {localeTag} from '../i18n';
import Link from '../localized-link';
import {PageFeed} from './feed';
import {PageGallery} from './gallery';
import {PageCover} from './page-cover';
import {ContactsBlockView} from './contacts';
import {visiblePageBlocks,type PageContent,type PageBlock} from './model';
import {sanitizeNewsBody} from '../rich-text';
import {PageVideo} from './video-player';
import {blockStyleVariables} from './block-style';
import {DesignButtonContent} from '../design/button-content';
function BlockContent({block,locale}:{block:PageBlock;locale?:PageContent['contentLocale']}){
 if(block.type==='map')return <MapBlockView block={block} locale={locale}/>;
 if(block.type==='groups'||block.type==='upcoming'||block.type==='news'||block.type==='sermons')return <PageFeed block={block} titleLocale={locale}/>;
 if(block.type==='contacts')return <ContactsBlockView block={block} locale={locale}/>;
 return <section>{block.type==='gallery'?<PageGallery block={block}/>:block.type==='cover'?<PageCover block={block}/>:block.type==='text'?<div className="rich-text-surface" dangerouslySetInnerHTML={{__html:sanitizeNewsBody(block.html)}}/>:block.type==='video'?<PageVideo url={block.url}/>:block.type==='gathering'?<article className="preview"><h2>{block.title}</h2><p>{block.time}</p><p>{block.location}</p></article>:block.href.startsWith('/')?<Link className="site-button" href={block.href}><DesignButtonContent icon={block.style?.icon} position={block.style?.iconPosition}>{block.label}</DesignButtonContent></Link>:<a className="site-button" href={block.href} rel="noreferrer"><DesignButtonContent icon={block.style?.icon} position={block.style?.iconPosition}>{block.label}</DesignButtonContent></a>}</section>;
}
export function SitePageContent({page}:{page:PageContent}){
 return <div lang={page.contentLocale?localeTag(page.contentLocale):undefined}><PageLanguageNote locale={page.contentLocale}/><h1>{page.title}</h1>{page.description&&<p>{page.description}</p>}{visiblePageBlocks(page.blocks).map((block,i)=><div key={i} className="builder-block" data-styled={block.style?true:undefined} style={block.style?blockStyleVariables(block.style):undefined}><BlockContent block={block} locale={page.contentLocale}/></div>)}</div>;
}

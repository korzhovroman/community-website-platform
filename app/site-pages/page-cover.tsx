import {DesignButtonContent} from "../design/button-content";
import Link from "../localized-link";
import Image from "next/image";
import {pageCoverUrl} from "../page-cover/model";
import type {CoverBlock,PageBlock} from "./model";
export function PageCover({block}:{block:CoverBlock&Pick<PageBlock,"style">}){
 const image=pageCoverUrl(block.imageId);
 return <div className={`page-cover page-cover-${block.layout}`}>
  <div className="page-cover-copy"><h2>{block.title}</h2>{block.description&&<p>{block.description}</p>}{block.buttonLabel&&(block.buttonHref.startsWith('/')?<Link className="site-button" href={block.buttonHref}><DesignButtonContent icon={block.style?.icon} position={block.style?.iconPosition}>{block.buttonLabel}</DesignButtonContent></Link>:<a className="site-button" href={block.buttonHref} rel="noreferrer"><DesignButtonContent icon={block.style?.icon} position={block.style?.iconPosition}>{block.buttonLabel}</DesignButtonContent></a>)}</div>
  {image?<Image className={`page-cover-image page-cover-image-${block.imagePosition}`} src={image} alt={block.imageAlt} width={1600} height={1000} unoptimized/>:<p className="page-cover-placeholder">Dodaj zdjęcie okładki przed publikacją.</p>}
 </div>;
}

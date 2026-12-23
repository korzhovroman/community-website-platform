"use client";
import type {ReactNode} from 'react';
import {ArrowRight,ChevronRight,ExternalLink} from 'lucide-react';
import {useSiteDesign} from './context';
import type {ButtonIcon} from './style-model';
export function DesignButtonContent({children,icon,position}:{children:ReactNode;icon?:ButtonIcon;position?:'start'|'end'}){
 const a=useSiteDesign()?.appearance,chosen=icon??a?.buttonIcon??'none',side=position??a?.iconPosition??'end',Icon=chosen==='arrow'?ArrowRight:chosen==='chevron'?ChevronRight:ExternalLink;
 return <span className="design-button-content" data-icon-position={side}>{chosen!=='none'&&<Icon aria-hidden="true" size={20} strokeWidth={2}/>}<span>{children}</span></span>;
}

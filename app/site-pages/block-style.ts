import type {CSSProperties} from 'react';
import {contrastRatio,validColor} from '../theme/model';
import {buttonIcons,type ButtonIcon} from '../design/style-model';
export type BlockStyle={padding?:number;radius?:number;fontSize?:number;fontWeight?:number;lineHeight?:number;tracking?:number;align?:'start'|'center'|'end';width?:'normal'|'wide'|'full';background?:string;text?:string;icon?:ButtonIcon;iconPosition?:'start'|'end'};
export const blockStyleRanges={padding:[0,80,4],radius:[0,40,1],fontSize:[14,30,1],fontWeight:[300,800,100],lineHeight:[120,200,5],tracking:[-5,20,1]} as const;
export function parseBlockStyle(input:unknown):BlockStyle{
 if(!input||typeof input!=='object'||Array.isArray(input))throw Error('Sprawdź style bloku.');
 const x=input as Record<string,unknown>,allowed=[...Object.keys(blockStyleRanges),'align','width','background','text','icon','iconPosition'];
 if(Object.keys(x).some(key=>!allowed.includes(key)))throw Error('Sprawdź style bloku.');
 for(const [key,[min,max,step]] of Object.entries(blockStyleRanges)){const v=x[key];if(v!==undefined&&(typeof v!=='number'||!Number.isInteger(v)||v<min||v>max||(v-min)%step))throw Error('Sprawdź style bloku.');}
 for(const key of ['background','text'])if(x[key]!==undefined&&!validColor(x[key]))throw Error('Sprawdź style bloku.');
 if((x.background===undefined)!==(x.text===undefined))throw Error('Ustaw razem tło i kolor tekstu bloku.');
 if(x.align!==undefined&&!['start','center','end'].includes(x.align as string)||x.width!==undefined&&!['normal','wide','full'].includes(x.width as string)||x.icon!==undefined&&!buttonIcons.includes(x.icon as ButtonIcon)||x.iconPosition!==undefined&&!['start','end'].includes(x.iconPosition as string))throw Error('Sprawdź style bloku.');
 return {...x} as BlockStyle;
}
export function validateBlockStyle(style:BlockStyle){if(style.background&&style.text&&contrastRatio(style.background,style.text)<4.5)throw Error('Zwiększ kontrast tekstu bloku względem tła.');}
export function blockStyleVariables(s:BlockStyle):CSSProperties{
 const vars:Record<string,string|number>={};
 for(const [key,value] of Object.entries(s))if(key in blockStyleRanges)vars['--block-'+key]=['fontWeight'].includes(key)?String(value):key==='lineHeight'?Number(value)/100:key==='tracking'?Number(value)/100+'em':value+'px';
 if(s.background){vars['--block-background']=s.background;vars['--block-text']=s.text!;vars['--theme-text']=s.text!;vars['--design-surface']=s.background;}
 if(s.align)vars['--block-align']=s.align;
 if(s.width)vars['--block-width']={normal:'min(100%, var(--theme-content-width, 960px))',wide:'min(100%, 1200px)',full:'100%'}[s.width];
 return vars as CSSProperties;
}

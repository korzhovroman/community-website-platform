import {colorLuminance,contrastRatio,validColor,type Theme} from '../theme/model';
import type {CSSProperties} from 'react';
export const buttonIcons=['none','arrow','chevron','external'] as const;
export type ButtonIcon=typeof buttonIcons[number];
export type Appearance={bodySize:number;bodyWeight:number;headingWeight:number;lineHeight:number;tracking:number;headingTracking:number;buttonIcon:ButtonIcon;iconPosition:'start'|'end';hoverBackground:string;hoverText:string;activeBackground:string;activeText:string;focusColor:string};
export const appearanceRanges={bodySize:[14,24,1],bodyWeight:[300,800,100],headingWeight:[300,900,100],lineHeight:[120,200,5],tracking:[-5,20,1],headingTracking:[-8,12,1]} as const;
export function defaultAppearance(theme:Theme):Appearance{return {bodySize:18,bodyWeight:400,headingWeight:600,lineHeight:160,tracking:0,headingTracking:-3,buttonIcon:'none',iconPosition:'end',hoverBackground:theme.accent,hoverText:colorLuminance(theme.accent)>.179?'#000000':'#ffffff',activeBackground:theme.text,activeText:theme.background,focusColor:theme.text};}
export function parseAppearance(input:unknown):Appearance{
 if(!input||typeof input!=='object'||Array.isArray(input))throw Error('Sprawdź style projektu.');
 const x=input as Record<string,unknown>;
 const keys=[...Object.keys(appearanceRanges),'buttonIcon','iconPosition','hoverBackground','hoverText','activeBackground','activeText','focusColor'];
 if(Object.keys(x).sort().join()!==keys.sort().join())throw Error('Sprawdź style projektu.');
 for(const [key,[min,max,step]] of Object.entries(appearanceRanges)){const v=x[key];if(typeof v!=='number'||!Number.isInteger(v)||v<min||v>max||(v-min)%step)throw Error('Sprawdź style projektu.');}
 if(!buttonIcons.includes(x.buttonIcon as ButtonIcon)||!['start','end'].includes(x.iconPosition as string))throw Error('Sprawdź style projektu.');
 for(const key of ['hoverBackground','hoverText','activeBackground','activeText','focusColor'])if(!validColor(x[key]))throw Error('Sprawdź style projektu.');
 return {...x} as Appearance;
}
export function validateAppearance(a:Appearance,backgrounds:string[]){
 if(contrastRatio(a.hoverText,a.hoverBackground)<4.5||contrastRatio(a.activeText,a.activeBackground)<4.5||backgrounds.some(bg=>contrastRatio(a.focusColor,bg)<3))throw Error('Zwiększ kontrast stanów przycisków i fokusu.');
}
export function appearanceVariables(a:Appearance):CSSProperties{return {'--design-body-size':a.bodySize+'px','--design-body-weight':String(a.bodyWeight),'--design-heading-weight':String(a.headingWeight),'--design-line-height':a.lineHeight/100,'--design-tracking':a.tracking/100+'em','--design-heading-tracking':a.headingTracking/100+'em','--design-hover-bg':a.hoverBackground,'--design-hover-text':a.hoverText,'--design-active-bg':a.activeBackground,'--design-active-text':a.activeText,'--design-focus':a.focusColor} as CSSProperties;}

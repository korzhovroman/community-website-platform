"use client";
import {useBuilderText} from '../builder-ui-text';
import {buttonIcons} from '../design/style-model';
import {iconLabels} from '../design/appearance-fields';
import {blockStyleRanges,type BlockStyle} from './block-style';
const labels={padding:'Wewnętrzny odstęp bloku',radius:'Zaokrąglenie bloku',fontSize:'Rozmiar tekstu',fontWeight:'Grubość tekstu',lineHeight:'Wysokość wiersza (%)',tracking:'Odstęp liter (0,01 em)'};
export function BlockStyleFields({value,onChange}:{value?:BlockStyle;onChange:(value:BlockStyle|undefined)=>void}){
 const t=useBuilderText(),s=value??{};
 function set(key:keyof BlockStyle,value:unknown){const next={...s,[key]:value};if(value===undefined)delete next[key];onChange(next);}
 return <details className="block-style-fields"><summary>{t('Styl tego bloku')}</summary><p>{t('Puste pola dziedziczą wygląd witryny. Styl jest niezależny dla każdego języka bloku.')}</p>
 {(Object.keys(blockStyleRanges) as Array<keyof typeof blockStyleRanges>).map(key=><label key={key}>{t(labels[key])}<input type="number" placeholder={t('Dziedzicz')} min={blockStyleRanges[key][0]} max={blockStyleRanges[key][1]} step={blockStyleRanges[key][2]} value={s[key]??''} onChange={event=>set(key,event.target.value===''?undefined:Number(event.target.value))}/></label>)}
 <label>{t('Wyrównanie')}<select value={s.align??''} onChange={event=>set('align',event.target.value||undefined)}><option value="">{t('Dziedzicz')}</option><option value="start">{t('Do początku')}</option><option value="center">{t('Do środka')}</option><option value="end">{t('Do końca')}</option></select></label>
 <label>{t('Szerokość bloku')}<select value={s.width??''} onChange={event=>set('width',event.target.value||undefined)}><option value="">{t('Dziedzicz')}</option><option value="normal">{t('Standardowa')}</option><option value="wide">{t('Szeroka')}</option><option value="full">{t('Pełna')}</option></select></label>
 <label><input type="checkbox" checked={!!s.background} onChange={event=>onChange(event.target.checked?{...s,background:'#ffffff',text:'#153832'}:Object.fromEntries(Object.entries(s).filter(([key])=>!['background','text'].includes(key))))}/>{t('Własne kolory bloku')}</label>{s.background&&<>{(['background','text'] as const).map(key=><label key={key}>{t(key==='background'?'Tło strony':'Tekst')}<input type="color" value={s[key]} onChange={event=>set(key,event.target.value)}/></label>)}</>}
 <label>{t('Ikona przycisków')}<select value={s.icon??''} onChange={event=>set('icon',event.target.value||undefined)}><option value="">{t('Dziedzicz')}</option>{buttonIcons.map(icon=><option value={icon} key={icon}>{t(iconLabels[icon])}</option>)}</select></label><label>{t('Pozycja ikony')}<select value={s.iconPosition??''} onChange={event=>set('iconPosition',event.target.value||undefined)}><option value="">{t('Dziedzicz')}</option><option value="start">{t('Przed tekstem')}</option><option value="end">{t('Po tekście')}</option></select></label><button type="button" onClick={()=>onChange(undefined)}>{t('Przywróć dziedziczenie')}</button></details>;
}

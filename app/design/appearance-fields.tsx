"use client";
import {useBuilderText} from '../builder-ui-text';
import {defaultAppearance,appearanceRanges,buttonIcons,type Appearance} from './style-model';
import type {Theme} from '../theme/model';
export const appearanceLabels:Record<keyof typeof appearanceRanges,string>={bodySize:'Rozmiar tekstu',bodyWeight:'Grubość tekstu',headingWeight:'Grubość nagłówków',lineHeight:'Wysokość wiersza (%)',tracking:'Odstęp liter (0,01 em)',headingTracking:'Odstęp liter nagłówków (0,01 em)'};
export const iconLabels={none:'Bez ikony',arrow:'Strzałka',chevron:'Szewron',external:'Link zewnętrzny'};
export function AppearanceFields({value,theme,onChange}:{value?:Appearance;theme:Theme;onChange:(value:Appearance|undefined)=>void}){
 const t=useBuilderText(),a=value??defaultAppearance(theme);
 function set<K extends keyof Appearance>(key:K,value:Appearance[K]){onChange({...a,[key]:value});}
 return <section><h2>{t('Typografia i stany przycisków')}</h2><p>{t('Ustawienia obejmują całą witrynę. Ikony dotyczą przycisków treści i nagłówka.')}</p><label className="design-check"><input type="checkbox" checked={!!value} onChange={event=>onChange(event.target.checked?a:undefined)}/>{t('Własna typografia i stany')}</label>{value&&<>
 {(Object.keys(appearanceRanges) as Array<keyof typeof appearanceRanges>).map(key=><label key={key}>{t(appearanceLabels[key])}<input type="number" min={appearanceRanges[key][0]} max={appearanceRanges[key][1]} step={appearanceRanges[key][2]} value={a[key]} onChange={event=>set(key,Number(event.target.value))}/></label>)}
 <label>{t('Ikona przycisków')}<select value={a.buttonIcon} onChange={event=>set('buttonIcon',event.target.value as Appearance['buttonIcon'])}>{buttonIcons.map(icon=><option key={icon} value={icon}>{t(iconLabels[icon])}</option>)}</select></label><label>{t('Pozycja ikony')}<select value={a.iconPosition} onChange={event=>set('iconPosition',event.target.value as Appearance['iconPosition'])}><option value="start">{t('Przed tekstem')}</option><option value="end">{t('Po tekście')}</option></select></label>
 <div className="design-colors">{([['hoverBackground','Tło po najechaniu'],['hoverText','Tekst po najechaniu'],['activeBackground','Tło po naciśnięciu'],['activeText','Tekst po naciśnięciu'],['focusColor','Kolor fokusu']] as const).map(([key,label])=><label key={key}>{t(label)}<input type="color" value={a[key]} onChange={event=>set(key,event.target.value)}/></label>)}</div></>}</section>;
}

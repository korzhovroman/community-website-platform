"use client";
import {timeZoneOptions} from './time-zone-options';
import {timeZoneText} from './time-zone-messages';
import type {InstallationLocale} from './installation-model';
export function TimeZoneField({value,onChange,locale}:{value:string;onChange:(zone:string)=>void;locale:InstallationLocale}){
 const tag=locale==='UA'?'uk':locale.toLowerCase();
 const choices=timeZoneOptions.includes(value)?timeZoneOptions:[value,...timeZoneOptions];
 return <><label lang={tag}>{timeZoneText('Strefa czasowa',locale)}<select name="timeZone" required value={value} onChange={event=>onChange(event.target.value)}>{choices.map(zone=><option value={zone} key={zone}>{zone.replaceAll('_',' ')}</option>)}</select></label><p lang={tag}>{timeZoneText('Nowe wydarzenia użyją tej strefy. Istniejące wydarzenia zachowają swoje daty, godziny i zapisy.',locale)}</p></>;
}

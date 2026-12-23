"use client";
import {useLocale} from '../locale-provider';
import {calendarPagingCopy} from './paging-messages';
export type CalendarPageControls={page:number;next:boolean;previous:boolean;loading:boolean;error:boolean;disabled?:boolean;onNext:()=>void;onPrevious:()=>void;onReload:()=>void;onRetry:()=>void};
export function CalendarPager(props:CalendarPageControls){
 const {locale}=useLocale(),c=calendarPagingCopy(locale),disabled=props.loading||props.disabled;
 return <div className="calendar-pager"><nav aria-label={c.label}><button type="button" disabled={disabled||!props.previous} onClick={props.onPrevious}>{c.previous}</button><span aria-live="polite">{c.page} {props.page} {props.loading?'· '+c.loading:''}</span><button type="button" disabled={disabled||!props.next||props.error} onClick={props.onNext}>{c.next}</button><button type="button" disabled={disabled} onClick={props.onReload}>{c.reload}</button></nav>{props.error&&<p role="alert">{c.error} <button type="button" disabled={disabled} onClick={props.onRetry}>{c.retry}</button></p>}</div>;
}

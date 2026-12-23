import {isCalendarId} from '../calendar/model';
export const participantPageSize=50;
export type Retention={days:number|null};
export type RetentionEntry={settings:Retention;revision:number};
export type DataQuery={mode:'all'|'expired';cursor:string|null;occurrence:string|null};
export type Deletion={ids:string[];mode:'selected'|'expired';revision:number;confirm:'delete'};
export function parseRetention(value:unknown):Retention {
 if(!value||typeof value!=='object'||Array.isArray(value)||Object.keys(value).join()!=='days')throw Error('Nieprawidłowy okres przechowywania.');
 const days=(value as Record<string,unknown>).days;
 if(days!==null&&(typeof days!=='number'||!Number.isInteger(days)||days<1||days>3650))throw Error('Nieprawidłowy okres przechowywania.');
 return {days};
}
export function parseDataQuery(query:URLSearchParams):DataQuery {
 if([...query.keys()].some(k=>!['mode','cursor','occurrence','export'].includes(k)))throw Error('Nieprawidłowy format.');
 const mode=query.get('mode')??'all',cursor=query.get('cursor'),occurrence=query.get('occurrence');
 if(!['all','expired'].includes(mode)||(cursor!==null&&!isCalendarId(cursor))||(occurrence!==null&&!isCalendarId(occurrence)))throw Error('Nieprawidłowy format.');
 return {mode:mode as DataQuery['mode'],cursor,occurrence};
}
export function parseDeletion(value:unknown):Deletion {
 if(!value||typeof value!=='object'||Array.isArray(value))throw Error('Nieprawidłowe usuwanie danych.');
 const x=value as Record<string,unknown>;
 if(Object.keys(x).sort().join()!=='confirm,ids,mode,revision'||x.confirm!=='delete'||!['selected','expired'].includes(String(x.mode))||typeof x.revision!=='number'||!Number.isSafeInteger(x.revision)||x.revision<0||!Array.isArray(x.ids)||x.ids.length<1||x.ids.length>participantPageSize||x.ids.some(id=>!isCalendarId(id))||new Set(x.ids).size!==x.ids.length)throw Error('Nieprawidłowe usuwanie danych.');
 return x as Deletion;
}

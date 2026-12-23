import {isCalendarId} from './model';
export const publicPageSize=100,editorPageSize=50;
export const validCalendarMonth=(value:unknown):value is string=>typeof value==='string'&&/^[1-9]\d{3}-(0[1-9]|1[0-2])$/.test(value);
export class CalendarPageError extends Error{constructor(){super('Nieprawidłowa lub wygasła strona kalendarza. Wczytaj od początku.');}}
type Cursor={v:1;scope:'public'|'editor';month:string|null;day:string|null;since:string;id:string;start:string|null};
function stamp(value:unknown):value is string{
 if(typeof value!=="string"||!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,6})?(?:Z|[+-]\d{2}:\d{2})$/.test(value)||!validCalendarDay(value.slice(0,10)))return false;
 return Number(value.slice(11,13))<24&&Number(value.slice(14,16))<60&&Number(value.slice(17,19))<60&&Number.isFinite(Date.parse(value));
}
export function readCalendarCursor(value:string|null,scope:Cursor['scope'],month:string|null,day:string|null=null):Cursor|null{
 if(value===null)return null;
 try{
  if(value.length>600||!value||!/^[A-Za-z0-9_-]+$/.test(value))throw Error();
  const c=JSON.parse(Buffer.from(value,'base64url').toString('utf8')) as Cursor;
  if(!c||Object.keys(c).sort().join()!=='day,id,month,scope,since,start,v'||c.v!==1||c.scope!==scope||c.month!==month||c.day!==day||!isCalendarId(c.id)||!stamp(c.since)||Date.now()-Date.parse(c.since)>86400000||Date.parse(c.since)-Date.now()>60000||(scope==='public'?!stamp(c.start):c.start!==null))throw Error();
  return c;
 }catch{throw new CalendarPageError();}
}
export function calendarCursor(c:Omit<Cursor,'v'>){return Buffer.from(JSON.stringify({v:1,...c})).toString('base64url');}

export function validCalendarDay(value:string){if(!/^[1-9]\d{3}-(0[1-9]|1[0-2])-\d{2}$/.test(value))return false;const date=new Date(value+"T12:00:00Z");return Number.isFinite(date.getTime())&&date.toISOString().slice(0,10)===value;}

export const legacyTimeZone='Europe/Warsaw';
export function parseTimeZone(value:unknown):string {
 if(typeof value!=='string'||value.length>80||!(value==='UTC'||/^[A-Za-z_+-]+(?:\/[A-Za-z0-9_+-]+){1,2}$/.test(value)))throw Error('Nieprawidłowa strefa czasowa.');
 try{new Intl.DateTimeFormat('en',{timeZone:value}).format(0);}catch{throw Error('Nieprawidłowa strefa czasowa.');}
 return value;
}
const clocks=new Map<string,Intl.DateTimeFormat>();
function clock(zone:string){
 let value=clocks.get(zone);if(!value){value=new Intl.DateTimeFormat('en-CA',{timeZone:parseTimeZone(zone),year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'});if(clocks.size>=64)clocks.delete(clocks.keys().next().value!);clocks.set(zone,value);}return value;
}
export function zonedLocal(iso:string,zone=legacyTimeZone){
 const parts=clock(zone).formatToParts(new Date(iso)),part=(key:Intl.DateTimeFormatPartTypes)=>parts.find(p=>p.type===key)!.value;
 return `${part('year')}-${part('month')}-${part('day')}T${part('hour')}:${part('minute')}`;
}
export function zonedUtc(local:string,zone=legacyTimeZone){
 parseTimeZone(zone);
 if(!/^20\d{2}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(local))throw Error('Podaj datę i godzinę wydarzenia.');
 const wanted=Date.parse(local+':00Z');
 if(!Number.isFinite(wanted)||new Date(wanted).toISOString().slice(0,16)!==local)throw Error('Nieprawidłowa data.');
 const offsets=new Set<number>();
 for(let hours=-36;hours<=36;hours+=6){const sample=wanted+hours*3600000;offsets.add(Date.parse(zonedLocal(new Date(sample).toISOString(),zone)+':00Z')-sample);}
 const matches=[...offsets].map(offset=>new Date(wanted-offset).toISOString()).filter(iso=>zonedLocal(iso,zone)===local);
 if(matches.length!==1)throw Error('Ta godzina nie istnieje lub powtarza się przy zmianie czasu w wybranej strefie.');
 return matches[0];
}

export function shiftMonth(month:string,step:number){
 const [year,index]=month.split("-").map(Number);
 return new Date(Date.UTC(year,index-1+step,1)).toISOString().slice(0,7);
}
export function monthWeeks(month:string){
 const [year,index]=month.split("-").map(Number),first=new Date(Date.UTC(year,index-1,1));
 const offset=(first.getUTCDay()+6)%7,days=new Date(Date.UTC(year,index,0)).getUTCDate();
 return Array.from({length:Math.ceil((offset+days)/7)},(_,week)=>Array.from({length:7},(_,day)=>{
  const date=new Date(Date.UTC(year,index-1,1-offset+week*7+day));
  return {key:date.toISOString().slice(0,10),day:date.getUTCDate(),inside:date.getUTCMonth()===index-1};
 }));
}

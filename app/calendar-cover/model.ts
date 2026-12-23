export const calendarCoverLimit=8*1024*1024;
export const calendarCoverMimeTypes=["image/jpeg","image/png","image/webp","image/avif"] as const;
export type CalendarCoverMime=(typeof calendarCoverMimeTypes)[number];
export function isCalendarCoverId(value:unknown):value is string {
 return typeof value==="string"&&/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/.test(value);
}
export function calendarCoverUrl(id:unknown){return isCalendarCoverId(id)?`/api/calendar-cover/${id}`:null;}

// Same signature rules as Church Platform's homepageRasterExtension.
export function calendarRasterSignature(bytes:Uint8Array,mime:string):mime is CalendarCoverMime{
 const ascii=(start:number,end:number)=>String.fromCharCode(...bytes.slice(start,end));
 if(mime==="image/jpeg"&&bytes.length>=4&&bytes[0]===255&&bytes[1]===216&&bytes[2]===255)return true;
 if(mime==="image/png"&&bytes.length>=24&&[137,80,78,71,13,10,26,10].every((n,i)=>bytes[i]===n)&&ascii(12,16)==="IHDR")return true;
 if(mime==="image/webp"&&bytes.length>=16&&ascii(0,4)==="RIFF"&&ascii(8,12)==="WEBP"&&["VP8 ","VP8L","VP8X"].includes(ascii(12,16)))return true;
 if(mime==="image/avif"&&bytes.length>=16&&ascii(4,8)==="ftyp"){
  const size=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength).getUint32(0);
  if(size>=16&&size<=bytes.length&&size<=4096){
   const brands=[ascii(8,12)];
   for(let i=16;i+4<=size;i+=4)brands.push(ascii(i,i+4));
   if(brands.some(brand=>brand==="avif"||brand==="avis"))return true;
  }
 }
 return false;
}

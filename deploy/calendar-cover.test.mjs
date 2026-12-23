import {test} from "node:test";
import assert from "node:assert/strict";
import {calendarCoverUrl, isCalendarCoverId,calendarRasterSignature} from "../app/calendar-cover/model.ts";

test("cover ID/URL only generate the isolated route for UUIDv4",()=>{
 const id="00000000-0000-4000-8000-000000000001";
 assert.equal(calendarCoverUrl(id), "/api/calendar-cover/"+id);
 for(const bad of ["../"+id,id+".webp", id+"/jpg","https://anything.invalid", "00000000-0000-1000-8000-000000000001",null]){
  assert.equal(isCalendarCoverId(bad),false);
  assert.equal(calendarCoverUrl(bad),null);
 }
});
test("image bytes must agree with the advertised raster MIME",()=>{
 const bytes=(s)=>new TextEncoder().encode(s);
 const webp=bytes("RIFF0000WEBPVP8X");
 const jpg=Uint8Array.of(255,216,255,1);
 const png=Uint8Array.of(137,80,78,71,13,10,26,10,0,0,0,13,73,72,68,82,0,0,0,0,0,0,0,0);
 const avif=Uint8Array.of(0,0,0,16,...bytes("ftypavif0000"));
 for(const [data,mime] of [[webp,"image/webp"],[jpg,"image/jpeg"],[png,"image/png"],[avif,"image/avif"]]) {
  assert.equal(calendarRasterSignature(data,mime),true);
  assert.equal(calendarRasterSignature(bytes("<svg xmlns='fake'>"),mime),false);
 }
 assert.equal(calendarRasterSignature(webp,"image/png"),false);
 assert.equal(calendarRasterSignature(jpg,"image/svg+xml"),false);
 assert.equal(calendarRasterSignature(bytes("RIFF0000WEBP"),"image/webp"),false);
});

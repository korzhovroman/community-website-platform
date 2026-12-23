import test from 'node:test';
import assert from 'node:assert/strict';
import {monthWeeks,shiftMonth} from '../app/calendar/view-model.ts';
import {loadServer} from './load-server.mjs';
test('month navigation crosses years and leap February has all 29 dates',()=>{
 assert.equal(shiftMonth('2026-12',1),'2027-01');assert.equal(shiftMonth('2027-01',-1),'2026-12');
 const weeks=monthWeeks('2028-02'),days=weeks.flat().filter(day=>day.inside);
 assert.equal(days.length,29);assert.equal(new Set(days.map(day=>day.key)).size,29);assert.equal(weeks[0][0].key,'2028-01-31');assert.ok(weeks.every(week=>week.length===7));
});
test('complete weeks use distinct ISO keys across a six-week month',()=>{
 const weeks=monthWeeks('2027-08');assert.equal(weeks.length,6);assert.equal(weeks[0][0].key,'2027-07-26');assert.equal(weeks.at(-1).at(-1).key,'2027-09-05');assert.equal(new Set(weeks.flat().map(cell=>cell.key)).size,42);
});
test('all five public calendar copies cover the same actions and private-code instructions',()=>{
 const {calendarCopy}=loadServer(new URL('../app/calendar/copy.ts',import.meta.url));
 const keys=Object.keys(calendarCopy('PL')).sort();
 for(const locale of ['PL','UA','EN','DE','ES']){const copy=calendarCopy(locale);assert.deepEqual(Object.keys(copy).sort(),keys);assert.ok(Object.values(copy).every(value=>typeof value==='string'&&value.trim()));assert.ok(copy.keep&&copy.cancelCode&&copy.full);}
});

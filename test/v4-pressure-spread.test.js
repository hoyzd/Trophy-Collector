import test from "node:test";
import assert from "node:assert/strict";
import {disturb,pressure,pressureReport} from "../src/farm.js";
const world=()=>({seconds:100,farm:{site:0,plots:Array.from({length:6},()=>({}))}});
test("small disturbances remain local, larger ones spread by map distance",()=>{
 const w=world();disturb(w,12);
 assert.equal(w.farm.plots[0].quietAt,112);
 assert.ok(w.farm.plots.slice(1).every(p=>p.quietAt===undefined));
 disturb(w,58);
 const rows=pressureReport(w);
 assert.equal(rows[0].remaining,70);assert.equal(rows[0].label,"High pressure");
 assert.ok(rows[2].remaining>0&&rows[2].remaining<58);
 assert.ok(rows[2].risk>rows[1].risk);
 assert.ok(rows.every(r=>r.risk===pressure(w.farm.plots[r.site],w.seconds)));
});
test("repeated disturbances never shorten existing pressure, decay uses field clock",()=>{
 const w=world();disturb(w,110);disturb(w,5);
 assert.equal(w.farm.plots[0].quietAt,215);
 disturb(w,100);assert.equal(w.farm.plots[0].quietAt,220);
 const before=JSON.stringify(w);
 assert.equal(pressureReport(w,200)[0].remaining,20);
 assert.equal(pressureReport(w,220)[0].label,"Quiet");
 assert.equal(JSON.stringify(w),before);
 assert.equal(pressureReport(w).length,6);
});

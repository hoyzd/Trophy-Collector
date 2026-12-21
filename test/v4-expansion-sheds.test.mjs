import test from "node:test";
import assert from "node:assert/strict";
import {expansionShedLocation,acceptsRegionalShed} from "../src/v4ExpansionShedLocation.js";
import {expansionSiteForSlot,expansionWater} from "../src/v4ExpansionTerrain.js";
test("regional shed placement is deterministic, dry and tied to the actual region and site",()=>{
 for(let c=8;c<20;c++)for(let i=0;i<24;i++){
  const resident={seed:i.toString(16).padStart(32,"0")};
  const a=expansionShedLocation(c,resident,3,1),b=expansionShedLocation(c,resident,3,-1);
  assert.ok(a&&b);assert.deepEqual(a,expansionShedLocation(c,resident,3,1));assert.equal(a.site,b.site);
  assert.equal(expansionWater(expansionSiteForSlot(c,a.site),a.x,a.z),false);
  assert.ok(acceptsRegionalShed(a,c,a.site));assert.equal(acceptsRegionalShed(a,c,(a.site+1)%6),false);
 }
 assert.equal(expansionShedLocation(6,{seed:"a"},3,1),null);
});

import {retainGroundSheds,validGroundShedCapacity} from "../src/v4ExpansionShedLocation.js";
test("one reserve's natural sheds cannot evict all of another reserve's evidence",()=>{
 const rows=Array.from({length:40},(_,i)=>({c:8,i})).concat(Array.from({length:40},(_,i)=>({c:9,i})),Array.from({length:40},(_,i)=>({i})));
 const kept=retainGroundSheds(rows);assert.equal(kept.length,96);assert.equal(kept[0].i,8);
 assert.equal(validGroundShedCapacity(rows),false);assert.equal(validGroundShedCapacity(kept),true);
});

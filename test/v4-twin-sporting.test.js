import test from "node:test";
import assert from "node:assert/strict";
import {fresh,buy,restore,rifles,cost,stats} from "../src/game.js";
import {twinSporting,ranchLever} from "../src/specialists.js";
import {armoryCategories} from "../src/v4ArmoryUpgrades.js";
import {scopeFits} from "../src/supplies.js";
import {twinProp} from "../src/v4TwinProp.js";
import {previewBounds} from "../src/v4WeaponPreview.js";
test("two-shot virtual class has a stable ID, restricted upgrades and persistent purchase",()=>{
 const s=fresh(),a=s.freeHunt;a.xp=4000;a.credits=20000;
 assert.equal(rifles[ranchLever],"Meridian Ranch");assert.equal(rifles[twinSporting],"Apex Twin");
 assert.equal(buy(s,twinSporting),false);assert.ok(buy(a,twinSporting));
 const before=JSON.stringify(s);
 assert.equal(stats(a,twinSporting).mag,2);
 for(const slot of [2,3]){assert.equal(cost(a,twinSporting,slot),Infinity);assert.equal(buy(a,twinSporting,slot),false);}
 assert.equal(JSON.stringify(s),before);assert.deepEqual(restore(before),s);
 assert.ok(!armoryCategories(a,twinSporting).some(c=>c.id==="capacity"||c.id==="quiet"));
 assert.equal(scopeFits(twinSporting,"scope1"),false);
 const invalid=structuredClone(s);invalid.freeHunt.gear[twinSporting][2]=1;assert.throws(()=>restore(JSON.stringify(invalid)));
});
test("original virtual prop has visible finite bounds and a separate reload-only animation",()=>{
 const rig=twinProp(true);assert.ok(previewBounds(rig.root).every(v=>Number.isFinite(v.length())));
 rig.cycle(1,0,0,0);assert.equal(rig.upper.rotation.z,0);
 rig.cycle(1,0,0,.5);assert.ok(rig.upper.rotation.z<0);
 rig.cycle(0,0,0,0);assert.equal(rig.upper.rotation.z,0);
});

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

import {attachmentWorkspace,commitAttachment,attachmentLook} from "../src/v4AttachmentInventory.js";
test("Apex Twin accepts only its own workshop choices and its game prop reflects both palettes",()=>{const s=fresh(),a=s.freeHunt;a.credits=10000;a.xp=4000;assert.ok(buy(a,14));assert.equal(attachmentWorkspace(a,14,"stock","apex-twin-walnut").candidate.action,"buy");assert.ok(commitAttachment(a,14,"stock","apex-twin-walnut","buy"));assert.ok(commitAttachment(a,14,"stock","apex-twin-walnut","equip"));assert.ok(commitAttachment(a,14,"grip","apex-twin-grip","buy"));assert.ok(commitAttachment(a,14,"grip","apex-twin-grip","equip"));assert.equal(twinProp(true).setWorkshopLook(attachmentLook(a,14)).palette,true);assert.deepEqual(restore(JSON.stringify(s)),s);});

test("Twin art instances retain independent cosmetic materials",()=>{const a=twinProp(true),b=twinProp(true);const materials=root=>{const m=[];root.traverse(o=>{if(o.isMesh)m.push(o.material);});return m;};assert.ok(materials(a.root).every(m=>!materials(b.root).includes(m)));});

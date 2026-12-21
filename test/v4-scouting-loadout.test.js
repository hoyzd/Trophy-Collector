import test from "node:test";
import assert from "node:assert/strict";
import {fresh,restore} from "../src/game.js";
import {fieldSupplies} from "../src/supplies.js";
import {visitorWindow,waitTime,loadoutBrief,plan,deploy} from "../src/free.js";
import {purchase} from "../src/inventory.js";
const item=id=>fieldSupplies.find(i=>i.id===id);
test("scouting upgrades change only the actual visitor timer and require purchase",()=>{
 const s=fresh(),a=s.freeHunt;a.credits=10000;a.xp=3200;
 assert.equal(plan(s,0,["camera4"],0),undefined);
 assert.equal(purchase(a,item("camera4")),true);
 const h=plan(s,0,["camera4"],0);assert.ok(h);
 assert.deepEqual(visitorWindow(h.kit),{min:6,max:16});
 assert.equal(waitTime(h,()=>0),6);assert.equal(waitTime(h,()=>.5),11);
 assert.deepEqual(visitorWindow([item("camera2")]),{min:10,max:20});
 assert.equal(plan(s,"ohio",["camera4"],0),undefined);
 assert.equal(deploy(a,h),true);assert.equal(a.stock.camera4,1);
});
test("briefing is read-only, counts exact consumables and rejects duplicates",()=>{
 const s=fresh(),a=s.freeHunt;a.stock.corn1=2;a.stock.camera3=1;
 const before=JSON.stringify(a);
 const b=loadoutBrief(a,0,["corn1","corn1","camera3","unknown"]);
 assert.equal(b.count,2);assert.equal(b.permanent,1);
 assert.deepEqual(b.consumables,[{name:item("corn1").name,remaining:1}]);
 assert.deepEqual(b.visitor,{min:8,max:18});assert.equal(JSON.stringify(a),before);
 assert.equal(loadoutBrief(a,7,["camera3"]).visitor,null);
});
test("older saves get zero stock for new gear without losing existing supplies",()=>{
 const s=fresh();s.freeHunt.stock.corn1=4;
 for(const a of [s,s.freeHunt]){delete a.stock.camera3;delete a.stock.camera4;}
 const restored=restore(JSON.stringify(s));assert.equal(restored.freeHunt.stock.corn1,4);
 assert.equal(restored.freeHunt.stock.camera3,0);assert.equal(restored.freeHunt.stock.camera4,0);
});

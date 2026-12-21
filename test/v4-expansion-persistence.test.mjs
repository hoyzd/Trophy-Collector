import test from "node:test";import assert from "node:assert/strict";
import {fresh,species} from "../src/game.js";
import {deployVerified,harvestExpansionVerified} from "../src/free.js";
import {collectVerified,habitat,express} from "../src/population.js";
import {fieldSupplies} from "../src/supplies.js";
test("failed deployment does not consume supplies or mark the field started",()=>{
 const a=fresh().freeHunt,item=fieldSupplies.find(i=>i.id==="corn1");a.stock.corn1=2;
 const h={free:true,gun:0,kit:[item]};
 assert.equal(deployVerified(a,h,()=>false),false);assert.equal(a.stock.corn1,2);assert.equal(h.started,undefined);
 assert.equal(deployVerified(a,h,()=>true),true);assert.equal(a.stock.corn1,1);
});
test("failed shed persistence restores the exact item to the field",()=>{
 const item={genes:{seed:"a"},season:0,side:1},other={genes:{seed:"b"},season:0,side:1},w={ground:[item,other],sheds:[]};
 assert.equal(collectVerified(w,item,()=>false),false);assert.equal(w.ground[0],item);assert.equal(w.sheds.length,0);
 assert.equal(collectVerified(w,item,()=>true,123),"Shed collected");assert.equal(w.sheds[0].date,123);
});
test("expansion recovery failure retains resident and wallet until a verified save",()=>{
 const a=fresh().freeHunt,spec=species.find(s=>s.name==="Mule");
 const w=habitat(a,8,[spec],"ab".repeat(16)),record=w.regions[8].Mule[0],genes=express(w,spec,record,8);
 const h={c:8,free:true,started:true,gun:0,species:[spec],expansionField:{id:"colorado",site:0}};
 const actor={spec,record,genes,mode:"down",zones:["Lungs"],impacts:[{}],bodyVersion:"mule-1"};
 assert.equal(harvestExpansionVerified(a,h,actor,30,()=>false),null);
 assert.equal(w.regions[8].Mule[0],record);assert.equal(a.credits,0);assert.equal(a.harvests.length,0);assert.equal(actor.paid,undefined);
 assert.ok(harvestExpansionVerified(a,h,actor,30,()=>true));assert.equal(a.harvests.length,1);
 assert.ok(!w.regions[8].Mule.includes(record));
});

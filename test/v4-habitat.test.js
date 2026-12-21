import test from "node:test";
import assert from "node:assert/strict";
import {habitatTick,validHabitatImprovement,improveHabitat,habitatEffect,habitatAttraction,habitatGrazing,habitatRest,habitatNutrition} from "../src/v4Habitat.js";
const world=(tick=0)=>({seconds:1200,bioSeconds:tick*30,farm:{plots:Array.from({length:6},()=>({}))}});
test("old plots have exactly zero bonus and remain valid",()=>{
 const w=world();assert.equal(validHabitatImprovement(undefined,0,0),true);
 assert.deepEqual(habitatEffect(w.farm.plots[0],0),{forage:0,shelter:0,cropReady:false,coverReady:false});
 assert.equal(habitatAttraction(w.farm.plots[0],0,1,.9,true),0);
 assert.equal(habitatGrazing(w.farm.plots[0],0,.55),.55);
 assert.equal(habitatRest(w.farm.plots[0],0,.47),.47);
});
test("crops establish by biological time, not encounter seconds",()=>{
 const w=world(3),p=w.farm.plots[0];assert.equal(habitatTick(w),3);
 assert.equal(improveHabitat(w,0,"clover"),true);
 assert.equal(improveHabitat(w,0,"clover"),false);
 assert.equal(habitatEffect(p,4).cropReady,false);
 assert.equal(habitatEffect(p,5).forage,1);
 assert.equal(habitatEffect(p,11).forage,.1);
 assert.equal(improveHabitat(w,1,"clover"),false);
 assert.equal(improveHabitat(w,0,"brassica"),true);
 assert.equal(habitatEffect(p,5).cropReady,false);
 assert.equal(habitatEffect(p,9).forage,1);
});
test("food favors hunger and grazing without automatic trophy buffs",()=>{
 const w=world(2),p=w.farm.plots[2];improveHabitat(w,2,"clover");
 assert.ok(habitatAttraction(p,5,1,.5,true)>habitatAttraction(p,5,0,.5,true));
 assert.equal(habitatGrazing(p,5,.55),.8300000000000001);
 assert.equal(habitatGrazing(p,5,1),1);
 assert.equal(habitatNutrition(p,5),.018);
 assert.equal(habitatNutrition(p,3),0);
});
test("cover matures gradually and favors cautious daytime rest",()=>{
 const w=world(0),p=w.farm.plots[3];assert.equal(improveHabitat(w,3,"cover"),true);
 assert.equal(habitatRest(p,2,.47),.47);assert.ok(habitatRest(p,3,.47)>.47);
 assert.ok(habitatAttraction(p,3,0,.9,true)>habitatAttraction(p,3,0,.1,true));
 assert.ok(habitatAttraction(p,3,0,.9,true)>habitatAttraction(p,3,0,.9,false));
 assert.equal(improveHabitat(w,3,"clearCover"),true);assert.equal(p.habitat,undefined);
});
test("save roundtrip, removal, invalid plot, future dates and unknown crop",()=>{
 const w=world(7);improveHabitat(w,4,"brassica");improveHabitat(w,4,"cover");
 const p=JSON.parse(JSON.stringify(w)).farm.plots[4];
 assert.ok(validHabitatImprovement(p.habitat,7,4));
 assert.equal(validHabitatImprovement(p.habitat,6,4),false);
 assert.equal(validHabitatImprovement(p.habitat,7,1),false);
 assert.equal(validHabitatImprovement({crop:"unknown",planted:0},7,4),false);
 assert.equal(validHabitatImprovement({planted:0},7,4),false);
 assert.equal(improveHabitat(w,4,"clearCrop"),true);
 assert.deepEqual(w.farm.plots[4].habitat,{cover:7});
 assert.equal(improveHabitat(w,99,"cover"),false);
});

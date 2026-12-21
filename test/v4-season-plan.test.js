import test from "node:test";
import assert from "node:assert/strict";
import {planSeason} from "../src/v4SeasonPlan.js";
test("season advance is forward-only and reaches the correct midseason month",()=>{
 assert.deepEqual(planSeason(6*30+8,"Fall"),{target:"Fall",fromTick:6,toTick:9,seconds:82,months:3});
 assert.equal(planSeason(9*30,"Spring").toTick,15);
 assert.equal(planSeason(10*30,"Winter").toTick,12);
});
test("same season is a no-op unless next occurrence is explicit",()=>{
 assert.equal(planSeason(2*30+5,"Spring").seconds,0);
 assert.equal(planSeason(2*30,"Spring",30,{nextYear:true}).toTick,15);
 assert.equal(planSeason(4*30,"Spring",30,{nextYear:true}).toTick,15);
 assert.equal(planSeason(11*30,"Winter",30,{nextYear:true}).toTick,24);
});
test("every month can select every season without rewinding",()=>{
 const anchors={Spring:3,Summer:6,Fall:9,Winter:0};
 for(let month=0;month<24;month++)for(const target of Object.keys(anchors)){
  const p=planSeason(month*30+5,target);
  assert.ok(p.seconds>=0);
  if(p.seconds)assert.equal(p.toTick%12,anchors[target]);
 }
 assert.equal(planSeason(-1,"Fall"),null);
 assert.equal(planSeason(10,"Autumn"),null);
 assert.equal(planSeason(10,"Fall",0),null);
});

import {fresh,regions,species,restore} from "../src/game.js";
import {habitat,advance,biology,calendar,ohioRate} from "../src/population.js";
test("Ohio ages slowly, then camp processes consecutive seasons without replacing survivors",()=>{
 const s=fresh(), w=habitat(s.freeHunt,7,regions[7],"7".repeat(32));
 const initial=new Map(w.regions[7].Whitetail.map(a=>[a.seed,a.dna]));
 assert.equal(w.bioSeconds,undefined);
 for(let i=0;i<120;i++)advance(w,1,species,undefined,undefined,ohioRate);
 assert.equal(calendar(w).tick,9);
 assert.equal(w.seconds,390);
 assert.deepEqual(restore(JSON.stringify(s)),s);
 for(const target of ["Winter","Spring","Summer","Fall","Winter","Fall"]){
   const plan=planSeason(biology(w),target);
   advance(w,plan.seconds,species);
   assert.equal(calendar(w).tick,plan.toTick);
   assert.deepEqual(restore(JSON.stringify(s)),s);
 }
 const living=w.regions[7].Whitetail;
 assert.ok(living.filter(a=>initial.has(a.seed)).length>35);
 for(const a of living)if(initial.has(a.seed))assert.equal(a.dna,initial.get(a.seed));
 assert.ok(living.some(a=>!initial.has(a.seed)&&a.parents.length===2));
 w.bioSeconds=w.seconds+5;
 assert.throws(()=>restore(JSON.stringify(s)));
});

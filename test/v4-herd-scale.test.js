import test from "node:test";
import assert from "node:assert/strict";
import {fresh,restore,regions} from "../src/game.js";
import {habitat,expandVisitorCensus,herdGoal,populationLimit,visitorCompanions} from "../src/population.js";
import {visitorRigBudget,visitorPoseInterval} from "../src/v4Habitat.js";
test("regional expansion preserves identities and does not refill harvested vacancies on re-entry",()=>{
 const s=fresh(),w=habitat(s.freeHunt,0,regions[0],"a".repeat(32));
 const original=JSON.stringify(w.regions[0].Impala);
 assert.equal(expandVisitorCensus(w,0,regions[0]),true);
 assert.equal(JSON.stringify(w.regions[0].Impala.slice(0,6)),original);
 assert.ok(w.regions[0].Impala.length>=30);
 assert.equal(herdGoal("Wildebeest"),40);assert.equal(populationLimit(0,"Wildebeest",w),80);
 const group=w.regions[0].Impala;group.pop();const count=group.length;
 assert.equal(expandVisitorCensus(w,0,regions[0]),false);assert.equal(group.length,count);
 assert.deepEqual(restore(JSON.stringify(s)).freeHunt.wildlife,w);
 assert.equal(populationLimit(7,"Whitetail",w),88);
});
test("real eligible herds can exceed five while respecting individual identity and capacity",()=>{
 const s=fresh(),w=habitat(s.freeHunt,0,regions[0],"b".repeat(32));expandVisitorCensus(w,0,regions[0]);
 const spec=regions[0].find(x=>x.name==="Impala"),leader=w.regions[0].Impala[0],active=new Set([leader.seed]);
 const companions=visitorCompanions(w,0,spec,leader,active,15,()=>.5);
 assert.ok(companions.length>5&&companions.length<=15);
 assert.equal(new Set(companions.map(x=>x.seed)).size,companions.length);
 assert.ok(companions.every(x=>x.herd===leader.herd&&x.seen===-1));
});
test("mobile rig admission and pose work scale independently without deleting residents",()=>{
 assert.ok(visitorRigBudget(0,false)>5);
 assert.ok(visitorRigBudget(12,false)<visitorRigBudget(0,false));
 assert.ok(visitorRigBudget(18,true)<visitorRigBudget(12,false));
 assert.equal(visitorPoseInterval({distance:45,focused:true}),0);
 assert.equal(visitorPoseInterval({distance:45,urgent:true}),0);
 assert.ok(visitorPoseInterval({distance:45,slow:true})>visitorPoseInterval({distance:20}));
});

test("offscreen pose budget preserves close, focused and urgent animals",()=>{
 const distant={distance:45,scale:1,slow:true};
 assert.ok(visitorPoseInterval({...distant,peripheral:true})>visitorPoseInterval(distant));
 assert.equal(visitorPoseInterval({...distant,peripheral:true,focused:true}),0);
 assert.equal(visitorPoseInterval({...distant,peripheral:true,urgent:true}),0);
 assert.equal(visitorPoseInterval({...distant,distance:8,peripheral:true}),0);
});

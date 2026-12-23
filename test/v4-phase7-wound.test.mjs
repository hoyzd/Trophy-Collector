import test from "node:test";
import assert from "node:assert/strict";
import {fresh,restore,species,regions} from "../src/game.js";
import {habitat,express,calendar,advance,visitor,pendingRegionalRecovery,validWildlife} from "../src/population.js";
import {storeRegionalWound,validRegionalWound,regionalWoundState,regionalRecoveryWindow} from "../src/v4RegionalWound.js";
import {harvestExpansionVerified} from "../src/free.js";
const spec=species.find(s=>s.name==="Mule");
const contact=()=>({zone:"Lungs",path:[0],point:[0,0,0],direction:[1,0,0],contact:[0,0,0]});
function fixture(hp=30,bleed=6){
 const s=fresh(),account=s.freeHunt,w=habitat(account,8,[spec],"e".repeat(32),true,true),r=w.regions[8].Mule[0],tick=calendar(w).tick;
 const actor={spec,record:r,genes:express(w,spec,r,8),root:{position:{x:3,z:-28},rotation:{y:1.2}},bodyVersion:"mule-1",mode:hp===0?"down":"flee",
   settled:hp===0,hp,maxHP:90,bleed,limp:.2,lastDistance:82,impacts:[contact()],zones:["Lungs"]};
 const facts={region:8,site:0,now:w.seconds,ageMonths:tick-r.born,gun:0,originJob:"colorado.private-fixture",hour:7,weather:"Rain"};
 return {s,account,w,r,tick,actor,facts};
}
test("real resident wound snapshot preserves exact pose, phenotype, site and prior shot evidence through restore",()=>{
 const {s,w,r,tick,actor,facts}=fixture();
 assert.equal(storeRegionalWound(actor,facts),true);
 assert.equal(validRegionalWound(r.regionalWound,r,8,w.seconds,tick),true);
 assert.equal(r.regionalWound.genes.seed,r.seed);assert.equal(r.regionalWound.ageMonths,tick-r.born);
 actor.impacts[0].point[0]=9;assert.equal(r.regionalWound.impacts[0].point[0],0);
 assert.equal(r.regionalWound.originJob,facts.originJob);assert.equal(r.regionalWound.weather,"Rain");
 assert.deepEqual(r.regionalWound.position,{x:3,z:-28,yaw:1.2});
 regions.push([spec]);try{
  const loaded=restore(JSON.stringify(s)),world=loaded.freeHunt.wildlife,record=world.regions[8].Mule[0];
  assert.deepEqual(record.regionalWound,r.regionalWound);
  assert.equal(loaded.freeHunt.harvests.length,0);assert.equal(loaded.freeHunt.credits,0);
  const prior=pendingRegionalRecovery(world,8,0,[spec],new Set(),{originJob:facts.originJob,gun:0});
  assert.equal(prior.resident,record);assert.equal(prior.condition.status,"wounded");
  assert.equal(pendingRegionalRecovery(world,8,1,[spec],new Set(),{originJob:facts.originJob,gun:0}),null);
  assert.equal(pendingRegionalRecovery(world,8,0,[spec],new Set(),{originJob:"colorado.other",gun:0}),null);
  assert.equal(pendingRegionalRecovery(world,8,0,[spec],new Set(),{originJob:facts.originJob,gun:1}),null);
  assert.equal(visitor(world,8,spec,0,new Set(),()=>0,a=>a.seed===record.seed,0),undefined);
 }finally{regions.pop();}
});
test("malformed, foreign, future and unowned wound evidence fails closed",()=>{
 const {s,w,r,tick,actor,facts}=fixture();assert.ok(storeRegionalWound(actor,facts));
 const original=structuredClone(r.regionalWound);
 const cases=[{seed:"f".repeat(32)},{region:9},{site:6},{at:w.seconds+1},{ageMonths:10000},{originJob:"texas.other"},{position:{x:99999,z:-20,yaw:0}},
  {genes:{...original.genes,seed:"f".repeat(32)}},{impacts:[]},{gun:65},{shell:"invalid"}];
 for(const patch of cases)assert.equal(validRegionalWound({...original,...patch},r,8,w.seconds,tick),false);
 regions.push([spec]);try{
  r.regionalWound={...original,gun:1};
  assert.throws(()=>restore(JSON.stringify(s)),/Invalid save/);
  r.regionalWound=original;assert.ok(validWildlife(w,regions));
 }finally{regions.pop();}
});
test("downed resident remains recoverable at original site, later expires with no paid report",()=>{
 const {account,w,r,actor,facts}=fixture(0,0);assert.ok(storeRegionalWound(actor,facts));
 const wound=r.regionalWound;
 assert.equal(regionalWoundState(wound,w.seconds+20).status,"down");
 assert.equal(regionalWoundState(wound,w.seconds+regionalRecoveryWindow).status,"expired");
 assert.equal(pendingRegionalRecovery(w,8,0,[spec],new Set()).resident,r);
 const seed=r.seed;advance(w,regionalRecoveryWindow+30,[spec],new Set(),()=>0,1);
 assert.equal(w.regions[8].Mule.some(x=>x.seed===seed),false);
 assert.equal(account.harvests.length,0);assert.equal(account.credits,0);
});
test("recovered saved wound keeps original equipment and exact contacts rather than current selection",()=>{
 const {s,account,w,r,actor,facts}=fixture(0,0);
 assert.ok(storeRegionalWound(actor,facts));
 account.gear[1]=[0,0,0,0];account.gun=1;
 const h={free:true,c:8,gun:1,kit:[],species:[spec],expansionField:{id:"colorado",site:0},started:true};
 const before=w.regions[8].Mule.slice();
 regions.push([spec]);try{
  const fake={...actor,impacts:[{...contact(),point:[2,0,0]}]};
  assert.equal(harvestExpansionVerified(account,h,fake,82,()=>true),null);
  assert.equal(harvestExpansionVerified(account,h,actor,82,()=>false),null);assert.deepEqual(w.regions[8].Mule,before);
  const report=harvestExpansionVerified(account,h,actor,82,()=>true);
  assert.ok(report);assert.equal(report.gun,0);assert.equal(report.genes.seed,r.seed);assert.deepEqual(report.impacts,r.regionalWound.impacts);
  assert.equal(w.regions[8].Mule.includes(r),false);
  const loaded=restore(JSON.stringify(s));assert.deepEqual(loaded.freeHunt.harvests,[report]);assert.equal(loaded.freeHunt.wildlife.regions[8].Mule.some(a=>a.seed===r.seed),false);
 }finally{regions.pop();}
});
test("required expansion recovery records exact original individual, job, age, fractional range and conditions atomically",()=>{
 const {s,account,w,r,tick,actor,facts}=fixture(0,0);
 actor.lastDistance=81.51;assert.ok(storeRegionalWound(actor,facts));
 const h={free:true,c:8,gun:0,kit:[],species:[spec],expansionField:{id:"colorado",site:0},requiredExpansionJob:facts.originJob,started:true};
 const initial=structuredClone(s);regions.push([spec]);
 try{
  assert.equal(harvestExpansionVerified(account,h,actor,82.49,()=>true),null);
  assert.equal(harvestExpansionVerified(account,h,actor,81.51,()=>false),null);
  assert.deepEqual(s,initial);assert.equal(actor.paid,undefined);
  const report=harvestExpansionVerified(account,h,actor,81.51,()=>true);
  assert.ok(report);assert.equal(report.distance,82);
  assert.deepEqual(report.requiredFieldEvidence,{version:1,region:8,site:0,animalId:r.seed,born:r.born,ageMonths:tick-r.born,distanceM:81.51,observedAtTick:tick,jobId:facts.originJob});
  assert.deepEqual(report.requiredFieldConditions,{hour:7,weather:"Rain"});
  assert.deepEqual(restore(JSON.stringify(s)).freeHunt.harvests[0],report);
  for(const patch of [{animalId:"f".repeat(32)},{born:r.born+1},{ageMonths:tick-r.born+1},{site:5},{jobId:"texas.fake"},{distanceM:83.01}]){
   const forged=structuredClone(s);Object.assign(forged.freeHunt.harvests[0].requiredFieldEvidence,patch);
   assert.throws(()=>restore(JSON.stringify(forged)),/Invalid save/);
  }
  const forged=structuredClone(s);forged.freeHunt.harvests[0].requiredFieldConditions.hour=25;
  assert.throws(()=>restore(JSON.stringify(forged)),/Invalid save/);
  assert.equal(harvestExpansionVerified(account,h,actor,81.51,()=>true),null);
 }finally{regions.pop();}
});

test("optional settled field pose survives legacy save schema without altering the actual contact or paying harvest", async()=>{
 const T=await import("../vendor/three.module.min.js");
 const {captureSettledPose,restoreSettledPose}=await import("../src/v4SettledPose.js");
 const {s,w,r,actor,facts}=fixture(0,0);
 actor.root=new T.Group();actor.root.position.set(3,1.8,-28);actor.root.rotation.set(-1.53,1.2,.01,"YXZ");
 const spine=new T.Bone();spine.name="Spine";actor.root.add(spine);
 const replay=structuredClone(actor.impacts);
 assert.ok(storeRegionalWound(actor,facts));const wound=r.regionalWound;
 assert.deepEqual(wound.settledPose,captureSettledPose(actor));assert.deepEqual(wound.impacts,replay);
 assert.equal(validRegionalWound({...wound,hp:1,downAt:undefined},r,8,w.seconds),false);
 regions.push([spec]);try{
  const loaded=restore(JSON.stringify(s));assert.deepEqual(loaded.freeHunt.wildlife.regions[8].Mule[0].regionalWound,wound);
  assert.equal(loaded.freeHunt.harvests.length,0);
  const saved=loaded.freeHunt.wildlife.regions[8].Mule[0].regionalWound;
  actor.root.rotation.set(0,0,0);actor.root.position.y=0;actor.settled=false;
  assert.ok(restoreSettledPose(actor,saved.settledPose,saved.position));assert.deepEqual(captureSettledPose(actor),wound.settledPose);
  assert.ok(storeRegionalWound(actor,facts));
  delete r.regionalWound.settledPose;assert.ok(restore(JSON.stringify(s))); // old saves remain valid
 }finally{regions.pop();}
});

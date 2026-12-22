import test from "node:test";
import assert from "node:assert/strict";
import {species} from "../src/game.js";
import {socialCompanion,visitorCompanions,socialLeader} from "../src/population.js";
import {Vector3} from "../vendor/three.module.min.js";
import {visitorSocialGoal} from "../src/v4WildlifeFoundation.js";
const spec=name=>species.find(s=>s.name===name);
const record=(id,sex,age,herd=0,parents=[])=>({seed:id.repeat(32),sex,born:120-age,herd,parents,seen:119});
test("mature deer form bachelor groups outside the rut, not mixed adult groups",()=>{
 const buck=record("a","Male",72),peer=record("b","Male",48),doe=record("c","Female",48),fawn=record("d","Male",6);
 for(const name of ["Whitetail","Mule","Elk","Moose"]){
  const s=spec(name);
  if(s.type!=="deer")continue;
  assert.equal(socialCompanion(s,buck,peer,120,5),true);
  assert.equal(socialCompanion(s,buck,peer,120,9),false);
  assert.equal(socialCompanion(s,buck,doe,120,5),false);
  assert.equal(socialCompanion(s,doe,buck,120,5),false);
  assert.equal(socialCompanion(s,buck,fawn,120,5),false);
 }
});
test("mother and juvenile stay together even with separate herd indices",()=>{
 const dam=record("a","Female",48,0),young=record("b","Male",8,2,[dam.seed,"c".repeat(32)]);
 assert.ok(socialCompanion(spec("Whitetail"),dam,young,120,5));
 assert.ok(socialCompanion(spec("Whitetail"),young,dam,120,5));
 assert.ok(socialCompanion(spec("Bushpig"),dam,young,120,5));
 assert.equal(socialCompanion(spec("Okapi"),dam,young,120,5),false);
});
test("bushpig companions are actual resident family members, not solitary adult boars",()=>{
 const s=spec("Bushpig"),dam=record("a","Female",48),young=record("b","Male",8,0,[dam.seed,"c".repeat(32)]),boar=record("c","Male",48),peer=record("d","Female",36);
 const w={seconds:3600,regions:{4:{Bushpig:[dam,young,boar,peer]}},visitorCensus:{4:1}};
 const choices=visitorCompanions(w,4,s,dam,new Set(),3,()=>.5);
 assert.ok(choices.includes(young));
 assert.ok(!choices.includes(boar));
 assert.ok(choices.every(r=>w.regions[4].Bushpig.includes(r)));
 assert.deepEqual(visitorCompanions(w,4,s,boar,new Set(),3,()=>.5),[]);
});

test("juvenile follows its actual mother before nearer unrelated companions",()=>{
 const s=spec("Whitetail"),dam=record("a","Female",48,0),young=record("b","Male",8,0,[dam.seed,"c".repeat(32)]),peer=record("d","Female",36);
 const actor=(record,x,mode="walk")=>({spec:s,record,mode,root:{position:new Vector3(x,0,-20)}});
 const a=actor(young,0),m=actor(dam,10),b=actor(peer,3);
 assert.deepEqual(socialLeader(a,[a,m,b],120,5),{x:10,z:-20,family:true});
 m.mode="flee";
 assert.deepEqual(socialLeader(a,[a,m,b],120,5),{x:3,z:-20,family:false});
 b.departing=true;
 assert.equal(socialLeader(a,[a,m,b],120,5),null);
});
test("social destinations preserve space, reject water and choose an alternate flank",()=>{
 const p={x:0,z:-20},g={x:8,z:-20,family:true},habitat={half:20,far:40};
 const goal=visitorSocialGoal(p,g,habitat,()=>true,()=>false);
 assert.ok(Math.abs(Math.hypot(goal.x-g.x,goal.z-g.z)-1.6)<1e-8);
 const alternative=visitorSocialGoal(p,g,habitat,(x,z)=>Math.abs(z+20)>.1,()=>false);
 assert.ok(alternative&&Math.abs(alternative.z+20)>.1);
 assert.equal(visitorSocialGoal(p,g,habitat,()=>true,()=>true),null);
 assert.equal(visitorSocialGoal(p,{x:1,z:-20},habitat,()=>true,()=>false),null);
});

test("moving social targets produce new spaced goals and close companions need no correction",()=>{
 const p={x:0,z:-20},h={half:40,far:60},clear=()=>true,water=()=>false;
 const first=visitorSocialGoal(p,{x:8,z:-20,family:true},h,clear,water);
 const next=visitorSocialGoal(p,{x:12,z:-25,family:true},h,clear,water);
 assert.ok(Math.hypot(first.x-next.x,first.z-next.z)>3);
 assert.ok(Math.abs(Math.hypot(next.x-12,next.z+25)-1.6)<1e-8);
 assert.equal(visitorSocialGoal(p,{x:2,z:-20,family:true},h,clear,water),null);
});

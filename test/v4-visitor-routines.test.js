import test from "node:test";
import assert from "node:assert/strict";
import {visitorDecision,weatherHabitat,visitorVector,visitorResourceGoal,visitorShelterGoal,visitorRouteDuration,visitorArrival} from "../src/v4WildlifeFoundation.js";
const base={seed:"a".repeat(32),position:{x:0,z:-16},type:"deer",at:100,lastMeal:90,lastDrink:0,lastRest:90};
test("thirst uses actual water and never drinks on dry ground",()=>{
 const water=(x,z)=>z<-17;
 const v=visitorDecision({...base,water});assert.equal(v.mode,"walk");assert.ok(water(v.goal.x,v.goal.z));
 assert.equal(visitorDecision({...base,position:{x:0,z:-19},water}).mode,"drink");
 assert.notEqual(visitorDecision(base).mode,"drink");
});
test("individual visitor choices are deterministic, bounded and respect obstacles",()=>{
 const input={...base,lastDrink:99,obstacles:[{x:3,z:-16,r:2,tree:true}]};
 const choices=Array.from({length:30},(_,step)=>visitorDecision({...input,step}));
 assert.deepEqual(choices,Array.from({length:30},(_,step)=>visitorDecision({...input,step})));
 assert.ok(choices.some(v=>v.goal));assert.ok(new Set(choices.filter(v=>v.goal).map(v=>JSON.stringify(v.goal))).size>2);
 for(const {goal} of choices)if(goal){assert.ok(Math.abs(goal.x)<=15&&goal.z>=-27&&goal.z<=-10);assert.ok(Math.hypot(goal.x-3,goal.z+16)>=2.8);}
});
test("wet Ohio weather favors shelter and clear weather keeps baseline",()=>{
 assert.equal(weatherHabitat({weather:"Clear"},{field:true}),1);
 assert.ok(weatherHabitat({precipitation:"Rain"},{wooded:true})>1);
 assert.ok(weatherHabitat({precipitation:"Snow"},{field:true})<1);
});
test("visitor heading moves into depth and can travel straight forward or back",()=>{
 const p={x:2,z:-16};
 assert.deepEqual(visitorVector(p,{x:2,z:-22}),{x:0,z:-1});
 assert.deepEqual(visitorVector(p,{x:2,z:-12}),{x:0,z:1});
 assert.equal(visitorVector(p,p),null);
 const v=visitorVector(p,{x:5,z:-20});assert.ok(Math.abs(v.x-.6)<1e-9&&Math.abs(v.z+.8)<1e-9);
});

test("severe thirst searches beyond the ordinary roaming radius for real water",()=>{
 const habitat={half:45,far:65},water=(x,z)=>z<=-35;
 const input={...base,habitat,water};
 const result=visitorDecision(input);
 assert.equal(result.mode,"walk");
 assert.ok(water(result.goal.x,result.goal.z));
 assert.deepEqual(result,visitorDecision(input));
});
test("resource search is bounded and rejects blocked or nonexistent goals",()=>{
 const p={x:0,z:-16},habitat={half:45,far:65},water=(x,z)=>z<=-35;
 const goal=visitorResourceGoal(p,habitat,()=>true,water);
 assert.ok(water(goal.x,goal.z));
 assert.equal(visitorResourceGoal(p,habitat,()=>false,water),null);
 assert.equal(visitorResourceGoal(p,{half:15,far:27},()=>true,water),null);
 assert.equal(visitorResourceGoal(p,habitat,()=>true,()=>false),null);
});
test("fatigued visitor can seek distant dry shelter before bedding",()=>{
 const tree={x:0,z:-36,r:1,tree:true};
 const input={...base,lastDrink:100,lastMeal:100,lastRest:0,habitat:{half:45,far:65},obstacles:[tree]};
 const result=visitorDecision(input);
 assert.equal(result.mode,"walk");
 const d=Math.hypot(result.goal.x-tree.x,result.goal.z-tree.z);
 assert.ok(d>=tree.r+.8&&d<4);
 const arrived=visitorDecision({...input,position:result.goal});
 assert.equal(arrived.mode,"rest");
 assert.ok(arrived.duration>=14);
});

test("narrow tree shelter annulus is sampled directly and blocked cover rejected",()=>{
 const position={x:0,z:-16},habitat={half:45,far:65},tree={x:0,z:-36,r:1,tree:true};
 const d=(x,z)=>Math.hypot(x-tree.x,z-tree.z),clear=(x,z)=>d(x,z)>=1.8,shelter=(x,z)=>d(x,z)<4;
 const goal=visitorShelterGoal(position,habitat,[tree],clear,shelter);
 assert.ok(goal&&clear(goal.x,goal.z)&&shelter(goal.x,goal.z));
 assert.equal(visitorShelterGoal(position,habitat,[tree],()=>false,shelter),null);
 assert.equal(visitorShelterGoal(position,{half:15,far:27},[tree],clear,shelter),null);
});

test("distant resource trips have time to travel at actual species walking speed",()=>{
 const input={...base,habitat:{half:45,far:65},water:(x,z)=>z<=-35,walkSpeed:.5};
 const result=visitorDecision(input),distance=Math.hypot(result.goal.x-input.position.x,result.goal.z-input.position.z);
 assert.equal(result.purpose,"water");
 assert.ok(result.duration>=distance/input.walkSpeed);
 assert.ok(result.duration<=90);
 assert.equal(visitorRouteDuration(input.position,result.goal,0,6),6);
 assert.equal(visitorRouteDuration(input.position,result.goal,.01,6),90);
});
test("resource arrivals require real water or shelter until close enough to replan",()=>{
 const goal={x:0,z:-36},water=(x,z)=>z<=-36;
 assert.equal(visitorArrival({x:0,z:-35.5},goal,"water",water,[]),false);
 assert.equal(visitorArrival(goal,goal,"water",water,[]),true);
 assert.equal(visitorArrival({x:0,z:-36.1},goal,"water",water,[]),true);
 assert.equal(visitorArrival({x:0,z:-36.8},goal,"water",water,[]),false);
 const tree={x:0,z:-40,r:1,tree:true},dry=()=>false,shelter={x:0,z:-36.2};
 assert.equal(visitorArrival({x:0,z:-35.7},shelter,"shelter",dry,[tree]),false);
 assert.equal(visitorArrival(shelter,shelter,"shelter",dry,[tree]),true);
 assert.equal(visitorArrival({x:0,z:-35.7},shelter,undefined,dry,[]),true);
});

import {visitorActivityExpiry} from "../src/v4WildlifeFoundation.js";
test("purposeful trips and sustained activities get bounded completion time",()=>{
 const expire=(choice,at=90,expires=100)=>visitorActivityExpiry(expires,100,at,choice);
 assert.equal(expire({mode:"walk",purpose:"water",duration:28}),120);
 assert.equal(expire({mode:"walk",purpose:"shelter",duration:28}),120);
 assert.equal(expire({mode:"walk",purpose:"family",duration:28}),120);
 assert.equal(expire({mode:"rest",duration:30}),122);
 assert.equal(expire({mode:"drink",duration:14}),106);
 assert.equal(expire({mode:"graze",duration:14}),106);
 assert.equal(expire({mode:"watch",duration:30}),100);
 assert.equal(expire({mode:"walk",purpose:"group",duration:30}),100);
 assert.equal(expire({mode:"walk",purpose:"water",duration:90},150,155),160);
 assert.equal(expire({mode:"rest",duration:30},160,160),160);
 assert.equal(expire({mode:"rest",duration:NaN}),100);
 assert.equal(visitorActivityExpiry(Infinity,Infinity,90,{mode:"rest",duration:20}),Infinity);
});

test("moderate fatigue seeks real dry shelter in severe weather or the resting phase",()=>{
 const tree={x:0,z:-36,r:1,tree:true},input={...base,lastDrink:100,lastMeal:100,lastRest:74,habitat:{half:45,far:65},obstacles:[tree]};
 for(const sky of [{phase:"Day",shelter:.85},{night:true,phase:"Night"}]){
  const route=visitorDecision({...input,sky});
  assert.equal(route.purpose,"shelter");
  const d=Math.hypot(route.goal.x-tree.x,route.goal.z-tree.z);
  assert.ok(d>=tree.r+.8&&d<4);
  assert.equal(visitorDecision({...input,position:route.goal,sky}).mode,"rest");
  assert.deepEqual(route,visitorDecision({...input,sky}));
 }
 assert.notEqual(visitorDecision({...input,sky:{phase:"Day",shelter:0}}).purpose,"shelter");
});
test("wet ground below a canopy cannot count as dry bedding",()=>{
 const tree={x:2,z:-16,r:.3,tree:true},input={...base,lastDrink:100,lastMeal:100,lastRest:74,obstacles:[tree],sky:{shelter:.85},water:x=>x<=.1};
 const route=visitorDecision(input);
 assert.equal(route.purpose,"shelter");
 assert.ok(!input.water(route.goal.x,route.goal.z));
 assert.equal(visitorDecision({...input,position:route.goal}).mode,"rest");
 assert.notEqual(visitorDecision({...input,water:()=>true}).mode,"rest");
});

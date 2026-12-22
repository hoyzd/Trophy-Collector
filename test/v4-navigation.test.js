import test from "node:test";
import assert from "node:assert/strict";
import {ohioNavigationSpace,planNavigation,navigationSegmentClear,navigationLength,navigationPosition} from "../src/v4Navigation.js";
const space={bounds:{minX:-20,maxX:20,minZ:-40,maxZ:-5},obstacles:[{x:0,z:-22,r:5}]};
const a={x:-12,z:-22},b={x:12,z:-22};
test("two-dimensional routes detour around solid cover and retain exact endpoints",()=>{
 const route=planNavigation(a,b,space);
 assert.ok(route&&route.length>=3);
 assert.deepEqual(route[0],a);assert.deepEqual(route.at(-1),b);
 assert.deepEqual(route,planNavigation(a,b,space));
 assert.ok(navigationLength(route)>24);
 for(let i=1;i<route.length;i++)assert.ok(navigationSegmentClear(route[i-1],route[i],space));
});
test("no route crosses an unbroken water barrier or escapes the search budget",()=>{
 const flooded={...space,water:(x,z)=>Math.abs(x)<2};
 assert.equal(planNavigation(a,b,flooded),null);
 assert.equal(planNavigation(a,b,space,{budget:1}),null);
 assert.equal(planNavigation(a,{x:0,z:-22},space),null);
});
test("Ohio planner navigates actual grove depths rather than fixed crossing strips",()=>{
 const terrain=ohioNavigationSpace(2),start={x:0,z:-35},goal={x:0,z:-82};
 assert.ok(!navigationSegmentClear({x:-20,z:-51},{x:0,z:-51},terrain));
 const route=planNavigation(start,goal,terrain);
 assert.ok(route);
 for(let i=1;i<route.length;i++)assert.ok(navigationSegmentClear(route[i-1],route[i],terrain));
 const detour=planNavigation({x:-22,z:-51},{x:1,z:-51},terrain);
 assert.ok(detour&&detour.length>2);
 assert.ok(detour.some(p=>Math.abs(p.z+51)>5));
});
test("saved path positions are deterministic at any clock and do not jump at waypoints",()=>{
 const path=planNavigation(a,b,space),length=navigationLength(path);
 const copy=JSON.parse(JSON.stringify(path));
 for(let t=0;t<=length;t+=.13){
  assert.deepEqual(navigationPosition(path,t),navigationPosition(copy,t));
  const p=navigationPosition(path,t),q=navigationPosition(path,t+.01);
  assert.ok(Math.hypot(p.x-q.x,p.z-q.z)<=.010001);
 }
 assert.deepEqual(navigationPosition(path,length+10),{...b,yaw:navigationPosition(path,length+10).yaw,done:true});
});

test("world-space monotonic sampling is independent of movement direction",async()=>{
 const {navigationAtX}=await import("../src/v4Navigation.js");
 const path=[{x:-10,z:-20},{x:0,z:-23},{x:10,z:-21}];
 assert.equal(navigationAtX(path,-5).z,-21.5);
 assert.equal(navigationAtX(path,5).z,-22);
 assert.equal(navigationAtX(path,0).z,-23);
});

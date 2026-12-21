import test from "node:test";
import assert from "node:assert/strict";
import {visitorPathClear,visitorHeading,visitorEntry,visitorHabitat} from "../src/v4Habitat.js";
test("visitor movement checks the entire segment and allows recovery from overlap",()=>{
 const o=[{x:0,z:0,r:1}];
 assert.equal(visitorPathClear({x:-2,z:0},{x:2,z:0},o),false);
 assert.equal(visitorPathClear({x:-2,z:2},{x:2,z:2},o),true);
 assert.equal(visitorPathClear({x:.5,z:0},{x:2,z:0},o),true);
 assert.equal(visitorPathClear({x:.5,z:0},{x:.2,z:0},o),false);
});
test("visitor routes detour around blocking props without teleporting",()=>{
 const p={x:0,z:0},goal={x:6,z:0},o=[{x:1.8,z:0,r:.7}];
 assert.equal(visitorHeading(p,goal,[]),0);
 const angle=visitorHeading(p,goal,o);
 assert.ok(Number.isFinite(angle)&&Math.abs(angle)>.01);
 assert.ok(visitorPathClear(p,{x:Math.cos(angle)*2.4,z:-Math.sin(angle)*2.4},o));
 assert.equal(visitorHeading(p,p,o),null);
});
test("fully occupied entry space produces no arrival instead of invalid fallback",()=>{
 for(let i=0;i<7;i++)assert.equal(visitorEntry(visitorHabitat(i),()=>.5,()=>false),null);
});

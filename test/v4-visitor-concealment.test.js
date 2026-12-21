import test from "node:test";
import assert from "node:assert/strict";
import {visitorHabitat,visitorOutsideView,concealedVisitorEntry,visitorExit,visitorCanDepart} from "../src/v4Habitat.js";
const view={x:0,z:0,yaw:0,fov:43,aspect:2};
test("concealment respects current pan, zoom and angular body width",()=>{
 assert.equal(visitorOutsideView({x:0,z:-30},view),false);
 assert.equal(visitorOutsideView({x:24,z:-14},view),true);
 const yaw=Math.atan2(-24,14);
 assert.equal(visitorOutsideView({x:24,z:-14},{...view,yaw}),false);
 // At x=5 the conservative body-width and safety margin still overlap the view.
 assert.equal(visitorOutsideView({x:5,z:-30},{...view,fov:4}),false);
 assert.equal(visitorOutsideView({x:7,z:-30},{...view,fov:4}),true);
 assert.equal(visitorOutsideView({x:0,z:-.5},view),false);
});
test("arrivals do not fall back to a visible or blocked position",()=>{
 const p=visitorHabitat(0);
 assert.equal(concealedVisitorEntry(p,()=>.5,()=>true,()=>false),null);
 assert.equal(concealedVisitorEntry(p,()=>.5,()=>false,()=>true),null);
 const entry=concealedVisitorEntry(p,()=>.5,()=>true,(x,z)=>x>0&&Math.abs(x)>=p.half-1);
 assert.ok(entry&&entry.x>0);
});
test("departing residents must reach the boundary and be concealed",()=>{
 const profile=visitorHabitat(0),p={x:0,z:-30};
 const exit=visitorExit(profile,p,x=>x>0);
 assert.ok(exit.x>profile.half);
 assert.equal(visitorCanDepart(profile,p,()=>true),false);
 assert.equal(visitorCanDepart(profile,exit,()=>false),false);
 assert.equal(visitorCanDepart(profile,exit,()=>true),true);
});

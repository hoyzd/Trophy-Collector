import test from "node:test";
import assert from "node:assert/strict";
import {bowState,startDraw,updateBow,cancelDraw,releaseBow,bowStability,spawnArrow,stepArrow} from "../src/v4Bow.js";
test("draw and cancel preserve ammunition until a valid release",()=>{
 const a=bowState(2),b=startDraw(a);
 assert.equal(cancelDraw(b).arrows,2);
 assert.equal(releaseBow(updateBow(b,.1)).shot,null);
 const ready=updateBow(b,1);
 const shot=releaseBow(ready);
 assert.equal(shot.state.arrows,1);assert.equal(shot.shot.strength,1);
 assert.equal(startDraw(shot.state),null);
 assert.equal(updateBow(shot.state,1).mode,"idle");
});
test("overholding lowers stability and safely cancels without firing",()=>{
 const full=updateBow(startDraw(bowState()),1);
 const tired=updateBow(full,3.2);assert.equal(bowStability(tired)<bowStability(full),true);
 const rest=updateBow(tired,3);assert.equal(rest.mode,"idle");assert.equal(rest.arrows,5);
});
test("virtual arrow uses swept collision and stops at first contact",()=>{
 const a=spawnArrow([0,0,0],[0,0,-1],{strength:1});
 let calls=0;
 const result=stepArrow(a,.2,()=>++calls===3?{zone:"game-target"}:null);
 assert.equal(result.contact.zone,"game-target");assert.equal(result.arrow.active,false);
 assert.equal(calls,3);assert.equal(a.age,0);
});

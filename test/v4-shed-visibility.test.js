import test from "node:test";
import assert from "node:assert/strict";
import {shedProof,selectVisibleShed} from "../src/v4ShedProof.js";
test("select only front-facing, finite, clear shed positions",()=>{
 const entries=[["behind",{x:0,y:0,z:-2}],["occluded",{x:.03,y:0,z:0}],["clear",{x:.2,y:0,z:.5}],["invalid",{x:NaN,y:0,z:0}]];
 assert.equal(selectVisibleShed(entries,x=>x,x=>x.x!==.03),"clear");
 assert.equal(selectVisibleShed(entries,x=>x,()=>false),null);
});
test("malformed archive rows and wrong locations do not certify a shed",()=>{
 const item={genes:{seed:"buck"},species:"Whitetail",side:1,season:2,c:7,site:1};
 const context={sessionId:"s",region:7,site:1};
 assert.equal(shedProof({sheds:[null,{...item,date:-1}]},item,context),null);
 assert.equal(shedProof({sheds:[{...item,date:1}]},item,{...context,site:2}),null);
 assert.equal(shedProof({sheds:[{...item,date:1}]},item,context).evidenceId,"shed/buck/2/1");
});

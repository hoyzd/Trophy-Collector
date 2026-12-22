import test from "node:test";
import assert from "node:assert/strict";
import {Vector3} from "../vendor/three.module.min.js";
import {integrateHinge,terrainImpulse,trunkContact} from "../src/buck/ragdoll.js";
test("passive hinges remain bounded under extreme gravity and contact torques",()=>{
 const j={angle:0,v:0,min:-1.4,max:.8,damping:4};
 for(let i=0;i<900;i++){
  integrateHinge(j,i<450?200:-200);
  assert.ok(j.angle>=j.min&&j.angle<=j.max&&Number.isFinite(j.v));
 }
 assert.equal(j.angle,j.min);
});
test("terrain impulse removes downward momentum and dissipates tangential energy",()=>{
 const before=new Vector3(2,-3,1),after=terrainImpulse(before,new Vector3(0,1,0));
 assert.ok(after.y>=0&&after.length()<before.length());
 const slope=new Vector3(-.25,1,0).normalize(),onSlope=terrainImpulse(before,slope);
 assert.ok(onSlope.dot(slope)>=0&&onSlope.length()<before.length());
 assert.deepEqual(terrainImpulse(new Vector3(1,2,0),new Vector3(0,1,0)).toArray(),[1,2,0]);
});

test("solid trunk contact is radial and height bounded",()=>{
 const o={x:1,z:2,r:.25,h:4},height=()=>0;
 const hit=trunkContact(new Vector3(.9,.6,2),o,height);
 assert.ok(hit&&hit.normal.x<-.99&&hit.depth>.1);
 assert.equal(trunkContact(new Vector3(.4,.6,2),o,height),null);
 assert.equal(trunkContact(new Vector3(.9,4.1,2),o,height),null);
});

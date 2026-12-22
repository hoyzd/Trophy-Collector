import test from "node:test";
import assert from "node:assert/strict";
import * as T from "../vendor/three.module.min.js";
import {limb} from "../src/rig.js";
function makeLimb(name,first,second){
 const h=new T.Object3D(),k=new T.Object3D(),f=new T.Object3D();
 h.name=name;k.name=name+"Knee";f.name=name+"Foot";k.position.set(...first);f.position.set(...second);
 h.add(k);k.add(f);
 return {joint:n=>[h,k,f].find(b=>b.name===n),h,k,f};
}
test("staged original limb solve preserves authored neutral bend rather than reversing hind junction",()=>{
 for(const [name,a,b] of [
  ["HindL",[-.095,-.332,-.013],[.079,-.356,.001]],
  ["ForeL",[-.006,-.335,-.008],[.03,-.353,.001]],
  ["HindR",[.013,-.067,-.002],[.033,-.054,-.001]]
 ]){
  const rig=makeLimb(name,a,b);limb(rig.joint,name,{bendFromRest:true}).solve(.3,0,0,0,.6,.06);
  assert.ok(Math.abs(rig.h.rotation.z)<.008,name);
  assert.ok(Math.abs(rig.k.rotation.z)<.008,name);
  assert.ok(Math.abs(rig.f.rotation.z)<.008,name);
 }
});
test("legacy neutral bend convention remains the default for existing rigs",()=>{
 const name="HindL",a=[-.095,-.332,0],b=[.079,-.356,0],rig=makeLimb(name,a,b);
 const hip=Math.atan2(a[0],-a[1]),shin=Math.atan2(b[0],-b[1]),A=Math.hypot(...a),B=Math.hypot(...b),r=Math.hypot(a[0]+b[0],a[1]+b[1]);
 const bend=-Math.acos((r*r-A*A-B*B)/(2*A*B));
 const turn=Math.atan2(a[0]+b[0],-(a[1]+b[1]))-Math.atan2(B*Math.sin(bend),A+B*Math.cos(bend));
 limb(rig.joint,name).solve(.3,0,0,0,.6,.06);
 assert.ok(Math.abs(rig.h.rotation.z-(turn-hip))<1e-8);
 assert.ok(Math.abs(rig.k.rotation.z-(bend-shin+hip))<1e-8);
 assert.ok(Math.abs(rig.f.rotation.z-(shin-turn-bend))<1e-8);
});

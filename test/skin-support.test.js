import test from "node:test";
import assert from "node:assert/strict";
import * as T from "../vendor/three.module.min.js";
import {skinSupport} from "../src/skinSupport.js";

test("grounding visits every original surface point after each world and joint change",()=>{
 const geo=new T.BufferGeometry();
 geo.setAttribute("position",new T.Float32BufferAttribute([.2,.3,.4, .7,.6,.1, -.2,.1,-.1, 1.2,-.24,-.5],3));
 geo.setAttribute("skinIndex",new T.Uint8BufferAttribute([0,1,2,3, 3,2,1,0, 1,2,3,0, 2,1,0,3],4));
 geo.setAttribute("skinWeight",new T.Float32BufferAttribute([1,0,0,0, .6,.4,0,0, .3,0,.5,.2, .05,.15,.3,.5],4));
 const bones=Array.from({length:4},()=>new T.Bone());
 const mesh=new T.SkinnedMesh(geo);
 mesh.add(bones[0]);
 for(let i=1;i<bones.length;i++){
  bones[i-1].add(bones[i]);
  bones[i].position.set(.1,.02*i,.1*i);
 }
 mesh.position.set(.45,.2,-3);
 mesh.rotation.y=.4;
 mesh.scale.set(1.05,.97,1.23);
 mesh.bind(new T.Skeleton(bones));
 const support=skinSupport(mesh);
 for(let k=0;k<48;k++){
  mesh.position.x=k-20;
  mesh.rotation.set(.13*Math.sin(k),k*.22,-.15);
  bones.forEach((b,i)=>b.rotation.set(i*.04,.3*Math.cos(i*k),.08*k));
  mesh.updateMatrixWorld(true);
  const expected=Array.from({length:4},(_,i)=>mesh.getVertexPosition(i,new T.Vector3()).applyMatrix4(mesh.matrixWorld));
  const height=(x,z)=>.4*Math.sin(x+z)+.1*z;
  let calls=0;
  const min=support((x,z)=>{
   const point=expected[calls++];
   assert.ok(Math.abs(point.x-x)<1e-10 && Math.abs(point.z-z)<1e-10);
   return height(x,z);
  });
  assert.equal(calls,expected.length);
  assert.ok(Math.abs(min-Math.min(...expected.map(p=>p.y-height(p.x,p.z))))<1e-10);
 }
});

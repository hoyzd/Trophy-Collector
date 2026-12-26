import test from "node:test";
import assert from "node:assert/strict";
import {buildPronghornEye} from "./pronghorn-eye-study.mjs";
const input={center:[0,0,0],forward:[0,0,1],up:[0,1,0]};
test("eye and eyelid are finite, indexed, and consistently nondegenerate",()=>{
 const eye=buildPronghornEye(input);
 for(const m of [eye.globe,eye.lid]){
  assert.equal(m.positions.length,m.colors.length);
  assert(m.positions.every(Number.isFinite));
  assert(m.colors.every(x=>x>=0&&x<=1));
  assert(m.indices.every(i=>i>=0&&i<m.positions.length/3));
  for(let j=0;j<m.indices.length;j+=3){
   const [a,b,c]=m.indices.slice(j,j+3).map(i=>m.positions.slice(3*i,3*i+3));
   const u=b.map((x,i)=>x-a[i]),v=c.map((x,i)=>x-a[i]);
   assert(Math.hypot(u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0])>1e-10);
  }
 }
});
test("mirrored side faces outward; albino pigment changes without topology change",()=>{
 const a=buildPronghornEye(input),b=buildPronghornEye({...input,center:[1,2,3],forward:[0,0,-1],albino:true});
 assert(b.globe.positions[2]<3);
 assert.deepEqual(a.globe.indices,b.globe.indices);
 assert.notDeepEqual(a.globe.colors,b.globe.colors);
});
test("invalid or parallel landmark axes fail closed",()=>{
 assert.throws(()=>buildPronghornEye({...input,up:[0,0,1]}));
 assert.throws(()=>buildPronghornEye({...input,width:-1}));
});

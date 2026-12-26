import test from "node:test";
import assert from "node:assert/strict";
import {buildSheathSurface} from "./pronghorn-sheath-study.mjs";
const horn={kind:"Horn",radius:2,path:Array.from({length:49},(_,i)=>{const t=i/48;return [-10*t*t,40*t,6*t]})};
test("sheath remains closed and retains the exact measured arc",()=>{
 const m=buildSheathSurface(horn),edges=new Map();
 assert.deepEqual(m.centerline,horn.path);
 assert.equal(m.length,horn.path.slice(1).reduce((s,p,i)=>s+Math.hypot(...p.map((x,k)=>x-horn.path[i][k])),0));
 assert(m.positions.every(Number.isFinite));
 for(let j=0;j<m.indices.length;j+=3){
  const tri=m.indices.slice(j,j+3);
  assert(tri.every(i=>i>=0&&i<m.positions.length/3));
  const [a,b,c]=tri.map(i=>m.positions.slice(i*3,i*3+3));
  const u=b.map((x,i)=>x-a[i]),v=c.map((x,i)=>x-a[i]);
  assert(Math.hypot(u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0])>1e-9);
  for(let k=0;k<3;k++){const key=[tri[k],tri[(k+1)%3]].sort((a,b)=>a-b).join(":");edges.set(key,(edges.get(key)||0)+1)}
 }
 assert([...edges.values()].every(v=>v===2));
});
test("prong seats on supplied centerline and converges to rounded tip",()=>{
 const root=horn.path[24],prong={kind:"Prong",radius:1.2,path:[root,root.map((x,i)=>x+[3,1,.3][i]),root.map((x,i)=>x+[6,2,1][i])]};
 const m=buildSheathSurface(prong);
 assert.deepEqual(m.stations[0].center,root);
 assert(m.stations.at(-1).radius<m.stations[0].radius*.05);
});
test("duplicate stations and invalid radii are rejected",()=>{
 assert.throws(()=>buildSheathSurface({...horn,path:[[0,0,0],[0,0,0],[0,1,0]]}));
 assert.throws(()=>buildSheathSurface({...horn,radius:0}));
});

import test from 'node:test';
import assert from 'node:assert/strict';
import {buildPronghornEye} from './pronghorn-eye-study.mjs';
const input={center:[0,0,0],forward:[0,0,1],up:[0,1,0]};
for(const [label,config] of Object.entries({adult:input,juvenile:{...input,width:.024,height:.017,depth:.006},mirrored:{...input,center:[1,2,3],forward:[0,0,-1]},albino:{...input,albino:true,coatColor:[.82,.78,.72]},rotated:{...input,forward:[1,2,3],up:[0,1,0]}})){
 test(`${label}: coincident aperture, coat transition, outward nondegenerate faces`,()=>{
  const {globe,lid}=buildPronghornEye(config),n=config.segments??48;
  assert.deepEqual(globe.positions.slice(-n*3),lid.positions.slice(0,n*3));
  const color=config.coatColor??[.21,.135,.075];
  for(let i=lid.colors.length-n*3;i<lid.colors.length;i++)assert(Math.abs(lid.colors[i]-color[i%3])<1e-12);
  for(const m of [globe,lid]){
   assert.equal(m.positions.length,m.colors.length);assert(m.positions.every(Number.isFinite));assert(m.colors.every(x=>x>=0&&x<=1));
   for(let j=0;j<m.indices.length;j+=3){const tri=m.indices.slice(j,j+3);assert(tri.every(i=>i>=0&&i<m.positions.length/3));const [a,b,c]=tri.map(i=>m.positions.slice(3*i,3*i+3));const u=b.map((x,i)=>x-a[i]),v=c.map((x,i)=>x-a[i]);const cross=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];assert(Math.hypot(...cross)>1e-10);assert(cross.reduce((s,x,i)=>s+x*config.forward[i],0)>0);}
  }
 });
}
test('bad coat values or degenerate axes rejected',()=>{assert.throws(()=>buildPronghornEye({...input,coatColor:[1.1,0,0]}));assert.throws(()=>buildPronghornEye({...input,up:input.forward}));});

import test from "node:test";
import assert from "node:assert/strict";
import {expansionRegionIds,expansionSite,expansionHeight,expansionWater} from "../src/v4ExpansionTerrain.js";
test("12 regions, 72 distinct field identities, bounded deterministic terrain",()=>{
 assert.equal(expansionRegionIds.length,12);
 assert.equal(new Set(expansionRegionIds).size,12);
 const keys=new Set(),signatures=new Set();
 for(const id of expansionRegionIds)for(let i=0;i<6;i++){
  const p=expansionSite(id,i);keys.add(p.key);
  assert.deepEqual(p,expansionSite(id,i));
  assert.ok(p.far<=88&&p.far>p.near&&p.half<=58);
  assert.equal(expansionHeight(p,0,0),0);
  const heights=[];
  for(let x=-p.half;x<=p.half;x+=4)for(let z=-p.far;z<=0;z+=4){
   const y=expansionHeight(p,x,z);assert.ok(Number.isFinite(y)&&y>=0&&y<=p.relief*1.55+1e-9);
   if(expansionWater(p,x,z))assert.equal(y,0);
   heights.push(y.toFixed(3));
  }
  signatures.add([p.ground,p.treeCount,p.shape,...heights].join(","));
  if(p.water){assert.equal(expansionWater(p,p.water.x,p.water.z),true);assert.equal(expansionHeight(p,p.water.x,p.water.z),0);}
  else assert.equal(expansionWater(p,0,-25),false);
 }
 assert.equal(keys.size,72);assert.equal(signatures.size,72);
});
test("unknown and invalid fields fail closed",()=>{
 for(const id of ["ohio","serengeti","unknown"])assert.equal(expansionSite(id,0),null);
 for(const i of [-1,6,1.5,"1",null])assert.equal(expansionSite("colorado",i),null);
});

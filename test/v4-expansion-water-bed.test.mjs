import test from 'node:test';
import assert from 'node:assert/strict';
import {expansionRegionIds,expansionSite,expansionHeight,expansionBedHeight,expansionWater,expansionWaterBoundary,expansionWaterSurfaceY} from '../src/v4ExpansionTerrain.js';
test('actual staged water basin beds stay below surface and preserve every sampled dry terrain height',()=>{
 let wet=0,dry=0,sites=0;
 for(const id of expansionRegionIds)for(let site=0;site<6;site++){
  const p=expansionSite(id,site);if(!p)continue;
  if(p.water){sites++;const w=p.water;assert.equal(expansionHeight(p,w.x,w.z),0);assert.ok(expansionBedHeight(p,w.x,w.z)<-.60);assert.equal(expansionWaterSurfaceY,.012);
   for(const [x,z] of expansionWaterBoundary(p,80)){assert.ok(Math.abs(expansionBedHeight(p,x,z))<.005);}
  }
  for(let x=-p.half;x<=p.half;x+=4)for(let z=-p.far;z<=-2;z+=4){
   const y=expansionBedHeight(p,x,z);assert.ok(Number.isFinite(y));
   if(expansionWater(p,x,z)){wet++;assert.ok(y<=1e-9&&y>=-1.251);}
   else{dry++;assert.equal(y,expansionHeight(p,x,z));}
  }
 }
 assert.ok(sites>12&&wet>200&&dry>1000);
});

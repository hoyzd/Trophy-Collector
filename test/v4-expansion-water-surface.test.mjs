import test from "node:test";
import assert from "node:assert/strict";
import {expansionWaterSurface,expansionWaterAppearance} from "../src/v4ExpansionWaterSurface.js";
import {expansionRegionIds,expansionSite} from "../src/v4ExpansionTerrain.js";
test("regional water palette and weather-driven visual uniforms share exact physical shoreline profile",()=>{
 const palettes=new Set(),kinds=new Set();
 for(const id of expansionRegionIds)for(let site=0;site<6;site++){
  const p=expansionSite(id,site),appearance=expansionWaterAppearance(p),fx=expansionWaterSurface(p);
  if(!p.water){assert.equal(appearance,null);assert.equal(fx,null);continue;}
  assert.deepEqual(appearance.radii,[p.water.rx,p.water.rz]);assert.deepEqual(appearance.center,[p.water.x,p.water.z]);
  assert.equal(appearance.bend,p.water.bend);kinds.add(appearance.kind);palettes.add(appearance.deep);
  const u=fx.uniforms;fx.update(33,{wind:2,precipitation:"Rain",light:.44});
  assert.equal(u.waterTime.value,33);assert.ok(Math.abs(u.waterWeather.value.x)<1e-9);assert.equal(u.waterWeather.value.y,1);assert.equal(u.waterWeather.value.z,1);assert.equal(u.waterWeather.value.w,.44);
  fx.update(40,{wind:6,precipitation:null,light:1});assert.equal(u.waterWeather.value.z,0);
  assert.ok(Math.abs(u.waterWeather.value.y+1)<1e-9);fx.material.dispose();
 }
 assert.equal(kinds.size,3);assert.ok(palettes.size>=10);assert.equal(expansionWaterSurface(null),null);
});

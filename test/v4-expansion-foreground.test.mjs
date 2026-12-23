import test from "node:test";
import assert from "node:assert/strict";
import {expansionRegionIds,expansionSite,expansionWater} from "../src/v4ExpansionTerrain.js";
import {visitorLandscapeProps,visitorUnderstory,visitorForeground,visitorAtlasShore,visitorGrassTufts,visitorHabitat,visitorPathClear} from "../src/v4Habitat.js";
import {regionSlot} from "../src/v4RegionSlots.js";
test("expansion foreground solid visual cover is distinct, leaves observer lane, water and legacy sites untouched",()=>{
 const layouts=new Set();let total=0;
 for(const id of expansionRegionIds)for(let site=0;site<6;site++){
  const profile=expansionSite(id,site),r=regionSlot(id),existing=visitorLandscapeProps(profile,r);
  existing.push(...visitorUnderstory(profile,r,existing));
  const props=visitorForeground(profile,r,existing);assert.deepEqual(props,visitorForeground(profile,r,existing));total+=props.length;
  assert.ok(props.length>=6,id+"/"+site+"="+props.length);
  assert.ok(props.every(p=>p.z<-7&&p.z>-22&&Math.abs(p.x)>=5+p.r&&!expansionWater(profile,p.x,p.z)));
  for(const p of props){
   assert.ok(existing.every(q=>Math.hypot(p.x-q.x,p.z-q.z)>=p.r+q.r+.25));
   assert.ok(props.every(q=>p===q||Math.hypot(p.x-q.x,p.z-q.z)>=p.r+q.r+.25));
  }
  assert.ok(visitorPathClear({x:0,z:-4},{x:0,z:-24},props));
  const grass=visitorGrassTufts(profile,r);assert.ok(grass.filter(([x,z,h])=>Math.abs(x)<13&&z>-18&&h>.1).length>250,id+"/"+site);
  layouts.add(JSON.stringify(props));
 }
 assert.equal(layouts.size,72);assert.ok(total>=700);
 for(let region=0;region<7;region++)assert.deepEqual(visitorForeground(visitorHabitat(region),region,[]),[]);
});


test("Colorado shoreline has separate dry physical detail with no overlap or foreground regression",()=>{
 const p=expansionSite("colorado",0),slot=regionSlot("colorado");
 const existing=visitorLandscapeProps(p,slot);
 existing.push(...visitorUnderstory(p,slot,existing));
 existing.push(...visitorForeground(p,slot,existing));
 const shore=visitorAtlasShore(p,existing);
 assert.deepEqual(shore,visitorAtlasShore(p,existing));
 assert.ok(shore.length>0&&shore.length<=18);
 for(const o of shore){
  assert.ok(o.z< -22&&o.z>=-49&&o.x-o.r>=5);
  for(const [x,z] of [[o.x,o.z],[o.x-o.r,o.z],[o.x+o.r,o.z],[o.x,o.z-o.r],[o.x,o.z+o.r]])assert.equal(expansionWater(p,x,z),false);
  assert.ok([...existing,...shore].every(q=>o===q||Math.hypot(o.x-q.x,o.z-q.z)>=o.r+q.r+.45));
 }
 for(const id of expansionRegionIds)for(let i=0;i<6;i++)if(id!=="colorado"||i!==0)assert.deepEqual(visitorAtlasShore(expansionSite(id,i)),[]);
});


test("Colorado meadow adds bounded dry cover, preserving short central lanes",()=>{
 const p=expansionSite("colorado",0),slot=regionSlot("colorado");
 const base=visitorGrassTufts({...p,site:1},slot),full=visitorGrassTufts(p,slot);
 assert.deepEqual(full.slice(0,base.length),base);
 assert.deepEqual(full,visitorGrassTufts(p,slot));
 const extra=full.slice(base.length);
 assert.ok(extra.length>1400&&extra.length<=2200);
 for(const [x,z,h] of extra){
  assert.ok(z<=-3.2&&z>-58&&Math.abs(x)<48);
  assert.equal(expansionWater(p,x,z),false);
  assert.equal(expansionWater(p,x+.18,z),false);
  if(Math.abs(x)<5||z>-12&&Math.abs(x)<9)assert.ok(h<=.2+1e-9);
 }
});

import assert from "node:assert/strict";
import test from "node:test";
import * as T from "../vendor/three.module.min.js";
import {visitorHabitat,visitorTerrain,visitorCover,visitorLandscapeProps,visitorUnderstory} from "../src/v4Habitat.js";
import {congoAuthoredSite,legacyAuthoredSiteCandidate} from "../src/v4LegacyAuthoredSites.js";
import {congoLandmarkScene} from "../src/v4CongoLandmarks.js";
import {resolveLegacyViewpoint} from "../src/v4LegacyViewpoints.js";
import {navigationSegmentClear} from "../src/v4Navigation.js";
const labels=[
 ["Fruit trail","Salt lick","Logging fork","Cassava edge","Canopy crossing","Swamp trail"],
 ["Reed crossing","Cassava patch","Vine thicket","Bridge approach","Forest terrace","Clinic trail"]
],expected=[
 ["fruit-trail","mineral-lick","logging-track","cassava","canopy-trail","swamp-boardwalk"],
 ["reed-crossing-trail","cassava","hanging-vines","bridge-approach","forest-terrace-trail","clinic-trail"]
];
const geometry=c=>{
 const habitat=visitorHabitat(c),p=visitorLandscapeProps(habitat,c);
 return Object.assign(()=>42,{habitat,height:(x,z)=>visitorTerrain(habitat,c,x,z),
 water:(x,z)=>(x/24)**2+((z+24)/7)**2<=1,
 obstacles:[...visitorCover(habitat).map(o=>({...o,r:o.h*.057})),...p,...visitorUnderstory(habitat,c,p)],blocked:()=>false});
};
test("both distinct historical Congo slots have explicit exact authored site labels",()=>{
 for(let region=4;region<=5;region++){
  const sites=labels[region-4].map((label,i)=>congoAuthoredSite(region,i,label));
  assert.equal(new Set(sites.map(s=>s.viewpointId)).size,6);
  assert.ok(sites.every(s=>s.region===region));
 }
 assert.equal(legacyAuthoredSiteCandidate(4,0,"Reed crossing"),null);
 assert.equal(congoAuthoredSite(5,0,"Fruit trail"),null);
});
test("both Congo regions have distinct actual scene geometry, stable poses and unchanged original base",()=>{
 for(let region=4;region<=5;region++){
  const w=geometry(region),before=JSON.stringify(w.obstacles),scene=new T.Scene(),poses=[];
  for(const [i,label] of labels[region-4].entries()){
   const s=congoLandmarkScene(scene,w,region,i,label,{clearSightline:()=>true});assert.ok(s,label);
   assert.ok(s.features.some(f=>f.kind===expected[region-4][i]),label);assert.equal(s.reviewed,false);
   assert.equal(s.world.height,w.height);assert.equal(s.world.habitat,w.habitat);assert.equal(s.world(),42);
   assert.equal(JSON.stringify(w.obstacles),before);assert.equal(s.world.water(s.pose.x,s.pose.z),false);assert.equal(s.sightlineChecked,true);
   assert.ok(poses.every(p=>Math.hypot(p.x-s.pose.x,p.z-s.pose.z)>=6),label);poses.push(s.pose);
   if(i===0)assert.deepEqual(s.pose,resolveLegacyViewpoint(w,region));
   assert.ok(s.group.children.every(o=>o.isMesh&&o.geometry.attributes.position.count>0));
   const actual=s.features;s.dispose();assert.equal(scene.children.length,0);
   const again=congoLandmarkScene(scene,w,region,i,label);assert.deepEqual(again.features,actual);again.dispose();
  }
 }
});
test("authored dry forest lanes retain actual collider-clear paths and both crossings meet existing wet bank",()=>{
 for(let region=4;region<=5;region++){
  const w=geometry(region),scene=new T.Scene(),bounds={minX:-w.habitat.half,maxX:w.habitat.half,minZ:-w.habitat.far,maxZ:0};
  for(const [i,label] of labels[region-4].entries()){
   const s=congoLandmarkScene(scene,w,region,i,label);assert.ok(s,label);
   for(const p of s.paths.filter(p=>p.kind!=="mineral-lick"))for(let j=1;j<p.points.length;j++){
    assert.ok(navigationSegmentClear(p.points[j-1],p.points[j],{bounds,obstacles:s.world.obstacles,water:s.world.water},p.half),label);
   }
   if((region===4&&i===5)||(region===5&&i===3))assert.ok(s.obstacles.filter(x=>x.landmark==="boardwalk-post").length>=2);
   s.dispose();
  }
 }
});

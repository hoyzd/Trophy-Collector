import assert from "node:assert/strict";
import test from "node:test";
import * as T from "../vendor/three.module.min.js";
import {visitorHabitat,visitorTerrain,visitorCover,visitorLandscapeProps,visitorUnderstory} from "../src/v4Habitat.js";
import {legacyAuthoredSiteCandidate,okavangoAuthoredSite} from "../src/v4LegacyAuthoredSites.js";
import {resolveLegacyViewpoint} from "../src/v4LegacyViewpoints.js";
import {okavangoLandmarkScene} from "../src/v4OkavangoLandmarks.js";
import {navigationSegmentClear} from "../src/v4Navigation.js";
const labels=["Ferry landing","Reed island","Floodplain","Papyrus channel","Termite island","Elephant path"];
const geometry=()=>{
 const c=2,habitat=visitorHabitat(c),p=visitorLandscapeProps(habitat,c);
 return Object.assign(()=>42,{habitat,height:(x,z)=>visitorTerrain(habitat,c,x,z),
  water:(x,z)=>(x/24)**2+((z+24)/7)**2<=1,
  obstacles:[...visitorCover(habitat).map(o=>({...o,r:o.h*.057})),...p,...visitorUnderstory(habitat,c,p)],blocked:()=>false});
};
test("Okavango exact authored labels use explicit stable viewpoint mappings without moving the legacy default",()=>{
 const sites=labels.map((label,site)=>okavangoAuthoredSite(site,label));
 assert.equal(new Set(sites.map(s=>s.viewpointId)).size,6);
 assert.equal(sites[2].viewpointId,"okavango.floodplain");
 assert.equal(sites[0].viewpointId,"okavango.outer-reed-edge");
 assert.equal(legacyAuthoredSiteCandidate(2,0,"Floodplain"),null);
 assert.equal(okavangoAuthoredSite(5,"Floodplain"),null);
});
test("all six actual Okavango feature scenes are deterministic, dry, distinct and preserve the base geometry",()=>{
 const w=geometry(),before=JSON.stringify(w.obstacles),scene=new T.Scene();
 const expected=["ferry-landing","reed-island-channel","original-floodplain","papyrus-channel","termite-island-channel","elephant-path"],poses=[];
 for(const [i,label] of labels.entries()){
  const s=okavangoLandmarkScene(scene,w,i,label,{clearSightline:()=>true});assert.ok(s,label);
  assert.equal(s.reviewed,false);assert.equal(s.sightlineChecked,true);
  assert.ok(s.features.some(f=>f.kind===expected[i]),label);
  assert.equal(s.world.height,w.height);assert.equal(s.world.habitat,w.habitat);assert.equal(s.world(),42);
  assert.equal(JSON.stringify(w.obstacles),before);assert.equal(s.world.water(s.pose.x,s.pose.z),false);
  assert.ok(poses.every(p=>Math.hypot(p.x-s.pose.x,p.z-s.pose.z)>=6),label);poses.push(s.pose);
  if(i===2){assert.deepEqual(s.pose,resolveLegacyViewpoint(w,2));assert.equal(s.group.children.length,0);assert.equal(s.obstacles.length,0);}
  else assert.ok(s.group.children.every(o=>o.isMesh&&o.geometry.attributes.position.count>0));
  const actual=s.features;s.dispose();assert.equal(scene.children.length,0);
  const again=okavangoLandmarkScene(scene,w,i,label);assert.deepEqual(again.features,actual);again.dispose();
 }
 assert.equal(okavangoLandmarkScene(scene,w,3,"Ferry landing"),null);
 assert.equal(okavangoLandmarkScene(scene,w,1,"Reed island",{clearSightline:()=>false}),null);
});
test("connected wet channels have real dry centers; path traverses real navigation space",()=>{
 const w=geometry(),scene=new T.Scene();
 for(const i of [1,3,4]){
  const s=okavangoLandmarkScene(scene,w,i,labels[i]);assert.ok(s,labels[i]);
  assert.ok(s.waterSegments.length>10);
  const end=s.waterSegments.at(-1).b;
  assert.equal(w.water(end.x,end.z),true);
  const added=s.waterSegments.map(v=>v.a).find(p=>!w.water(p.x,p.z));assert.ok(added);
  assert.equal(s.world.water(added.x,added.z),true);
  if(i!==3){const center=s.features.find(f=>f.kind==="dry-peninsula");assert.ok(center);assert.equal(s.world.water(center.x,center.z),false);}
  s.dispose();
 }
 const s=okavangoLandmarkScene(scene,w,5,labels[5]);assert.ok(s);
 const path=s.paths.find(p=>p.kind==="elephant-path");assert.ok(path?.points.length>10);
 const bounds={minX:-w.habitat.half,maxX:w.habitat.half,minZ:-w.habitat.far,maxZ:0};
 const space={bounds,obstacles:w.obstacles,water:w.water};
 for(let i=1;i<path.points.length;i++)assert.ok(navigationSegmentClear(path.points[i-1],path.points[i],space,path.half));
 s.dispose();
});

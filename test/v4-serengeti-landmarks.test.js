import assert from "node:assert/strict";
import test from "node:test";
import * as T from "../vendor/three.module.min.js";
import {visitorHabitat,visitorTerrain,visitorCover,visitorLandscapeProps,visitorUnderstory} from "../src/v4Habitat.js";
import {legacyAuthoredSiteCandidate,serengetiAuthoredSite} from "../src/v4LegacyAuthoredSites.js";
import {resolveLegacyViewpoint} from "../src/v4LegacyViewpoints.js";
import {serengetiLandmarkScene} from "../src/v4SerengetiLandmarks.js";
import {navigationSegmentClear} from "../src/v4Navigation.js";
const labels=["Dry wash","Termite flats","Herd crossing","River bank","Acacia ridge","Open savanna"];
const geometry=()=>{
 const c=0,habitat=visitorHabitat(c),p=visitorLandscapeProps(habitat,c);
 return Object.assign(()=>42,{habitat,height:(x,z)=>visitorTerrain(habitat,c,x,z),
  water:(x,z)=>(x/10)**2+((z+26)/7)**2<=1,
  obstacles:[...visitorCover(habitat).map(o=>({...o,r:o.h*.057})),...p,...visitorUnderstory(habitat,c,p)],blocked:()=>false});
};
test("Serengeti exact authored labels use explicit stable viewpoint mappings without moving the legacy default",()=>{
 const sites=labels.map((label,site)=>serengetiAuthoredSite(site,label));
 assert.equal(new Set(sites.map(s=>s.viewpointId)).size,6);
 assert.equal(sites[5].viewpointId,"serengeti.open-savanna");
 assert.equal(sites[0].viewpointId,"serengeti.grassland-shoulder");
 assert.equal(legacyAuthoredSiteCandidate(0,0,"Open savanna"),null);
 assert.equal(serengetiAuthoredSite(5,"Floodplain"),null);
});
test("all six actual Serengeti feature scenes are deterministic, dry, distinct and preserve the base geometry",()=>{
 const w=geometry(),before=JSON.stringify(w.obstacles),scene=new T.Scene();
 const expected=["dry-wash-bed","termite-mound","worn-crossing","river-channel","acacia","original-open-savanna"],poses=[];
 for(const [i,label] of labels.entries()){
  const s=serengetiLandmarkScene(scene,w,i,label,{clearSightline:()=>true});assert.ok(s,label);
  assert.equal(s.reviewed,false);assert.equal(s.sightlineChecked,true);
  assert.ok(s.features.some(f=>f.kind===expected[i]),label);
  assert.equal(s.world.height,w.height);assert.equal(s.world.habitat,w.habitat);assert.equal(s.world(),42);
  assert.equal(JSON.stringify(w.obstacles),before);assert.equal(s.world.water(s.pose.x,s.pose.z),false);
  assert.ok(poses.every(p=>Math.hypot(p.x-s.pose.x,p.z-s.pose.z)>=6),label);poses.push(s.pose);
  if(i===5){assert.deepEqual(s.pose,resolveLegacyViewpoint(w,0));assert.equal(s.group.children.length,0);assert.equal(s.obstacles.length,0);}
  else assert.ok(s.group.children.every(o=>o.isMesh&&o.geometry.attributes.position.count>0));
  const actual=s.features;s.dispose();assert.equal(scene.children.length,0);
  const again=serengetiLandmarkScene(scene,w,i,label);assert.deepEqual(again.features,actual);again.dispose();
 }
 assert.equal(serengetiLandmarkScene(scene,w,3,"Acacia ridge"),null);
 assert.equal(serengetiLandmarkScene(scene,w,1,"Termite flats",{clearSightline:()=>false}),null);
});
test("herd crossing uses physical navigation, channel is connected wet mask and solid termite geometry truly blocks rays",()=>{
 const w=geometry(),scene=new T.Scene(),crossing=serengetiLandmarkScene(scene,w,2,labels[2]);assert.ok(crossing);
 const path=crossing.paths.find(p=>p.kind==="worn-crossing");
 assert.ok(path?.points.length>10);
 const bounds={minX:-w.habitat.half,maxX:w.habitat.half,minZ:-w.habitat.far,maxZ:0};
 const space={bounds,obstacles:w.obstacles,water:w.water};
 for(let i=1;i<path.points.length;i++)assert.ok(navigationSegmentClear(path.points[i-1],path.points[i],space,.6));
 crossing.dispose();
 const bank=serengetiLandmarkScene(scene,w,3,labels[3]);assert.ok(bank);
 const start=bank.waterSegments[0].a,end=bank.waterSegments.at(-1).b;
 assert.equal(w.water(start.x,start.z),false);assert.equal(w.water(end.x,end.z),true);
 assert.equal(bank.world.water(start.x,start.z),true);assert.equal(bank.world.water(end.x,end.z),true);bank.dispose();
 const flats=serengetiLandmarkScene(scene,w,1,labels[1]);assert.ok(flats);
 const mound=flats.obstacles.find(o=>o.landmark==="termite-mound"),y=w.height(mound.x,mound.z);
 const ray=new T.Raycaster(new T.Vector3(mound.x,y+5,mound.z),new T.Vector3(0,-1,0),0,40);
 assert.equal(w.blocked(ray,5),false);assert.equal(flats.world.blocked(ray,5),true);assert.equal(ray.far,40);
 flats.dispose();
});

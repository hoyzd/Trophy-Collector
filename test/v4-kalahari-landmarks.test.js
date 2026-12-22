import assert from "node:assert/strict";
import test from "node:test";
import * as T from "../vendor/three.module.min.js";
import {visitorHabitat,visitorTerrain,visitorCover,visitorLandscapeProps,visitorUnderstory} from "../src/v4Habitat.js";
import {legacyAuthoredSiteCandidate,kalahariAuthoredSite} from "../src/v4LegacyAuthoredSites.js";
import {resolveLegacyViewpoint} from "../src/v4LegacyViewpoints.js";
import {kalahariLandmarkScene} from "../src/v4KalahariLandmarks.js";
import {navigationSegmentClear} from "../src/v4Navigation.js";
const labels=["Salt pan","Dune crest","Thorn fence","Dry wash","Waterhole","Rock outcrop"];
const geometry=()=>{
 const c=3,habitat=visitorHabitat(c),p=visitorLandscapeProps(habitat,c);
 return Object.assign(()=>42,{habitat,height:(x,z)=>visitorTerrain(habitat,c,x,z),
 water:(x,z)=>(x/10)**2+((z+26)/7)**2<=1,
 obstacles:[...visitorCover(habitat).map(o=>({...o,r:o.h*.057})),...p,...visitorUnderstory(habitat,c,p)],blocked:()=>false});
};
test("Kalahari authored site labels are explicitly keyed without changing old default",()=>{
 const sites=labels.map((label,i)=>kalahariAuthoredSite(i,label));
 assert.equal(new Set(sites.map(s=>s.viewpointId)).size,6);
 assert.equal(sites[0].viewpointId,"kalahari.dry-scrub");
 assert.equal(legacyAuthoredSiteCandidate(3,1,"Salt pan"),null);
 assert.equal(kalahariAuthoredSite(5,"Dry scrub"),null);
});
test("all six real Kalahari scenes preserve geometry and provide distinct deterministic poses",()=>{
 const w=geometry(),before=JSON.stringify(w.obstacles),scene=new T.Scene();
 const expected=["salt-pan","dune-crest","thorn-scrub","dry-wash-bed","waterhole","sandstone"],poses=[];
 for(const [i,label] of labels.entries()){
  const s=kalahariLandmarkScene(scene,w,i,label,{clearSightline:()=>true});assert.ok(s,label);
  assert.ok(s.features.some(f=>f.kind===expected[i]),label);assert.equal(s.reviewed,false);
  assert.equal(s.world.height,w.height);assert.equal(s.world.habitat,w.habitat);assert.equal(s.world(),42);
  assert.equal(JSON.stringify(w.obstacles),before);assert.equal(s.world.water(s.pose.x,s.pose.z),false);assert.equal(s.sightlineChecked,true);
  assert.ok(poses.every(p=>Math.hypot(p.x-s.pose.x,p.z-s.pose.z)>=6),label);poses.push(s.pose);
  if(i===0)assert.deepEqual(s.pose,resolveLegacyViewpoint(w,3));
  assert.ok(s.group.children.every(o=>o.isMesh&&o.geometry.attributes.position.count>0));
  const actual=s.features;s.dispose();assert.equal(scene.children.length,0);
  const again=kalahariLandmarkScene(scene,w,i,label);assert.deepEqual(again.features,actual);again.dispose();
 }
 assert.equal(kalahariLandmarkScene(scene,w,1,"Salt pan"),null);
 assert.equal(kalahariLandmarkScene(scene,w,1,"Dune crest",{clearSightline:()=>false}),null);
});
test("salt pan is dry, waterhole uses the original wet mask, dry wash is traversable, sandstone really blocks rays",()=>{
 const w=geometry(),scene=new T.Scene();
 const salt=kalahariLandmarkScene(scene,w,0,labels[0]);assert.ok(salt);const p=salt.features[0];assert.equal(w.water(p.x,p.z),false);salt.dispose();
 const water=kalahariLandmarkScene(scene,w,4,labels[4]);assert.ok(water);const q=water.features.find(f=>f.kind==="waterhole");
 assert.equal(w.water(q.x,q.z),true);assert.equal(water.world.water(q.x,q.z),true);water.dispose();
 const wash=kalahariLandmarkScene(scene,w,3,labels[3]);assert.ok(wash);
 const bounds={minX:-w.habitat.half,maxX:w.habitat.half,minZ:-w.habitat.far,maxZ:0},space={bounds,obstacles:wash.world.obstacles,water:wash.world.water};
 const path=wash.paths.find(p=>p.kind==="dry-wash-bed");assert.ok(path?.points.length>10);
 for(let i=1;i<path.points.length;i++)assert.ok(navigationSegmentClear(path.points[i-1],path.points[i],space,path.half));wash.dispose();
 const s=kalahariLandmarkScene(scene,w,5,labels[5]);assert.ok(s);
 const rock=s.obstacles.find(o=>o.landmark==="sandstone"),y=w.height(rock.x,rock.z);
 const ray=new T.Raycaster(new T.Vector3(rock.x,y+7,rock.z),new T.Vector3(0,-1,0),0,40);
 assert.equal(w.blocked(ray,7),false);assert.equal(s.world.blocked(ray,7),true);assert.equal(ray.far,40);s.dispose();
});

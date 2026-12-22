import assert from "node:assert/strict";
import test from "node:test";
import * as T from "../vendor/three.module.min.js";
import {visitorHabitat,visitorTerrain,visitorCover,visitorLandscapeProps,visitorUnderstory} from "../src/v4Habitat.js";
import {legacyAuthoredSiteCandidate,riftAuthoredSite} from "../src/v4LegacyAuthoredSites.js";
import {resolveLegacyViewpoint} from "../src/v4LegacyViewpoints.js";
import {riftLandmarkScene} from "../src/v4RiftLandmarks.js";
import {navigationSegmentClear} from "../src/v4Navigation.js";
const labels=["Dry pass","Thorn trees","Salt truck bend","Lookout grove","Bus road","Escarpment"];
const geometry=()=>{
 const c=1,habitat=visitorHabitat(c),p=visitorLandscapeProps(habitat,c);
 return Object.assign(()=>42,{habitat,height:(x,z)=>visitorTerrain(habitat,c,x,z),
 water:(x,z)=>(x/10)**2+((z+26)/7)**2<=1,
 obstacles:[...visitorCover(habitat).map(o=>({...o,r:o.h*.057})),...p,...visitorUnderstory(habitat,c,p)],blocked:()=>false});
};
test("Rift Valley authored site labels are explicitly keyed without changing old default",()=>{
 const sites=labels.map((label,i)=>riftAuthoredSite(i,label));
 assert.equal(new Set(sites.map(s=>s.viewpointId)).size,6);
 assert.equal(sites[0].viewpointId,"rift-valley.rocky-valley");
 assert.equal(legacyAuthoredSiteCandidate(1,1,"Dry pass"),null);
 assert.equal(riftAuthoredSite(5,"Rocky valley"),null);
});
test("all six real Rift scenes preserve geometry and provide distinct deterministic poses",()=>{
 const w=geometry(),before=JSON.stringify(w.obstacles),scene=new T.Scene();
 const expected=["dry-pass-trail","thorn-tree","salt-truck-bend","thorn-tree","bus-road","escarpment-rock"],poses=[];
 for(const [i,label] of labels.entries()){
  const s=riftLandmarkScene(scene,w,i,label,{clearSightline:()=>true});assert.ok(s,label);
  assert.ok(s.features.some(f=>f.kind===expected[i]),label);assert.equal(s.reviewed,false);
  assert.equal(s.world.height,w.height);assert.equal(s.world.habitat,w.habitat);assert.equal(s.world(),42);
  assert.equal(JSON.stringify(w.obstacles),before);assert.equal(s.world.water(s.pose.x,s.pose.z),false);assert.equal(s.sightlineChecked,true);
  assert.ok(poses.every(p=>Math.hypot(p.x-s.pose.x,p.z-s.pose.z)>=6),label);poses.push(s.pose);
  if(i===0)assert.deepEqual(s.pose,resolveLegacyViewpoint(w,1));
  assert.ok(s.group.children.every(o=>o.isMesh&&o.geometry.attributes.position.count>0));
  const actual=s.features;s.dispose();assert.equal(scene.children.length,0);
  const again=riftLandmarkScene(scene,w,i,label);assert.deepEqual(again.features,actual);again.dispose();
 }
 assert.equal(riftLandmarkScene(scene,w,1,"Dry pass"),null);
 assert.equal(riftLandmarkScene(scene,w,1,"Thorn trees",{clearSightline:()=>false}),null);
});
test("road surfaces have distinct dual ruts and physical traversable center; escarpment rock intersects actual rays",()=>{
 const w=geometry(),scene=new T.Scene(),bounds={minX:-w.habitat.half,maxX:w.habitat.half,minZ:-w.habitat.far,maxZ:0},space={bounds,obstacles:w.obstacles,water:w.water};
 const paths=[];
 for(const [site,kind] of [[2,"salt-truck-bend"],[4,"bus-road"]]){
  const s=riftLandmarkScene(scene,w,site,labels[site]);assert.ok(s);
  const path=s.paths.find(p=>p.kind===kind);assert.ok(path?.points.length>10);
  assert.equal(s.paths.filter(p=>p.kind===kind+"-rut").length,2);
  for(let i=1;i<path.points.length;i++)assert.ok(navigationSegmentClear(path.points[i-1],path.points[i],{...space,obstacles:s.world.obstacles},path.half));
  paths.push(path.points);s.dispose();
 }
 assert.notDeepEqual(paths[0],paths[1]);
 const s=riftLandmarkScene(scene,w,5,labels[5]);assert.ok(s);
 const rock=s.obstacles.find(o=>o.landmark==="escarpment-rock"),y=w.height(rock.x,rock.z);
 const ray=new T.Raycaster(new T.Vector3(rock.x,y+7,rock.z),new T.Vector3(0,-1,0),0,40);
 assert.equal(w.blocked(ray,7),false);assert.equal(s.world.blocked(ray,7),true);assert.equal(ray.far,40);s.dispose();
});

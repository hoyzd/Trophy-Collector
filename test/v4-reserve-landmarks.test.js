import assert from "node:assert/strict";
import test from "node:test";
import * as T from "../vendor/three.module.min.js";
import {visitorHabitat,visitorTerrain,visitorCover,visitorLandscapeProps,visitorUnderstory} from "../src/v4Habitat.js";
import {legacyViewpoint,resolveLegacyViewpoint} from "../src/v4LegacyViewpoints.js";
import {legacyAuthoredSiteCandidate,auditLegacyAuthoredSites,reserveAuthoredSite} from "../src/v4LegacyAuthoredSites.js";
import {reserveLandmarkScene} from "../src/v4ReserveLandmarks.js";
const labels=["Fallen timber","Hairpin cut","Echo bowl","Willow thicket","High pass","Meadow spring"];
const geometry=()=>{
 const c=6,habitat=visitorHabitat(c),p=visitorLandscapeProps(habitat,c);
 return Object.assign(()=>42,{habitat,height:(x,z)=>visitorTerrain(habitat,c,x,z),
  water:(x,z)=>(x/24)**2+((z+24)/7)**2<=1,
  obstacles:[...visitorCover(habitat).map(o=>({...o,r:o.h*.057})),...p,...visitorUnderstory(habitat,c,p)],blocked:()=>false});
};
test("authored indices are explicit, not viewpoint indices, and no candidate grants reviewed access",()=>{
 const catalog=[{id:"serengeti",sites:["Dry wash","Termite flats","Herd crossing","River bank","Acacia ridge","Open savanna"]},
 {id:"rift-valley",sites:["Dry pass","Thorn trees","Salt truck bend","Lookout grove","Bus road","Escarpment"]},
 {id:"okavango",sites:["Ferry landing","Reed island","Floodplain","Papyrus channel","Termite island","Elephant path"]},{id:"kalahari",sites:["Salt pan","Dune crest","Thorn fence","Dry wash","Waterhole","Rock outcrop"]},{id:"west-congo",sites:["Fruit trail","Salt lick","Logging fork","Cassava edge","Canopy crossing","Swamp trail"]},{id:"east-congo",sites:["Reed crossing","Cassava patch","Vine thicket","Bridge approach","Forest terrace","Clinic trail"]},{id:"reserve",sites:labels}];
 const audit=auditLegacyAuthoredSites(catalog);
 assert.equal(audit.length,42);assert.equal(audit.filter(r=>r.viewpointId).length,42);
 assert.ok(audit.every(r=>r.available===false&&r.reviewed===false));
 assert.equal(legacyAuthoredSiteCandidate(0,0,"Open savanna"),null,"do not infer from same label at misaligned index");
 assert.equal(legacyAuthoredSiteCandidate(0,5,"Open savanna").viewpointId,"serengeti.open-savanna");
 assert.equal(legacyAuthoredSiteCandidate(2,2,"Floodplain").viewpointId,"okavango.floodplain");
 assert.equal(legacyAuthoredSiteCandidate(2,0,"Ferry landing").viewpointId,"okavango.outer-reed-edge");
 assert.equal(legacyAuthoredSiteCandidate(2,0,"Floodplain"),null);
 assert.equal(reserveAuthoredSite(0,"Woodland reserve"),null);
 assert.equal(new Set(labels.map((label,site)=>reserveAuthoredSite(site,label).viewpointId)).size,6);
 assert.equal(auditLegacyAuthoredSites([...catalog,catalog[0]]).filter(r=>r.region===0&&r.viewpointId).length,0);
 const mislabel=labels.slice();[mislabel[0],mislabel[1]]=[mislabel[1],mislabel[0]];
 assert.equal(auditLegacyAuthoredSites([{id:"reserve",sites:mislabel}]).filter(r=>r.viewpointId).length,4);
});
test("six exact Reserve authored sites construct distinct actual scene meshes and share the unchanged legacy physical terrain",()=>{
 const world=geometry(),before=JSON.stringify(world.obstacles),scene=new T.Scene();
 const baseline=resolveLegacyViewpoint(world,6),layouts=[];
 for(const [site,label] of labels.entries()){
  const authored=reserveLandmarkScene(scene,world,site,label,{clearSightline:()=>true});
  assert.ok(authored,label);assert.equal(authored.reviewed,false);assert.equal(authored.sightlineChecked,true);
  assert.equal(authored.world.habitat,world.habitat);assert.equal(authored.world.height,world.height);
  assert.equal(authored.world(),42);assert.ok(authored.group.children.every(m=>m.isMesh&&m.geometry.attributes.position.count>0));
  assert.ok(authored.features.length>=1);assert.equal(authored.world.obstacles.length,world.obstacles.length+authored.obstacles.length);
  assert.ok(scene.children.includes(authored.group));assert.equal(authored.world.water(authored.pose.x,authored.pose.z),false);
  assert.equal(JSON.stringify(world.obstacles),before);
  if(site===0)assert.deepEqual(authored.pose,baseline);
  assert.ok(layouts.every(x=>Math.hypot(authored.pose.x-x.pose.x,authored.pose.z-x.pose.z)>=6));
  layouts.push({features:authored.features,pose:authored.pose});
  authored.dispose();assert.equal(scene.children.length,0);
  const repeat=reserveLandmarkScene(scene,world,site,label,{cover:"stand",clearSightline:()=>true});
  assert.ok(repeat,label);assert.deepEqual(repeat.features,layouts.at(-1).features);
  repeat.dispose();
 }
 assert.equal(new Set(layouts.map(x=>JSON.stringify(x.features))).size,6);
 assert.deepEqual(resolveLegacyViewpoint(world,6),baseline);
 assert.equal(reserveLandmarkScene(scene,world,0,"Woodland reserve"),null);
 assert.equal(reserveLandmarkScene(scene,world,2,"Echo bowl",{clearSightline:()=>false}),null);
 assert.equal(scene.children.length,0);
});
test("added solid cover really intersects a ray and preserves original ray state; spring adds a real connected wet mask",()=>{
 const world=geometry(),scene=new T.Scene();
 const pass=reserveLandmarkScene(scene,world,4,labels[4]);
 assert.ok(pass);
 const rock=pass.obstacles.find(o=>o.landmark==="rock"),y=world.height(rock.x,rock.z)+1.2;
 const ray=new T.Raycaster(new T.Vector3(rock.x,y+8,rock.z),new T.Vector3(0,-1,0),0,50);
 assert.equal(world.blocked(ray,10),false);
 assert.equal(pass.world.blocked(ray,10),true);
 assert.equal(ray.far,50);pass.dispose();
 const spring=reserveLandmarkScene(scene,world,5,labels[5]);assert.ok(spring);
 assert.ok(spring.waterSegments.length>=10);
 const start=spring.waterSegments[0].a,end=spring.waterSegments.at(-1).b;
 assert.equal(world.water(start.x,start.z),false);assert.equal(world.water(end.x,end.z),true);
 assert.equal(spring.world.water(start.x,start.z),true);assert.equal(spring.world.water(end.x,end.z),true);
 assert.equal(world.water(start.x,start.z),false);spring.dispose();
});

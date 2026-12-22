import assert from "node:assert/strict";
import test from "node:test";
import {visitorHabitat,visitorTerrain,visitorCover,visitorLandscapeProps,visitorUnderstory} from "../src/v4Habitat.js";
import {fresh,restore,species} from "../src/game.js";
import {plan} from "../src/free.js";
import {legacyViewpoints,legacyViewpoint,legacyViewpointProfile,selectLegacyViewpoint,selectedLegacyViewpoint,resolveLegacyViewpoint} from "../src/v4LegacyViewpoints.js";

const ids=["serengeti","rift-valley","okavango","kalahari","west-congo","east-congo","reserve"];
function geometry(c){
 const habitat=visitorHabitat(c),wet=c===2||c>3;
 const p=visitorLandscapeProps(habitat,c);
 return {habitat,height:(x,z)=>visitorTerrain(habitat,c,x,z),
  water:(x,z)=>(x/(wet?24:10))**2+((z+(wet?24:26))/7)**2<=1,
  obstacles:[...visitorCover(habitat).map(o=>({...o,r:o.h*.057})),...p,...visitorUnderstory(habitat,c,p)]};
}
test("seven immutable existing slots each contain six distinct stable viewpoints without shifting Ohio",()=>{
 const keys=new Set();
 for(let c=0;c<7;c++){
  const sites=legacyViewpoints(c);
  assert.equal(sites.length,6);assert.ok(Object.isFrozen(sites));
  assert.equal(sites[0].default,true);
  assert.deepEqual(sites.map(s=>s.index),[0,1,2,3,4,5]);
  assert.equal(new Set(sites.map(s=>s.label)).size,6);
  assert.equal(new Set(sites.map(s=>JSON.stringify(s.observer))).size,6);
  for(const s of sites){assert.ok(!keys.has(s.id));keys.add(s.id);assert.equal(s.region,c);assert.equal(s.regionId,ids[c]);assert.ok(Object.isFrozen(s.observer));}
  assert.equal(legacyViewpoint(c),sites[0]);assert.equal(legacyViewpoint(c,""),null);
  assert.equal(legacyViewpoint(c,legacyViewpoints((c+1)%7)[0].id),null);
 }
 assert.equal(keys.size,42);
 for(const c of [7,8,-1,null,"0",NaN])assert.deepEqual(legacyViewpoints(c),[]);
});
test("existing default site preserves exact world profile, origin/pitch and original free hunt route",()=>{
 for(let c=0;c<7;c++){
  const w=geometry(c),p=legacyViewpointProfile(c);
  assert.deepEqual(p.terrain,visitorHabitat(c));
  assert.deepEqual(resolveLegacyViewpoint(w,c),{id:p.site.id,x:0,y:1.46,z:0,yaw:0,pitch:-.039,default:true,checkedSightline:false});
  assert.deepEqual(resolveLegacyViewpoint(w,c,p.site.id,"stand"),{id:p.site.id,x:0,y:3.3,z:0,yaw:0,pitch:-.15,default:true,checkedSightline:false});
  const save=fresh(),before=JSON.stringify(save);
  const h=plan(save,c===6?"reserve":c,[],0);
  assert.ok(h);
  assert.equal(selectLegacyViewpoint(h),h);
  const next=selectLegacyViewpoint(h,legacyViewpoints(c)[2].id);
  assert.ok(next);assert.equal(next.c,h.c);assert.equal(next.i,h.i);assert.equal(next.species,h.species);
  assert.deepEqual(selectLegacyViewpoint(next),h);
  assert.equal(JSON.stringify(save),before);
  assert.deepEqual(restore(JSON.stringify(save)),save);
 }
});
test("each alternate produces deterministic dry, distinct poses using the existing shared terrain and cover",()=>{
 for(let c=0;c<7;c++){
  const w=geometry(c),poses=[];
  for(const site of legacyViewpoints(c)){
   const p=legacyViewpointProfile(c,site.id);
   assert.deepEqual(p.terrain,visitorHabitat(c)); // no replacement/recolor map
   const pose=resolveLegacyViewpoint(w,c,site.id);
   assert.ok(pose,site.id);
   assert.deepEqual(resolveLegacyViewpoint(w,c,site.id),pose);
   assert.equal(pose.checkedSightline,false);
   assert.equal(w.water(pose.x,pose.z),false);
   assert.ok(w.obstacles.every(o=>Math.hypot(pose.x-o.x,pose.z-o.z)>=o.r+1.05)||site.default,site.id);
   assert.ok(Number.isFinite(pose.y)&&Math.abs(pose.yaw)<=1.1,site.id);
   assert.ok(poses.every(q=>Math.hypot(q.x-pose.x,q.z-pose.z)>=6),site.id);
   if(!site.default){assert.equal(pose.y,w.height(pose.x,pose.z)+1.46);assert.equal(resolveLegacyViewpoint(w,c,site.id,"stand").y,w.height(pose.x,pose.z)+3.3);}
   poses.push(pose);
  }
 }
});
test("selection is pure and rejects wrong region, campaign, special cases, ongoing hunts and unsafe sites",()=>{
 const h={free:true,c:0,kit:[],species:[species[0]],gun:0,i:9};
 const site=legacyViewpoints(0)[1];
 assert.equal(selectedLegacyViewpoint(selectLegacyViewpoint(h,site.id)),site);
 assert.ok(!("legacyViewpoint" in h));
 for(const input of [{...h,free:false},{...h,c:7},{...h,c:8},{...h,regional:true},{...h,trial:true},{...h,survey:true},{...h,ghost:true},{...h,hide:true},{...h,started:true}]){
  assert.equal(selectLegacyViewpoint(input,site.id),null);
 }
 assert.equal(selectLegacyViewpoint(h,legacyViewpoints(1)[1].id),null);
 assert.equal(selectedLegacyViewpoint({...h,legacyViewpoint:"bad"}),null);
 const w=geometry(0);
 assert.equal(resolveLegacyViewpoint({...w,water:()=>true},0,site.id),null);
 assert.equal(resolveLegacyViewpoint(w,0,site.id,undefined,{clearSightline:()=>false}),null);
 const checked=resolveLegacyViewpoint(w,0,site.id,undefined,{clearSightline:(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)>12});
 assert.ok(checked?.checkedSightline);
 assert.equal(resolveLegacyViewpoint(geometry(1),0,site.id),null);
});

test("switching staged viewpoint selections does not reroll any existing regional resident or archived save",async()=>{
 const {habitat}=await import("../src/population.js"),{regions}=await import("../src/game.js");
 const save=fresh();
 for(let c=0;c<7;c++)habitat(save.freeHunt,c,regions[c],"a".repeat(32));
 const loaded=restore(JSON.stringify(save));
 const before=JSON.stringify(loaded);
 for(let c=0;c<7;c++){
  const h=plan(loaded,c===6?"reserve":c,[],0);assert.ok(h);
  for(const site of legacyViewpoints(c))assert.equal(selectedLegacyViewpoint(selectLegacyViewpoint(h,site.id)),site);
 }
 assert.equal(JSON.stringify(loaded),before);
 assert.deepEqual(restore(before),loaded);
});

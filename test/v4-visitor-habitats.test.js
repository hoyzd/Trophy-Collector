import test from "node:test";
import assert from "node:assert/strict";
import {visitorHabitat,visitorTerrain,visitorCover,visitorEntry,visitorLandscapeProps,visitorTerrainCandidate,visitorUnderstory,visitorGrassTufts} from "../src/v4Habitat.js";
import {visitorDecision} from "../src/v4WildlifeFoundation.js";
test("every visitor region has distinct real encounter bounds and bounded relief",()=>{
 const profiles=Array.from({length:7},(_,i)=>visitorHabitat(i));
 assert.equal(new Set(profiles.map(p=>p.name)).size,7);assert.equal(visitorHabitat(7),null);
 assert.ok(profiles[0].far>profiles[5].far&&profiles[0].fog<profiles[5].fog);
 profiles.forEach((p,i)=>{
  assert.equal(visitorTerrain(p,i,0,0),0);
  assert.equal(visitorTerrain(p,i,0,-(i===2||i>3?24:26)),0);
  assert.ok(visitorCover(p).length>0);
  for(let x=-30;x<30;x+=3)for(let z=-65;z<0;z+=3){
   const y=visitorTerrain(p,i,x,z);assert.ok(Number.isFinite(y)&&y>=0&&y<=p.relief+1e-9);
  }
 });
});
test("ordinary encounters include distant actual entries while retaining close ones",()=>{
 const p=visitorHabitat(0),near=visitorEntry(p,()=>.1),far=visitorEntry(p,()=>.9);
 assert.ok(-near.z<25&&-far.z>45);
 assert.ok(Math.abs(far.x)<p.half);
 assert.equal(visitorEntry(p,()=>.8,()=>false),null);
 const clear=(x,z)=>x===-8&&z===-p.near;
 assert.deepEqual(visitorEntry(p,()=>.9,clear),{x:-8,z:-p.near});
});
test("individual routines remain within expanded scene boundaries",()=>{
 const habitat=visitorHabitat(0);
 for(let step=0;step<40;step++){
  const v=visitorDecision({seed:"a".repeat(32),step,type:"deer",at:20,lastMeal:20,lastDrink:20,lastRest:20,position:{x:25,z:-57},habitat});
  if(v.goal){assert.ok(Math.abs(v.goal.x)<=habitat.half);assert.ok(v.goal.z>=-habitat.far&&v.goal.z<=-10);}
 }
});

test("each expanded region has deep physical cover, distinct densities and dry lanes",()=>{
 for(let region=0;region<7;region++){
  const p=visitorHabitat(region),props=visitorLandscapeProps(p,region),wet=region===2||region>3;
  assert.ok(p.half>=36&&p.far>=73);
  assert.ok(props.length>90&&props.length<250);
  assert.deepEqual(props,visitorLandscapeProps(p,region));
  for(const kind of ["rock","brush"])for(let band=0;band<3;band++){
   const lo=p.near+(p.far-p.near)*band/3,hi=p.near+(p.far-p.near)*(band+1)/3;
   assert.ok(props.some(o=>o.kind===kind&&-o.z>=lo&&-o.z<=hi));
  }
  for(const o of props){
   assert.ok(Math.abs(o.x)+o.r<p.half&&-o.z>=p.near&&-o.z<=p.far);
   assert.ok((o.x/(wet?24:10))**2+((o.z+(wet?24:26))/7)**2>1.16);
  }
 }
 const brush=i=>visitorLandscapeProps(visitorHabitat(i),i).filter(o=>o.kind==="brush").length;
 assert.ok(brush(5)>brush(0)&&brush(4)>brush(3));
});

test("owner-approved regional dimensions remain fixed and hills can conceal actual sightlines",()=>{
 assert.deepEqual(Array.from({length:7},(_,i)=>{const p=visitorHabitat(i);return [p.half*2,p.far]}),
 [[104,105],[96,92],[88,78],[110,110],[86,88],[72,73],[98,98]]);
 const origin={x:0,y:2,z:0},direction={x:0,y:0,z:-1};
 assert.equal(visitorTerrainCandidate(origin,direction,30,()=>0),false);
 assert.equal(visitorTerrainCandidate(origin,direction,30,(x,z)=>z<-12&&z>-18?3:0),true);
 assert.equal(visitorTerrainCandidate(origin,direction,10,(x,z)=>z<-12?4:0),false);
});

test("foreground understory is real, dry, varied and preserves central openings",()=>{
 const counts=[];
 for(let i=0;i<7;i++){
  const p=visitorHabitat(i),existing=visitorLandscapeProps(p,i),added=visitorUnderstory(p,i,existing),wet=i===2||i>3;
  assert.deepEqual(added,visitorUnderstory(p,i,existing));counts.push(added.length);
  assert.ok(added.length>=6&&added.length<=42);
  for(const o of added){
   assert.ok(Math.abs(o.x)>=5+o.r&&Math.abs(o.x)+o.r<p.half&&-o.z>=9&&-o.z<=Math.min(p.far*.55,48));
   assert.ok((o.x/(wet?24:10))**2+((o.z+(wet?24:26))/7)**2>1.22);
   assert.ok(existing.every(e=>Math.hypot(o.x-e.x,o.z-e.z)>=o.r+e.r+.35-1e-9));
  }
  const grass=visitorGrassTufts(p,i);
  assert.ok(grass.length>=2800&&grass.length<=4300);
  assert.deepEqual(grass,visitorGrassTufts(p,i));
  assert.ok(grass.filter(([x,z,h])=>z>-45&&h>.3).length>100);
  assert.ok(grass.every(([x,z,h])=>Math.abs(x)<=p.half&&z>=-p.far&&z<=-3&&h>0));
 }
 assert.ok(counts[5]>counts[0]&&counts[4]>counts[3]);
});

import test from "node:test";
import assert from "node:assert/strict";
import {visitorHabitat,visitorTerrain,visitorCover,visitorEntry} from "../src/v4Habitat.js";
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

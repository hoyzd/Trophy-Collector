import test from "node:test";
import assert from "node:assert/strict";
import {expansionRegionIds,expansionSite,expansionHeight,expansionWater,expansionWaterBoundary} from "../src/v4ExpansionTerrain.js";
test("12 regions, 72 distinct field identities, bounded deterministic terrain",()=>{
 assert.equal(expansionRegionIds.length,12);
 assert.equal(new Set(expansionRegionIds).size,12);
 const keys=new Set(),signatures=new Set();
 for(const id of expansionRegionIds)for(let i=0;i<6;i++){
  const p=expansionSite(id,i);keys.add(p.key);
  assert.deepEqual(p,expansionSite(id,i));
  assert.ok(p.far<=475&&p.far>=75&&p.half<=145);
  assert.equal(expansionHeight(p,0,0),0);
  const heights=[];
  for(let x=-p.half;x<=p.half;x+=4)for(let z=-p.far;z<=0;z+=4){
   const y=expansionHeight(p,x,z);assert.ok(Number.isFinite(y)&&y>=0&&y<=p.relief*1.55+1e-9);
   if(expansionWater(p,x,z))assert.equal(y,0);
   heights.push(y.toFixed(3));
  }
  signatures.add([p.ground,p.treeCount,p.shape,...heights].join(","));
  if(p.water){assert.equal(expansionWater(p,p.water.x,p.water.z),true);assert.equal(expansionHeight(p,p.water.x,p.water.z),0);}
  else assert.equal(expansionWater(p,0,-25),false);
 }
 assert.equal(keys.size,72);assert.equal(signatures.size,72);
});
test("unknown and invalid fields fail closed",()=>{
 for(const id of ["ohio","serengeti","unknown"])assert.equal(expansionSite(id,0),null);
 for(const i of [-1,6,1.5,"1",null])assert.equal(expansionSite("colorado",i),null);
});

import {visitorHabitat,visitorLandscapeProps,visitorUnderstory,visitorGrassTufts,visitorWeather} from "../src/v4Habitat.js";
import {regionSlot} from "../src/v4RegionSlots.js";
test("all new fields populate shared collision cover, dry lanes, and deterministic habitat-specific weather",()=>{
 const signatures=new Set(),vegetation=new Set();
 for(const id of expansionRegionIds)for(let site=0;site<6;site++){
  const slot=regionSlot(id),p=visitorHabitat(slot,site);
  assert.equal(p.key,id+"/"+site);vegetation.add(p.treeKind);
  const solid=visitorLandscapeProps(p,slot),under=visitorUnderstory(p,slot,solid),grass=visitorGrassTufts(p,slot);
  assert.ok(solid.length>65);assert.ok(under.length>0);assert.ok(grass.length>2500);
  for(const o of [...solid,...under]){
   assert.equal(expansionWater(p,o.x,o.z),false);
   assert.ok(Math.abs(o.x)<p.half&&-o.z<=p.far);
  }
  for(const [x,z,h] of grass)if(expansionWater(p,x,z))assert.equal(h,.001);
  signatures.add(JSON.stringify(solid.slice(0,3)));
  const weather=visitorWeather(slot,p.key,600,4);assert.deepEqual(weather,visitorWeather(slot,p.key,600,4));
  assert.ok(weather.fog>=1&&weather.light>0&&weather.wind>=0&&weather.wind<8);
 }
 assert.equal(signatures.size,72);assert.ok(vegetation.size>=6);
 assert.equal(visitorWeather(regionSlot("florida"),"test",600,6).season,"Wet season");
 assert.equal(visitorWeather(regionSlot("florida"),"test",600,0).season,"Dry season");
});

test("staged channels, lakes and marshes use bounded physical shoreline geometry",()=>{
 const kinds=new Set();
 for(const id of expansionRegionIds)for(let site=0;site<6;site++){
  const p=expansionSite(id,site),b=expansionWaterBoundary(p);
  if(!p.water){assert.deepEqual(b,[]);continue;}
  const w=p.water;kinds.add(w.kind);assert.equal(b.length,96);
  assert.deepEqual(b,expansionWaterBoundary(p));
  assert.ok(b.every(([x,z])=>Math.abs(x)<p.half&&-z<p.far&&z<-10));
  assert.equal(expansionWater(p,w.x,w.z),true);assert.equal(expansionHeight(p,w.x,w.z),0);
  if(w.kind==="channel"){
   for(const v of [-.8,-.5,.25,.8]){
    const z=w.z+v*w.rz,x=w.x+w.bend*Math.sin(Math.PI*v);
    assert.equal(expansionWater(p,x,z),true);assert.equal(expansionHeight(p,x,z),0);
    assert.equal(expansionWater(p,x+w.rx*2,z),false);
   }
  }
  for(const i of [0,24,48,72]){
   const [x,z]=b[i],cx=w.x+(w.kind==="channel"?w.bend*Math.sin(Math.PI*(z-w.z)/w.rz):0);
   assert.ok(Number.isFinite(cx));
   if(i%48===0){assert.equal(expansionWater(p,(x+cx)/2,z),true);assert.equal(expansionWater(p,2*x-cx,z),false);}
  }
 }
 assert.deepEqual([...kinds].sort(),["channel","lake","marsh"]);
});


test("Colorado atlas benchmark has real dry valley, enclosing relief and connected tarn",()=>{
 const p=expansionSite("colorado",0);
 assert.equal(p.name,"Aspen draw");
 assert.equal(p.water.kind,"lake");
 assert.equal(expansionHeight(p,0,0),0);
 for(let d=0;d<=100;d+=2)assert.equal(expansionWater(p,0,-d),false);
 assert.equal(expansionWater(p,p.water.x,p.water.z),true);
 assert.equal(expansionHeight(p,p.water.x,p.water.z),0);
 for(const d of [55,75,100]){
  const floor=expansionHeight(p,0,-d);
  assert.ok(expansionHeight(p,-60,-d)>floor+3);
  assert.ok(expansionHeight(p,60,-d)>floor+3);
 }
 const b=expansionWaterBoundary(p);
 assert.equal(b.length,96);
 assert.ok(b.every(([x,z])=>x>0&&z<-10));
 for(let i=1;i<=5;i++)assert.equal(expansionSite("colorado",i).water,null);
});


test("Colorado near shore is exposed to the observer by physical terrain, not a painted lake",()=>{
 const p=expansionSite("colorado",0),w=p.water;
 assert.ok(w.z+w.rz<-10&&w.z+w.rz>-20);
 assert.ok(w.x-w.rx>=5);
 assert.ok(p.groves.some(g=>g.x<-8&&g.z>-25));
 for(let i=1;i<20;i++){
  const f=i/20,x=w.x*f,z=w.z*f;
  assert.ok(expansionHeight(p,x,z)<1.46*(1-f)+.012*f,
   "terrain hides the actual water surface at "+f);
 }
});

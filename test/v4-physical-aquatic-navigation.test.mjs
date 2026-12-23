import test from 'node:test';import assert from 'node:assert/strict';
import {createWetNavigationSpace,aquaticMediumAt,createAmphibiousNavigationSpace,planAquaticNavigation,validAquaticNavigation,sampleAquaticNavigation} from '../src/v4AquaticNavigation.js';
import {navigationSegmentClear} from '../src/v4Navigation.js';
import {expansionSite,expansionWater,expansionBedHeight,expansionWaterSurfaceY} from '../src/v4ExpansionTerrain.js';
test('swimmer occupancy requires actual entire footprint depth, and default dry planner still refuses water',()=>{
 const p=expansionSite('florida',0),w=p.water,space={bounds:{minX:-p.half,maxX:p.half,minZ:-p.far,maxZ:-2},obstacles:[],water:(x,z)=>expansionWater(p,x,z)};
 const surface=(x,z)=>space.water(x,z)?expansionWaterSurfaceY:null,depth=(x,z)=>space.water(x,z)?surface(x,z)-expansionBedHeight(p,x,z):0;
 const a={x:w.x,z:w.z},b={x:w.x+.6,z:w.z},dry={x:0,z:-3};
 assert.equal(aquaticMediumAt(a,space,surface,depth,.4,.3),'swim');assert.equal(aquaticMediumAt(dry,space,surface,depth,.4,.3),'land');
 const wet=createWetNavigationSpace(space,surface,depth,.4,.3);assert.ok(wet);assert.ok(navigationSegmentClear(a,b,wet,.4));assert.equal(navigationSegmentClear(a,b,space,.4),false);
 assert.equal(navigationSegmentClear(dry,a,wet,.4),false);
 assert.equal(createWetNavigationSpace(space,surface,()=>NaN,.4,.3).water(a.x,a.z),true);
 const route=planAquaticNavigation(a,b,space,surface,depth,{padding:.4,minimumDepth:.3});assert.ok(validAquaticNavigation(route,space,surface,depth));
 const end=sampleAquaticNavigation(route,route.length,space,surface,depth);assert.equal(end.medium,'swim');assert.ok(end.depthM>.3);
 assert.equal(validAquaticNavigation(route,space,surface,()=>.01),false);
});
test('amphibious route across real staged bank has grounded shore samples and wet swimming samples without fake depth',()=>{
 const p=expansionSite('louisiana',0),w=p.water,space={bounds:{minX:-p.half,maxX:p.half,minZ:-p.far,maxZ:-2},obstacles:[],water:(x,z)=>expansionWater(p,x,z)};
 const surface=(x,z)=>space.water(x,z)?expansionWaterSurfaceY:null,depth=(x,z)=>space.water(x,z)?surface(x,z)-expansionBedHeight(p,x,z):0;
 const from={x:w.x,z:w.z+w.rz+2},to={x:w.x,z:w.z};
 const route=planAquaticNavigation(from,to,space,surface,depth,{padding:.5,minimumDepth:.35,amphibious:true});
 assert.ok(route&&validAquaticNavigation(route,space,surface,depth));
 const samples=Array.from({length:120},(_,i)=>sampleAquaticNavigation(route,route.length*i/119,space,surface,depth));
 assert.deepEqual([...new Set(samples.map(q=>q.medium))],['land','shore','swim']);
 assert.equal(samples[0].waterSurfaceY,null);assert.ok(samples.at(-1).depthM>.35);assert.equal(samples.at(-1).waterSurfaceY,.012);
 const malformed=createAmphibiousNavigationSpace(space,()=>null,depth,.5,.35);assert.equal(malformed.water(to.x,to.z),true);
});
test('tampered aquatic route cannot be sampled through a new rock or erased valid depth',()=>{
 const space={bounds:{minX:-10,maxX:10,minZ:-10,maxZ:10},obstacles:[],water:()=>true},s=()=>.012,d=()=>1;
 const route=planAquaticNavigation({x:-3,z:0},{x:3,z:0},space,s,d,{padding:.35,minimumDepth:.4});
 assert.ok(route&&sampleAquaticNavigation(route,2,space,s,d));
 assert.equal(sampleAquaticNavigation({...route,length:1},2,space,s,d),null);
 assert.equal(sampleAquaticNavigation(route,2,{...space,obstacles:[{x:0,z:0,r:1}]},s,d),null);
 assert.equal(sampleAquaticNavigation(route,2,space,s,()=>0),null);
});
test('malformed saved aquatic route points fail closed without throwing during restoration',()=>{
 const space={bounds:{minX:-10,maxX:10,minZ:-10,maxZ:10},obstacles:[],water:()=>true},s=()=>.012,d=()=>1;
 const route=planAquaticNavigation({x:-3,z:0},{x:3,z:0},space,s,d,{padding:.35,minimumDepth:.4});
 assert.ok(route);
 for(const path of [[null,{x:3,z:0}],[{x:-3,z:0},null],[{x:-3,z:0},{x:NaN,z:0}],[{x:-3,z:0},{x:"3",z:0}]]){
  assert.equal(validAquaticNavigation({...route,path},space,s,d),false);
  assert.equal(sampleAquaticNavigation({...route,path},2,space,s,d),null);
 }
});
test('physical route exposes minimum footprint depth, not only deep center water',()=>{
 const p=expansionSite('florida',0),w=p.water,space={bounds:{minX:-p.half,maxX:p.half,minZ:-p.far,maxZ:-2},obstacles:[],water:(x,z)=>expansionWater(p,x,z)};
 const surface=(x,z)=>space.water(x,z)?expansionWaterSurfaceY:null,depth=(x,z)=>space.water(x,z)?surface(x,z)-expansionBedHeight(p,x,z):0;
 const route=planAquaticNavigation({x:w.x-w.rx-2,z:w.z},{x:w.x,z:w.z},space,surface,depth,{amphibious:true,padding:1.5,minimumDepth:.45});
 assert.ok(route);
 const samples=Array.from({length:100},(_,i)=>sampleAquaticNavigation(route,route.length*i/99,space,surface,depth));
 assert.ok(samples.every(s=>Number.isFinite(s.footprintMinDepthM)&&s.footprintMinDepthM>=0&&s.footprintMinDepthM<=s.depthM+1e-8));
 assert.equal(samples[0].footprintMinDepthM,0);
 assert.ok(samples.some(s=>s.medium==='shore'&&s.depthM>.45&&s.footprintMinDepthM<.45));
 assert.ok(samples.at(-1).footprintMinDepthM>=.45);
});

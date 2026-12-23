import test from 'node:test';import assert from 'node:assert/strict';
import * as nav from '../src/v4AquaticNavigation.js';
test('shared buoyancy supports actual floor and smooth wading transition without teleporting',()=>{
 assert.equal(typeof nav.amphibiousSupport,'function');
 const dry=nav.amphibiousSupport({groundRootY:.02,waterSurfaceY:null,depthM:0,immersionM:.34,transitionM:.18});
 assert.deepEqual(dry,{rootY:.02,swimBlend:0});
 let previous=0,prevBlend=0;
 for(let i=0;i<=100;i++){
  const depth=i*.01,ground=-depth;
  const p=nav.amphibiousSupport({groundRootY:ground,waterSurfaceY:0,depthM:depth,immersionM:.34,transitionM:.18});
  assert.ok(p.rootY>=ground&&p.rootY<=0);
  assert.ok(Math.abs(p.rootY-previous)<=.01000001);
  assert.ok(p.swimBlend>=prevBlend&&p.swimBlend<=1);
  previous=p.rootY;prevBlend=p.swimBlend;
 }
 assert.equal(previous,-.34);assert.equal(prevBlend,1);
});
test('invalid or unavailable water cannot raise or submerge an actor',()=>{
 assert.equal(typeof nav.amphibiousSupport,'function');
 const base={groundRootY:0,waterSurfaceY:.01,depthM:1,immersionM:.34,transitionM:.18};
 assert.deepEqual(nav.amphibiousSupport({...base,depthM:0,waterSurfaceY:10}),{rootY:0,swimBlend:0});
 for(const patch of [{groundRootY:NaN},{waterSurfaceY:NaN},{depthM:-1},{depthM:Infinity},{immersionM:0},{transitionM:0},{waterSurfaceY:null}]){
  assert.equal(nav.amphibiousSupport({...base,...patch}),null);
 }
});

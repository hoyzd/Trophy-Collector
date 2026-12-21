import test from "node:test";
import assert from "node:assert/strict";
import {regionIds,regionSlot,regionId,regionKey,isVisitorSlot} from "../src/v4RegionSlots.js";
import {expansionSiteForSlot,expansionRegionIds} from "../src/v4ExpansionTerrain.js";
import {visitorWeather,disturbVisitor,visitorPressureValid} from "../src/v4Habitat.js";
import {habitat,expandVisitorCensus,validWildlife} from "../src/population.js";
import {regions} from "../src/game.js";
test("stable legacy slots and append-only expansion field mapping",()=>{
 assert.deepEqual(regionIds.slice(0,8),["serengeti","rift-valley","okavango","kalahari","west-congo","east-congo","reserve","ohio"]);
 assert.deepEqual(regionIds.slice(8),expansionRegionIds);
 for(let i=0;i<20;i++){assert.equal(regionSlot(regionId(i)),i);assert.equal(regionKey(String(i)),i);}
 for(const k of ["00","08","20","-1","1e1"," 10","constructor"])assert.equal(regionKey(k),null);
 assert.equal(isVisitorSlot(7),false);
 for(let i=8;i<20;i++)for(let j=0;j<6;j++)assert.equal(expansionSiteForSlot(i,j).id,regionId(i));
 assert.equal(expansionSiteForSlot(7,0),null);
});
test("new weather is repeatable and Ohio remains separate",()=>{
 for(let i=8;i<20;i++)for(let m=0;m<12;m++){
  const v=visitorWeather(i,"test",90,m);assert.ok(v&&Number.isFinite(v.light));
  assert.deepEqual(v,visitorWeather(i,"test",90,m));
 }
 assert.equal(visitorWeather(7,"test",90),null);
 assert.equal(visitorWeather(8,"test",90,0).season,"Winter");
 assert.equal(visitorWeather(14,"test",90,0).season,"Summer");
});
test("double-digit wildlife save supports existing residents but not unknown or inactive registries",()=>{
 // Test fixture only: a known species in a synthetic expansion registry.
 const account={},registry=regions.slice();registry[10]=[regions[0][0]];
 const w=habitat(account,10,registry[10],"a".repeat(32));
 const before=w.regions[10][registry[10][0].name].map(a=>a.seed);
 assert.equal(expandVisitorCensus(w,10,registry[10]),true);
 assert.equal(disturbVisitor(w,10,25),true);
 assert.equal(visitorPressureValid(w),true);
 assert.equal(validWildlife(w,registry),true);
 assert.equal(validWildlife(JSON.parse(JSON.stringify(w)),registry),true);
 assert.equal(validWildlife(w,regions),false);
 assert.deepEqual(w.regions[10][registry[10][0].name].slice(0,before.length).map(a=>a.seed),before);
 w.visitorCensus["010"]=1;assert.equal(validWildlife(w,registry),false);
});

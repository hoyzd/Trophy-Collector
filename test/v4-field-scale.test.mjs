import test from "node:test";
import assert from "node:assert/strict";
import {fieldView,legacyView,fieldCoordinate,visitorExitLimit} from "../src/v4FieldScale.js";
import {visitorHabitat,visitorEntry,visitorExit} from "../src/v4Habitat.js";
import {expansionRegionIds,expansionSite} from "../src/v4ExpansionTerrain.js";
test("legacy fields enlarge with biome-specific sightlines; Ohio stays independent",()=>{
 const p=Array.from({length:7},(_,i)=>visitorHabitat(i));
 assert.equal(legacyView(7),null);
 assert.ok(p[0].far>=350&&p[3].far>=400&&p[5].far<=150&&p[5].fog>p[0].fog);
 for(const v of p){
  assert.ok(v.far>=100&&v.far<=fieldView.farMax);
  assert.ok(-visitorEntry(v,()=>.99).z>v.far*.9);
  assert.ok(-visitorEntry(v,()=>.1).z<25);
  assert.ok(visitorExitLimit(v)>Math.abs(visitorExit(v,{x:0,z:-30}).x));
 }
});
test("expansion fields use the same envelope without uniform sightlines",()=>{
 const all=expansionRegionIds.flatMap(id=>Array.from({length:6},(_,i)=>expansionSite(id,i)));
 assert.equal(all.length,72);
 assert.ok(expansionSite("australian-outback",0).far>400);
 assert.ok(expansionSite("brazil",0).far<150);
 assert.ok(new Set(all.map(p=>p.far)).size>20);
 assert.ok(all.every(p=>Math.hypot(visitorExitLimit(p),p.far+3)<fieldView.groundHalf));
});
test("near ground resolution and distant mesh bounds match camera",()=>{
 assert.equal(fieldCoordinate(0),0);
 assert.equal(fieldCoordinate(60),60);
 assert.equal(fieldCoordinate(-120),-fieldView.groundHalf);
 assert.equal(fieldCoordinate(120),fieldView.groundHalf);
 assert.ok(fieldView.cameraFar>fieldView.skyRadius&&fieldView.skyRadius>Math.SQRT2*fieldView.groundHalf);
});

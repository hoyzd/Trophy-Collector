import test from "node:test";import assert from "node:assert/strict";
import {species,fauna,regions} from "../src/game.js";
import {deer} from "../src/reserve.js";
import {genetics,validGenes,traits} from "../src/genetics.js";
import {expansionMammals,expansionMammalGroupMax} from "../src/v4ExpansionMammals.js";
import {herdGoal} from "../src/population.js";
import {supported} from "../src/wildlife.js";
import {candidateCoatIndex,candidateCoatKinds} from "../src/v4ExpansionCandidateCoat.js";
test("approved mammal definitions are appended without shifting existing saved identities",()=>{
 assert.deepEqual(species.slice(0,fauna.length+deer.length),[...fauna,...deer]);
 assert.deepEqual(species.slice(fauna.length+deer.length),expansionMammals);
 assert.equal(new Set(species.map(s=>s.name)).size,species.length);
 for(const spec of expansionMammals){
  assert.ok(traits[spec.name]);assert.equal(herdGoal(spec),expansionMammalGroupMax[spec.name]);
  assert.equal(supported(spec),true); // binary is now local; incomplete regional roster remains locked
  assert.ok(regions.slice(8).every(r=>!r.includes(spec)));
 }
});
test("physical model scale, age, sex and inherited mass are deterministic",()=>{
 for(const spec of expansionMammals){
  const seed="ab".repeat(16);
  const adult=genetics(spec,seed,0,false,{months:96,sex:"Male"}),young=genetics(spec,seed,0,false,{months:2,sex:"Female"});
  assert.ok(validGenes(adult)&&validGenes(young));assert.equal(adult.unit,adult.size);
  assert.ok(adult.kg>young.kg&&adult.unit>young.unit);assert.equal(adult.feature,undefined);
  assert.deepEqual(adult,genetics(spec,seed,0,false,{months:96,sex:"Male"}));
 }
 assert.deepEqual(candidateCoatKinds.map(coat=>candidateCoatIndex({coat})),[0,1,2,3,4,5]);
});

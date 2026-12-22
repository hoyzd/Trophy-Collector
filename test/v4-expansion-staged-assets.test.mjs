import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {createHash} from "node:crypto";
import {expansionMammals,expansionMammalTraits,expansionMammalGroupMax} from "../src/v4ExpansionMammals.js";
import {expansionMammalModels} from "../src/v4ExpansionMammalModels.js";
import {genetics,validGenes,traits} from "../src/genetics.js";
import {herdGoal} from "../src/population.js";
import {species,regions} from "../src/game.js";
import {supported} from "../src/wildlife.js";
import {prepareExpansionMammalPreview} from "../src/v4ExpansionMammalPreview.js";
test("all four existing candidate bodies are immutable, licensed, articulated, textured and remain unavailable in live rosters",()=>{
 const manifest=JSON.parse(readFileSync(new URL("../src/assets/expansion/manifest.json",import.meta.url)));
 assert.equal(manifest.length,4);
 for(const spec of expansionMammals){
  const row=manifest.find(m=>m.species===spec.name),asset=expansionMammalModels[spec.name];
  assert.equal(row.license,"CC0-1.0");assert.equal(row.released,false);assert.equal(row.coatReviewPending,true);
  const b=readFileSync(new URL("../src/assets/"+asset.file,import.meta.url));
  assert.equal(b.subarray(0,4).toString(),"glTF");
  assert.equal(createHash("sha256").update(b).digest("hex"),asset.sha256);assert.equal(row.sha256,asset.sha256);
  const gltf=JSON.parse(b.subarray(20,20+b.readUInt32LE(12)).toString("utf8"));
  assert.ok(gltf.skins?.length>0);assert.ok(gltf.images?.length>0);
  const clips=new Set(gltf.animations.map(x=>x.name));
  for(const clip of ["Walk","Run","Alert","Idle"])assert.ok(clips.has(clip));
  assert.ok(!species.some(s=>s.name===spec.name));assert.ok(regions.every(r=>!r.includes(spec)));
  assert.equal(supported(spec),false);
 }
});
test("staged species share deterministic physical phenotype, age, sex and species social maxima without changing existing IDs",async()=>{
 for(const spec of expansionMammals){
  assert.equal(traits[spec.name],expansionMammalTraits[spec.name]);assert.equal(herdGoal(spec),expansionMammalGroupMax[spec.name]);
  const seed="ab".repeat(16),life={months:72,sex:"Male"};
  const g=genetics(spec,seed,0,false,life),juvenile=genetics(spec,seed,0,false,{months:2,sex:"Female"});
  assert.ok(validGenes(g)&&validGenes(juvenile));assert.equal(g.unit,g.size);
  assert.ok(g.kg>juvenile.kg&&g.unit>juvenile.unit);assert.equal(g.feature,undefined);
  assert.deepEqual(g,genetics(spec,seed,0,false,life));
 }
 await assert.rejects(prepareExpansionMammalPreview("Bighorn sheep"),/No staged body/);
});

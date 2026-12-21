import test from "node:test";import assert from "node:assert/strict";
import {expansionMammals} from "../src/v4ExpansionMammals.js";
import {mammalBodyScore,mammalScoreWeights} from "../src/v4ExpansionMammalScore.js";
import {genetics} from "../src/genetics.js";
import {pigment} from "../src/dna.js";
test("body trophies use species-specific weights and actual phenotype",()=>{
 for(const spec of expansionMammals){
  const g=genetics(spec,"bc".repeat(16),0,false,{months:90,sex:"Male"});
  assert.equal(g.score,mammalBodyScore(spec,g));
  assert.ok(mammalBodyScore(spec,{...g,kg:g.kg*1.25})>g.score);
  assert.ok(mammalBodyScore(spec,{...g,frame:g.frame*1.2})>g.score);
  assert.equal(mammalBodyScore(spec,{...g,coat:"Albino"}),g.score);
  assert.ok(Math.abs(mammalScoreWeights[spec.name].reduce((a,b)=>a+b,0)-1)<1e-9);
 }
});
test("each expansion mammal can inherit all six supported coat categories",()=>{
 for(const spec of expansionMammals){
  for(const coat of ["Albino","Leucistic","Piebald","Melanistic"])assert.equal(pigment(spec,{[coat]:true,tone:.5}),coat);
  assert.equal(pigment(spec,{tone:.95}),"Pale");
  assert.equal(pigment(spec,{tone:.5}),"Natural");
 }
});

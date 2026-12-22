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

import {trophyScoreCutoffs,trophyTier,trophyRarity,trophyBonus} from "../src/genetics.js";
import {wildlifeRevision} from "../src/v4WildlifeFoundation.js";
test("every mammal and sex reaches all eight shared rarity labels without inheriting deer thresholds",()=>{
 for(const spec of expansionMammals)for(const sex of ["Male","Female"])for(const generatorVersion of [undefined,wildlifeRevision]){
  const g=genetics(spec,"cd".repeat(16),0,false,{sex,months:120,generatorVersion});
  const mature={...g,maturity:1},cut=trophyScoreCutoffs(spec,mature);
  assert.ok(cut[0]<cut[1]&&cut[1]<cut[2]);
  for(let tier=0;tier<5;tier++)assert.equal(trophyTier({spec,g:{...mature,tier,score:cut[0]-1}}),tier);
  for(let i=0;i<3;i++)assert.equal(trophyTier({spec,g:{...mature,tier:4,score:cut[i]}}),5+i);
  const entry={spec,g:{...mature,tier:4,score:cut[2]}};
  assert.equal(trophyRarity(entry),"Unicorn");assert.equal(trophyBonus(entry).credits,5);
  assert.equal(trophyTier({...entry,g:{...entry.g,maturity:.8}}),4);
  assert.equal(trophyTier({...entry,boss:true}),4);
  assert.equal(trophyTier({...entry,g:{...entry.g,coat:"Albino"}}),7);
 }
});

import {candidateMarking} from "../src/v4ExpansionCandidateCoat.js";
test("individual coat markings are stable and derived from identity rather than encounter time",()=>{
 const a={seed:"ab".repeat(16),dna:"cd".repeat(46)};
 assert.deepEqual(candidateMarking(a),candidateMarking({...a}));
 assert.notDeepEqual(candidateMarking(a),candidateMarking({...a,seed:"ef".repeat(16)}));
 assert.notDeepEqual(candidateMarking(a),candidateMarking({...a,dna:"00".repeat(46)}));
});

import {candidateMammalShape,candidateCubSpots} from "../src/v4ExpansionMammalShape.js";
test("candidate juveniles differ in true rendered proportions, and cougar cub markings fade with age",()=>{
 for(const spec of expansionMammals){
  const seed="ed".repeat(16),adult=genetics(spec,seed,0,false,{months:94,sex:"Male"});
  const young=genetics(spec,seed,0,false,{months:3,sex:"Female"});
  const a=candidateMammalShape(spec.name,adult),b=candidateMammalShape(spec.name,young);
  assert.ok(b.unit<a.unit&&b.frame<a.frame&&b.head[1]>a.head[1]&&b.ear>a.ear);
  assert.deepEqual(b,candidateMammalShape(spec.name,young));
  assert.equal(candidateCubSpots(spec.name,adult),0);
  if(spec.name==="Mountain lion")assert.ok(candidateCubSpots(spec.name,young)>0);
  else assert.equal(candidateCubSpots(spec.name,young),0);
 }
});

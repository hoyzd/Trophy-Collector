import test from "node:test";
import assert from "node:assert/strict";
import {genome} from "../../../src/dna.js";
import {candidateSpecies,candidatePhenotype,measuredCandidateSpan} from "./phenotype.mjs";
const seed="ab".repeat(16),dna=genome(seed);
const identity=(sex,months)=>({seed,dna,sex,months,condition:1});
test("uses canonical saved DNA and persistent seed, refuses unknown or fabricated values",()=>{
 for(const [id,c] of Object.entries(candidateSpecies)){
  const i=identity("Male",c.matureMonths),a=candidatePhenotype(id,i),b=candidatePhenotype(id,{...i});
  assert.deepEqual(a,b);assert.equal(a.identity,seed);assert.equal(a.dna,dna);assert.ok(a.reviewOnly);
  assert.equal(candidatePhenotype(id,{...i,dna:"missing"}),null);assert.equal(candidatePhenotype(id,{...i,months:-1}),null);
  assert.equal(candidatePhenotype(id,{...i,seed:"new"}),null);
 }
 assert.equal(candidatePhenotype("unrelated",identity("Male",20)),null);
});
test("species-specific adult dimorphism reverses for the two giant snakes, juvenile growth remains bounded",()=>{
 for(const [id,c] of Object.entries(candidateSpecies)){
  const a=candidatePhenotype(id,identity("Male",c.matureMonths)),f=candidatePhenotype(id,identity("Female",c.matureMonths)),j=candidatePhenotype(id,identity("Male",0));
  assert.ok(j.scale.every((s,i)=>s<a.scale[i]));
  const old=candidatePhenotype(id,identity("Male",c.maximumMonths));
  if(["drake","goose","tom","ptarmigan","grouse"].includes(c.marking))assert.equal(old.scale[0],a.scale[0]);else assert.ok(old.scale[0]>a.scale[0]);assert.ok(j.juvenile>a.juvenile);
  if(id==="green-anaconda"||id==="burmese-python")assert.ok(f.scale[0]>a.scale[0]);else assert.ok(a.scale[0]>f.scale[0]);
 }
 for(const id of ["mallard-duck","wild-turkey"]){
  const p=candidatePhenotype(id,identity("Female",36));assert.ok(p.blockers.some(x=>x.includes("female/juvenile")));
 }
});
test("geometry-first measurement refuses mismatched scale and grants no fake score or rarity",()=>{
 const p=candidatePhenotype("american-alligator",identity("Male",120));
 const base=[[0,0,0],[2,0,0],[0,1,0],[0,0,1],[2,1,1]];
 const actual=base.map(a=>a.map((x,i)=>x*p.scale[i]));
 const m=measuredCandidateSpan(actual,base,p);
 assert.equal(m.identity,seed);assert.equal(m.trophyScore,null);assert.equal(m.rarity,null);
 assert.ok(m.modelSpanM[0]>0);assert.ok(m.estimatedModelMassKg>0);
 assert.equal(measuredCandidateSpan(base,base,{...p,scale:[3,3,3]}),null);
 assert.equal(measuredCandidateSpan([],base,p),null);
});

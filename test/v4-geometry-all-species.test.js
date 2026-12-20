import test from "node:test";
import assert from "node:assert/strict";
import {species} from "../src/game.js";
import {traits,validGenes} from "../src/genetics.js";
import {formation,measure} from "../src/trophy.js";
import {geometryFirstGenes} from "../src/v4GeometryGenetics.js";
import {measureCrownV1} from "../src/v4CrownMeasure.js";
import {capturePhenotype} from "../src/v4Phenotype.js";
const seed="0123456789abcdef0123456789abcdef";
for(const spec of species){
 test(spec.name+" new generation preserves phenotype across age, sex and season",()=>{
  for(const sex of ["Male","Female"])for(const month of [1,5,9])for(const fraction of [.1,.45,.85]){
   const months=Math.max(1,Math.round(traits[spec.name][1]*12*fraction));
   const out=geometryFirstGenes(spec,seed,{sex,month,months,year:3});
   assert.ok(out,spec.name+" generation");assert.ok(validGenes(out.genes));
   const parts=formation(spec,out.genes);
   const p=capturePhenotype(spec,out.genes,{bodyVersion:"test-fixture",parts,coat:out.genes.coat});
   assert.ok(p,spec.name+" phenotype");
   if(parts.length){
    assert.deepEqual(measureCrownV1(parts),measure(parts));
    assert.deepEqual(p.metrics,measure(parts));
   }else assert.equal(p.metrics,null);
  }
 });
}

import test from "node:test";
import assert from "node:assert/strict";
import {species} from "../src/game.js";
import {traits,validGenes} from "../src/genetics.js";
import {formation,measure} from "../src/trophy.js";
import {geometryFirstGenes,geometryFirstGenesV2} from "../src/v4GeometryGenetics.js";
import {wildlifeFamily} from "../src/v4WildlifeFoundation.js";
const seed="0123456789abcdef0123456789abcdef",dna="80".repeat(46);
const edit=(s,i,v)=>s.slice(0,4*i)+v+s.slice(4*i+4);
test("candidate crown potential does not change inherited body size or mass",()=>{
 const spec=species.find(s=>s.name==="Whitetail"),life={dna,months:72,year:6,month:9,farmRack:2};
 const a=geometryFirstGenesV2(spec,seed,life),b=geometryFirstGenesV2(spec,seed,{...life,dna:edit(dna,22,"ffff")});
 assert.equal(a.generatorVersion,2);assert.equal(a.genes.size,b.genes.size);assert.equal(a.genes.kg,b.genes.kg);
 assert.ok(b.genes.development>a.genes.development);
 assert.equal(geometryFirstGenes(spec,seed,life).generatorVersion,1);
});
for(const spec of species)test(spec.name+" candidate anatomy and geometry remain consistent",()=>{
 for(const sex of ["Male","Female"])for(const month of [1,5,9]){
  const life={dna,sex,month,year:3,months:Math.round(traits[spec.name][1]*12*.5)};
  const out=geometryFirstGenesV2(spec,seed,life);
  assert.ok(out&&validGenes(out.genes));
  assert.equal(out.genes.feature??null,wildlifeFamily(spec,traits[spec.name],sex).structure);
  const parts=formation(spec,out.genes);
  if(parts.length)assert.deepEqual(out.genes.metrics,measure(parts));
  else assert.equal(out.genes.metrics,undefined);
 }
});

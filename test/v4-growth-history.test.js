import test from "node:test";
import assert from "node:assert/strict";
import {genetics} from "../src/genetics.js";
import {deer} from "../src/reserve.js";
import {lifetimeAntlers} from "../src/v4GrowthHistory.js";
const spec=deer[0],seed="0123456789abcdef0123456789abcdef";
const animal=(months,year,revision=2)=>genetics(spec,seed,0,false,{months,year,month:9,sex:"Male",farmRack:2,generatorVersion:revision});
const entry=g=>({g,spec,r:{},mode:"Free Hunt"});
test("same individual lifetime reconstruction preserves recovered record and DNA",()=>{
 for(const revision of [1,2]){
  const g=animal(72,7,revision),e=entry(g),before=JSON.stringify(e);
  const frames=lifetimeAntlers(e);
  assert.equal(frames.length,6);
  assert.equal(frames[0].age,1);assert.equal(frames.at(-1).age,6);
  assert.ok(frames.slice(0,-1).every(f=>f.source.startsWith("Reconstructed")&&f.genes.seed===g.seed&&f.genes.dna===g.dna));
  assert.deepEqual(frames.at(-1).genes,g);
  frames[0].genes.score=0;assert.equal(JSON.stringify(e),before);
 }
});
test("recorded same-individual shed evidence wins; unrelated and future evidence is rejected",()=>{
 const g=animal(72,7),old=animal(48,5),e=entry(g);
 const shed=(genes,season)=>({spec,g:genes,r:{side:1,season}});
 const frames=lifetimeAntlers(e,[shed(old,5),shed({...old,seed:"f".repeat(32)},4),shed(g,7),shed(old,6)]);
 const row=frames.find(f=>f.season===5);
 assert.ok(row.source.startsWith("Recorded"));assert.deepEqual(row.genes,old);
 assert.equal(frames.filter(f=>f.source.startsWith("Recorded")).length,1);
});
test("invalid, named, female and non-cervid trophies do not fabricate growth",()=>{
 const e=entry(animal(72,7));
 for(const x of [{...e,boss:true},{...e,r:{legend:"white"}},{...e,r:{side:1}},{...e,g:{...e.g,sex:"Female"}},{...e,spec:{name:"Lion",type:"mane"}}])assert.deepEqual(lifetimeAntlers(x),[]);
 const changed={...e,g:{...e.g,score:e.g.score+999}};
 assert.equal(lifetimeAntlers(changed).length,1);
});

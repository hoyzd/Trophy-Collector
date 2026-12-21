import test from "node:test";
import assert from "node:assert/strict";
import {fresh,restore,species,regions} from "../src/game.js";
import {genetics} from "../src/genetics.js";
import {ohio} from "../src/farm.js";
import {habitat,express,advance,validWildlife} from "../src/population.js";
import {wildlifeRevision,validVariationDNA,founderVariation,inheritVariation} from "../src/v4WildlifeFoundation.js";
const key="ab".repeat(16),spec=species.find(s=>s.name==="Whitetail");
const dna="80".repeat(46),edit=(s,i,v)=>s.slice(0,4*i)+v+s.slice(4*i+4);
test("live expression split leaves body unchanged when only crown potential changes",()=>{
 const life={dna,sex:"Male",months:72,year:6,month:9,farmRack:2,generatorVersion:wildlifeRevision};
 const a=genetics(spec,key,0,false,life),b=genetics(spec,key,0,false,{...life,dna:edit(dna,22,"ffff")});
 assert.equal(a.size,b.size);assert.equal(a.kg,b.kg);assert.ok(b.development>a.development);
});
test("opt-in never changes existing resident identity, DNA, expression or prior saves",()=>{
 const s=fresh(),w=habitat(s.freeHunt,6,regions[6],key),a=w.regions[6].Whitetail[0];
 const before=structuredClone(a),g=express(w,spec,a);
 w.geneticsRevision=wildlifeRevision;
 assert.deepEqual(a,before);assert.deepEqual(express(w,spec,a),g);
 const restored=restore(JSON.stringify(s)).freeHunt.wildlife;
 assert.deepEqual(restored.regions[6].Whitetail[0],before);
 assert.deepEqual(express(restored,spec,restored.regions[6].Whitetail[0]),g);
});
test("new immigrants get persisted version and deterministic founder variation",()=>{
 const s=fresh(),w=habitat(s.freeHunt,6,regions[6],key);
 w.geneticsRevision=wildlifeRevision;w.regions[6].Whitetail=[];
 advance(w,30,species);
 const a=w.regions[6].Whitetail[0];assert.ok(a);assert.equal(a.generatorVersion,wildlifeRevision);
 assert.equal(a.variationDNA,founderVariation(a.seed));assert.ok(validVariationDNA(a.variationDNA));
 const g=express(w,spec,a),r=restore(JSON.stringify(s)).freeHunt.wildlife;
 assert.deepEqual(express(r,spec,r.regions[6].Whitetail[0]),g);
 r.regions[6].Whitetail[0].variationDNA="invalid";assert.equal(validWildlife(r,regions),false);
});
test("opt-in breeding persists real parent allele provenance, legacy alleles remain unknown",()=>{
 const s=fresh(),w=habitat(s.freeHunt,6,regions[6],key);
 w.geneticsRevision=wildlifeRevision;
 // Create a second region after opt-in; its founders have known alleles.
 habitat(s.freeHunt,0,regions[0],key);
 const legacy=new Set(w.regions[6].Whitetail.map(a=>a.seed));
 for(let i=0;i<36;i++)advance(w,30,species);
 const newDeer=w.regions[6].Whitetail.filter(a=>!legacy.has(a.seed));
 assert.ok(newDeer.length);assert.ok(newDeer.every(a=>a.generatorVersion===wildlifeRevision));
 for(const a of Object.values(w.regions[0]).flat()){
  assert.equal(a.generatorVersion,wildlifeRevision);
  if(a.parents.length===2){
   const group=Object.values(w.regions[0]).flat(),m=group.find(p=>p.seed===a.parents[0]),f=group.find(p=>p.seed===a.parents[1]);
   if(m&&f)assert.equal(a.variationDNA,inheritVariation(a.seed,m.variationDNA,f.variationDNA));
  }
 }
 assert.equal(validWildlife(w,regions),true);
});

test("disabling the trial cannot reroll a living revision-2 resident",()=>{
 const s=fresh(),w=habitat(s.freeHunt,6,regions[6],key);
 w.geneticsRevision=wildlifeRevision;w.regions[6].Whitetail=[];
 advance(w,30,species);
 const a=w.regions[6].Whitetail[0],before=structuredClone(a),g=express(w,spec,a);
 assert.equal(a.generatorVersion,wildlifeRevision);
 delete w.geneticsRevision;
 assert.deepEqual(express(w,spec,a),g);
 const restored=restore(JSON.stringify(s)).freeHunt.wildlife;
 assert.deepEqual(restored.regions[6].Whitetail[0],before);
 assert.deepEqual(express(restored,spec,restored.regions[6].Whitetail[0]),g);
 assert.equal(validWildlife(restored,regions),true);
});
test("multi-year genetics simulation remains deterministic across save reloads",()=>{
 const s=fresh(),w=habitat(s.freeHunt,6,regions[6],key);
 w.geneticsRevision=wildlifeRevision;
 habitat(s.freeHunt,0,regions[0],key);
 let checkpoint=restore(JSON.stringify(s));
 for(let year=0;year<4;year++){
  for(let month=0;month<12;month++){
   advance(w,30,species);
   advance(checkpoint.freeHunt.wildlife,30,species);
  }
  const r=checkpoint.freeHunt.wildlife;
  assert.equal(validWildlife(w,regions),true);
  assert.equal(validWildlife(r,regions),true);
  assert.deepEqual(r.regions,w.regions);
  for(const a of w.regions[6].Whitetail){
   const other=r.regions[6].Whitetail.find(x=>x.seed===a.seed);
   assert.deepEqual(express(r,spec,other),express(w,spec,a));
  }
  checkpoint=restore(JSON.stringify(checkpoint));
 }
});
test("revision-2 whitetail upper tail enlarges actual crown only",()=>{
 const base={dna:edit(dna,22,"ffff"),sex:"Male",months:60,year:5,month:9,farmRack:2};
 const legacy=genetics(spec,key,0,false,base);
 const a=genetics(spec,key,0,false,{...base,generatorVersion:wildlifeRevision});
 const b=genetics(spec,key,1,false,{...base,generatorVersion:wildlifeRevision});
 assert.equal(a.score,b.score);assert.equal(a.kg,b.kg);assert.equal(a.coat,b.coat);
 assert.ok(a.development>legacy.development);
 assert.equal(a.scale,a.length/54);
 const ordinary=genetics(spec,key,0,false,{...base,dna,generatorVersion:wildlifeRevision});
 assert.ok(a.score>ordinary.score);
});
test("release activation affects only newly generated Ohio whitetails",()=>{
 const s=fresh(),w=habitat(s.freeHunt,ohio,regions[ohio],key);
 const a=w.regions[ohio].Whitetail[0],before=structuredClone(a),genes=express(w,spec,a);
 habitat(s.freeHunt,ohio,regions[ohio],key,true);
 assert.equal(w.ohioGeneticsRevision,wildlifeRevision);
 assert.equal(w.geneticsRevision,undefined);
 assert.deepEqual(a,before);assert.deepEqual(express(w,spec,a),genes);
 habitat(s.freeHunt,0,regions[0],key,true);
 assert.ok(Object.values(w.regions[0]).flat().every(a=>a.generatorVersion===undefined));
 const existing=new Set(w.regions[ohio].Whitetail.map(x=>x.seed));
 let arrived;
 for(let i=0;i<36&&!arrived;i++){advance(w,30,species);arrived=w.regions[ohio].Whitetail.find(x=>!existing.has(x.seed));}
 assert.ok(arrived);assert.equal(arrived.generatorVersion,wildlifeRevision);
 const restored=restore(JSON.stringify(s)).freeHunt.wildlife;
 assert.equal(restored.ohioGeneticsRevision,wildlifeRevision);
 assert.equal(restored.regions[ohio].Whitetail.find(x=>x.seed===arrived.seed).generatorVersion,wildlifeRevision);
});

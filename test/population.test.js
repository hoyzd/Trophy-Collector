import assert from "node:assert/strict";
import test from "node:test";
import {fresh,restore,species,regions} from "../src/game.js";
import {plan,harvest,deploy} from "../src/free.js";
import {habitat,visitor,advance,express,collect,populationLimit,calendar} from "../src/population.js";
import {formation,measure} from "../src/trophy.js";
const key="a".repeat(32);
test("regional identity, save validation and permanent removal",()=>{
  let s=fresh(),h=plan(s,"reserve",[],0),spec=species[26];
  deploy(s.freeHunt,h);
  let w=habitat(s.freeHunt,6,h.species,key);
  const a=visitor(w,6,spec,0,new Set(),()=>0),g=express(w,spec,a);
  s=restore(JSON.stringify(s));
  w=s.freeHunt.wildlife;
  assert.deepEqual(express(w,spec,w.regions[6].Whitetail[0]),g);
  const animal={spec,record:a,genes:g,zones:["Lungs"]};
  harvest(s.freeHunt,h,animal,12);
  assert.equal(w.regions[6].Whitetail.length,5);
  advance(w,360*8,species);
  assert.ok(!w.regions[6].Whitetail.some(x=>x.seed===a.seed));
  assert.deepEqual(restore(JSON.stringify(s)).freeHunt.harvests[0].genes,g);
  w.regions[6].Elk[0].dna=null;
  assert.throws(()=>restore(JSON.stringify(s)));
});
test("shed geometry comes from the preceding hard rack, persists and pairs once",()=>{
  const s=fresh(),w=habitat(s.freeHunt,6,regions[6],key);
  advance(w,90,species);
  const ref=express(w,species[26],w.regions[6].Whitetail[0]);
  advance(w,30,species);
  const pair=w.ground.filter(x=>x.genes.seed===ref.seed);
  assert.equal(pair.length,2);
  assert.deepEqual(pair[0].metrics,measure(formation(species[26],ref,-1)));
  assert.equal(collect(w,pair[0]),"Shed collected");
  assert.equal(collect(w,pair[0]),false);
  assert.equal(collect(w,pair[1]),"Matching pair");
  advance(w,180,species);
  assert.equal(w.ground.length,0);
  assert.equal(restore(JSON.stringify(s)).freeHunt.wildlife.sheds.length,2);
});
test("100 years of all regions, breeding, depletion and recolonization",()=>{
  const s=fresh();
  regions.forEach((list,c)=>habitat(s.freeHunt,c,list,key));
  const w=s.freeHunt.wildlife;
  w.regions[0].Impala=[];
  const founders=w.serial;
  for(let year=0;year<100;year++){
    advance(w,360,species);
    for(const [c,region] of Object.entries(w.regions))for(const group of Object.values(region))
      assert.ok(group.length>=2&&group.length<=populationLimit(c));
  }
  assert.ok(w.serial>founders*4);
  assert.ok(w.regions[6].Elk.some(a=>a.parents.length===2));
  assert.equal(calendar(w).year,100);
  assert.ok(JSON.stringify(w).length<400000);
  assert.deepEqual(restore(JSON.stringify(s)),s);
});
import {observe} from "../src/population.js";
test("field notes preserve the first observation and two recent sightings after reload",()=>{
  const s=fresh(),w=habitat(s.freeHunt,6,regions[6],key);
  const a=w.regions[6].Whitetail[0];
  for(let i=0;i<5;i++){
    assert.equal(observe(w,a,"Observation "+i),true);
    assert.equal(observe(w,a,"Duplicate"),false);
    advance(w,30,species,new Set([a.seed]));
  }
  const loaded=restore(JSON.stringify(s)).freeHunt.wildlife;
  assert.deepEqual(loaded.regions[6].Whitetail[0].sightings.map(v=>v.tick),[9,12,13]);
  a.sightings[1].tick=14;
  assert.throws(()=>restore(JSON.stringify(s)));
});

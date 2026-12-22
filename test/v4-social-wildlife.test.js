import test from "node:test";
import assert from "node:assert/strict";
import {species} from "../src/game.js";
import {socialCompanion,visitorCompanions} from "../src/population.js";
const spec=name=>species.find(s=>s.name===name);
const record=(id,sex,age,herd=0,parents=[])=>({seed:id.repeat(32),sex,born:120-age,herd,parents,seen:119});
test("mature deer form bachelor groups outside the rut, not mixed adult groups",()=>{
 const buck=record("a","Male",72),peer=record("b","Male",48),doe=record("c","Female",48),fawn=record("d","Male",6);
 for(const name of ["Whitetail","Mule","Elk","Moose"]){
  const s=spec(name);
  if(s.type!=="deer")continue;
  assert.equal(socialCompanion(s,buck,peer,120,5),true);
  assert.equal(socialCompanion(s,buck,peer,120,9),false);
  assert.equal(socialCompanion(s,buck,doe,120,5),false);
  assert.equal(socialCompanion(s,doe,buck,120,5),false);
  assert.equal(socialCompanion(s,buck,fawn,120,5),false);
 }
});
test("mother and juvenile stay together even with separate herd indices",()=>{
 const dam=record("a","Female",48,0),young=record("b","Male",8,2,[dam.seed,"c".repeat(32)]);
 assert.ok(socialCompanion(spec("Whitetail"),dam,young,120,5));
 assert.ok(socialCompanion(spec("Whitetail"),young,dam,120,5));
 assert.ok(socialCompanion(spec("Bushpig"),dam,young,120,5));
 assert.equal(socialCompanion(spec("Okapi"),dam,young,120,5),false);
});
test("bushpig companions are actual resident family members, not solitary adult boars",()=>{
 const s=spec("Bushpig"),dam=record("a","Female",48),young=record("b","Male",8,0,[dam.seed,"c".repeat(32)]),boar=record("c","Male",48),peer=record("d","Female",36);
 const w={seconds:3600,regions:{4:{Bushpig:[dam,young,boar,peer]}},visitorCensus:{4:1}};
 const choices=visitorCompanions(w,4,s,dam,new Set(),3,()=>.5);
 assert.ok(choices.includes(young));
 assert.ok(!choices.includes(boar));
 assert.ok(choices.every(r=>w.regions[4].Bushpig.includes(r)));
 assert.deepEqual(visitorCompanions(w,4,s,boar,new Set(),3,()=>.5),[]);
});

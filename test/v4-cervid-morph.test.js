import test from "node:test";
import assert from "node:assert/strict";
import {geometryFirstGenes} from "../src/v4GeometryGenetics.js";
import {validGenes} from "../src/genetics.js";
import {formation,measure} from "../src/trophy.js";
import {deer} from "../src/reserve.js";
const seed="0123456789abcdef0123456789abcdef",dna="8080".repeat(23);
const life={dna,months:96,sex:"Male",month:9,antlerMorph:1};
const make=(s,options={})=>geometryFirstGenes(s,seed,{...life,...options}).genes;
const arc=p=>p.slice(1).reduce((n,v,i)=>n+Math.hypot(...v.map((x,k)=>x-p[i][k])),0);
const shape=p=>p.path.map(v=>v.map((x,k)=>(x-p.path[0][k])/arc(p.path)));
test("mule deer, elk and moose retain anatomical sockets and have deterministic revised contours",()=>{
 for(const s of deer.slice(1)){
  const old=make(s,{antlerMorph:undefined}),g=make(s),parts=formation(s,g),original=formation(s,old);
  assert.equal(old.antlerMorph,undefined);assert.equal(g.antlerMorph,1);
  assert.ok(validGenes(g));assert.deepEqual(g,make(s));
  assert.deepEqual(g.metrics,measure(parts));
  for(const side of [-1,1]){
   const p=parts.find(p=>p.side===side&&p.kind==="Beam"),o=original.find(p=>p.side===side&&p.kind==="Beam");
   assert.deepEqual(p.path[0],o.path[0]);assert.notDeepEqual(shape(p),shape(o));
   assert.equal(p.palm,o.palm);
  }
 }
});
test("inherited fork alleles change normalized beam geometry in each cervid",()=>{
 for(const s of deer.slice(1)){
  const g=make(s),b=make(s,{dna:dna.slice(0,48)+"ffff"+dna.slice(52)});
  assert.notDeepEqual(shape(formation(s,g)[0]),shape(formation(s,b)[0]));
 }
});
test("seasonal shedding, female exclusion, legacy whitetail and invalid revisions remain protected",()=>{
 for(const s of deer.slice(1)){
  const g=make(s,{month:2});assert.equal(g.stage,"Shed");assert.deepEqual(formation(s,g),[]);
  assert.equal(make(s,{sex:"Female"}).antlerMorph,undefined);
  assert.equal(validGenes({...make(s),antlerMorph:2}),false);
 }
 assert.equal(make(deer[0]).antlerMorph,undefined);
 assert.equal(geometryFirstGenes(deer[1],seed,{...life,antlerMorph:2}),null);
});

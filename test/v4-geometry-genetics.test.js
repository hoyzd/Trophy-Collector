import test from "node:test";
import assert from "node:assert/strict";
import {geometryFirstGenes} from "../src/v4GeometryGenetics.js";
import {deer} from "../src/reserve.js";
import {validGenes} from "../src/genetics.js";
import {formation,measure} from "../src/trophy.js";
const seed="0123456789abcdef0123456789abcdef";
test("geometry-first expression is repeatable and not altered by prep or rarity requests",()=>{
 const life={months:60,sex:"Male",farmRack:1};
 const a=geometryFirstGenes(deer[0],seed,life),b=geometryFirstGenes(deer[0],seed,{...life,prep:1,tier:6,boss:true});
 assert.deepEqual(a,b);assert.equal(validGenes(a.genes),true);
 assert.equal(a.genes.metrics.total,measure(formation(deer[0],a.genes)).total);
});
test("every cervid retains legacy-compatible genes and measured physical paths",()=>{
 for(let i=0;i<4;i++){
  const a=geometryFirstGenes(deer[i],seed,{months:60,sex:"Male"});
  assert.equal(validGenes(a.genes),true);
  assert.equal(a.genes.metrics.length,measure(formation(deer[i],a.genes)).length);
  const doe=geometryFirstGenes(deer[i],seed,{months:60,sex:"Female"});
  assert.equal(doe.genes.metrics,undefined);
 }
});
test("invalid identity or life data fail without altering old records",()=>{
 assert.equal(geometryFirstGenes(deer[0],"bad",{}),null);
 assert.equal(geometryFirstGenes(deer[0],seed,{health:2}),null);
 assert.equal(geometryFirstGenes(deer[0],seed,{months:-1}),null);
});

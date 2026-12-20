import test from "node:test";
import assert from "node:assert/strict";
import {deer} from "../src/reserve.js";
import {populationSamples,analyzePopulation} from "../src/v4PopulationCalibration.js";
test("actual generator samples are repeatable and cohort-specific",()=>{
 const a=populationSamples(deer[0],{count:24,seed:"fixture",ageMonths:60,farmRack:true});
 const b=populationSamples(deer[0],{count:24,seed:"fixture",ageMonths:60,farmRack:true});
 assert.deepEqual(a,b);assert.equal(a.length,24);
 assert.equal(a.every(x=>x.species==="Whitetail"&&Number.isFinite(x.value)),true);
 assert.equal(populationSamples(deer[0],{count:3,ageMonths:-1}),null);
});
test("held-out real geometry distribution has no undocumented top tier",()=>{
 const result=analyzePopulation(deer[0],{count:1000,ageMonths:60,farmRack:true});
 assert.equal(result.training,1000);assert.equal(result.holdout,1000);
 assert.equal(result.counts.reduce((a,b)=>a+b,0),1000);
 assert.equal(result.counts[6],0);assert.equal(result.highestTierWithheld,true);
});

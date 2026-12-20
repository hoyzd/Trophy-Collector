import test from "node:test";
import assert from "node:assert/strict";
import {deer} from "../src/reserve.js";
import {populationSamples} from "../src/v4PopulationCalibration.js";
test("geometry-first samples cannot mix with legacy cohorts",()=>{
 const base={count:20,ageMonths:60,farmRack:true,seed:"same"};
 const a=populationSamples(deer[0],base),b=populationSamples(deer[0],{...base,generator:"geometry-first"});
 assert.equal(a.length,20);assert.equal(b.length,20);
 assert.equal(a[0].cohort===b[0].cohort,false);
 assert.equal(a[0].value===b[0].value,false);
});
test("measured farm gross inches remain a separate game method",()=>{
 const a=populationSamples(deer[0],{count:10,ageMonths:60,farmRack:true,method:"farm-gross-inches-v1"});
 assert.equal(a.every(x=>x.method==="farm-gross-inches-v1"&&Number.isInteger(x.value)),true);
 assert.equal(populationSamples(deer[2],{count:10,ageMonths:60,method:"farm-gross-inches-v1"}),null);
});

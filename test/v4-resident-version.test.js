import test from "node:test";
import assert from "node:assert/strict";
import {tagNewResident,validResidentGenerator,expressVersionedResident} from "../src/v4ResidentVersion.js";
import {genetics} from "../src/genetics.js";
import {deer} from "../src/reserve.js";
const old={seed:"0123456789abcdef0123456789abcdef",sex:"Male",prep:0};
test("old residents never switch generator on load or season change",()=>{
 const life={months:60,month:9,farmRack:1};
 const a=expressVersionedResident(deer[0],old,life);
 assert.equal(a.generatorVersion,0);assert.deepEqual(a.genes,genetics(deer[0],old.seed,0,false,{...old,...life,dna:undefined}));
 assert.equal(old.generatorVersion,undefined);
});
test("only new tagged residents use geometry-first generation",()=>{
 const a=tagNewResident(old,true);
 assert.equal(validResidentGenerator(a),true);assert.equal(a.generatorVersion,1);
 assert.equal(expressVersionedResident(deer[0],a,{months:60}).source,"geometry-first");
 assert.equal(tagNewResident(a,true),null);
 assert.equal(validResidentGenerator({...a,generatorVersion:99}),false);
});

import test from "node:test";
import assert from "node:assert/strict";
import {geometryOffspring} from "../src/v4Inheritance.js";
import {genome,validDNA} from "../src/dna.js";
const seed="a".repeat(32),mother={seed:"b".repeat(32),species:"Whitetail",sex:"Female",dna:genome("mother")},father={seed:"c".repeat(32),species:"Whitetail",sex:"Male",dna:genome("father")};
const input={seed,species:"Whitetail",mother,father,born:20};
test("new offspring deterministically inherit both parent identities and DNA",()=>{
 const a=geometryOffspring(input);
 assert.deepEqual(a,geometryOffspring(input));assert.equal(validDNA(a.dna),true);
 assert.equal(a.dna,genome(seed,mother.dna,father.dna,0));
 assert.deepEqual(a.parents,[mother.seed,father.seed]);assert.equal(a.generatorVersion,1);
});
test("unknown, incompatible or duplicated parent identities fail without modifying parents",()=>{
 assert.equal(geometryOffspring({...input,father:{...father,species:"Elk"}}),null);
 assert.equal(geometryOffspring({...input,seed:mother.seed}),null);
 assert.equal(geometryOffspring({...input,mother:{...mother,sex:"Male"}}),null);
 assert.equal(mother.generatorVersion,undefined);
});

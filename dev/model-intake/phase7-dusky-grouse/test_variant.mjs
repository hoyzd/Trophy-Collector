import test from "node:test";import assert from "node:assert/strict";
import {genome} from "../../../src/dna.js";
import {reviewDuskyAdult} from "./adult_variant.mjs";
const seed="ab".repeat(16),dna=genome(seed),i=(sex,months)=>({seed,dna,sex,months});
test("adult same-species grouse resolves correct original male/female model and persists saved identity",()=>{
 const a=reviewDuskyAdult(i("Male",24)),b=reviewDuskyAdult(i("Female",24));
 assert.notEqual(a.path,b.path);assert.equal(a.id,"dusky-grouse-male");assert.equal(b.id,"dusky-grouse-female");assert.equal(a.identity,seed);assert.equal(b.dna,dna);
 assert.deepEqual(a,reviewDuskyAdult(i("Male",24)));assert.equal(a.releaseReady,false);assert.equal(a.rarity,null);assert.equal(b.pigmentVerified,false);
 assert.equal(reviewDuskyAdult(i("Female",6)),null);assert.equal(reviewDuskyAdult({...i("Male",24),dna:"bad"}),null);
});

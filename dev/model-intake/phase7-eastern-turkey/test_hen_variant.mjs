import test from "node:test";import assert from "node:assert/strict";
import {genome} from "../../../src/dna.js";import {reviewEasternAdult} from "./hen_variant.mjs";
const seed="ab".repeat(16),dna=genome(seed),i=(sex,months)=>({seed,dna,sex,months});
test("distinct adult Eastern female vs male model; no hen beard/spur value fabricated",()=>{
 const hen=reviewEasternAdult(i("Female",24)),tom=reviewEasternAdult(i("Male",24));
 assert.notEqual(hen.path,tom.path);assert.ok(hen.path.endsWith("eastern-turkey-hen.glb"));assert.equal(hen.id,seed);assert.equal(hen.dna,dna);
 assert.equal(hen.trophyScore,null);assert.equal(hen.rarity,null);assert.equal(hen.boneScale,undefined);assert.equal(hen.releaseReady,false);
 assert.deepEqual(hen,reviewEasternAdult(i("Female",24)));assert.equal(reviewEasternAdult(i("Female",6)),null);assert.equal(reviewEasternAdult(i("Male",12)),null);
});

import assert from "node:assert/strict";
import test from "node:test";
import {genome} from "../../../src/dna.js";
import {easternAdultMale,measuredEasternAppendages} from "./individual.mjs";
const seed="ab".repeat(16),dna=genome(seed),i=(months,sex="Male")=>({seed,dna,months,sex,condition:1});
test("same DNA/identity preserves Eastern adult appendage traits and aging increases visible scales",()=>{
 const a=easternAdultMale(i(24)),b=easternAdultMale(i(72));assert.deepEqual(a,easternAdultMale(i(24)));
 assert.equal(a.id,seed);assert.equal(a.dna,dna);assert.ok(b.boneScale.Beard[1]>a.boneScale.Beard[1]);assert.ok(b.boneScale.SpurL[0]>a.boneScale.SpurL[0]);assert.notEqual(b.boneScale.SpurL[0],b.boneScale.SpurR[0]);
 assert.equal(a.releaseReady,false);assert.equal(a.score,null);
 for(const v of [i(12),i(36,"Female"),{...i(24),dna:"bad"}])assert.equal(easternAdultMale(v),null);
});
test("actual candidate vertex geometry is required for beard/spur measurements; no fabricated score",()=>{
 const p=easternAdultMale(i(36));const points=Array.from({length:30},(_,n)=>[n*.001,0,0]);const q={anchor:[0,0,0],points};
 const m=measuredEasternAppendages(p,{Beard:q,SpurL:q,SpurR:q});assert.equal(m.actualModelLengthsM.Beard,.029);assert.equal(m.trophyScore,null);assert.equal(m.rarity,null);
 assert.equal(measuredEasternAppendages(p,{Beard:q}),null);
});

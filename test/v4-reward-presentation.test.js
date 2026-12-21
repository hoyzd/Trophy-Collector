import test from "node:test";
import assert from "node:assert/strict";
import {rankAt,rankAdvance,rewardFrame,oncePerReceipt,rarityLight} from "../src/v4RewardPresentation.js";
test("rank presentation matches the existing progression thresholds",()=>{
 for(const xp of [0,124,125,499,500,1124,1125,50000])assert.equal(rankAt(xp),Math.floor(Math.sqrt(xp/125))+1);
 assert.equal(rankAdvance(0,124),null);
 assert.deepEqual(rankAdvance(124,500),{from:1,to:3,before:124,after:500});
 assert.equal(rankAdvance(500,124),null);
});
test("reward count-up is bounded, monotonic, integral and reaches exact settled amount",()=>{
 for(const value of [0,1,125,100000]){
  let last=0;for(let i=0;i<=100;i++){const n=rewardFrame(value,i/100);assert.ok(Number.isInteger(n)&&n>=last&&n<=value);last=n}
  assert.equal(last,value);assert.equal(rewardFrame(value,-1),0);assert.equal(rewardFrame(value,2),value);
 }
});
test("each fresh receipt can be presented only once without mutating the record",()=>{
 const once=oncePerReceipt(),r={xp:125,reward:800};const before=JSON.stringify(r);
 assert.equal(once(r),true);assert.equal(once(r),false);assert.equal(once(null),false);
 assert.equal(JSON.stringify(r),before);
});

test("rarity lighting distinguishes every tier and defaults safely",()=>{
 assert.equal(new Set(Array.from({length:8},(_,i)=>rarityLight(i))).size,8);
 for(const x of [-1,8,NaN,null,"4"])assert.equal(rarityLight(x),rarityLight(0));
});

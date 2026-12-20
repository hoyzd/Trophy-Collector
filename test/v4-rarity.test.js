import test from "node:test";
import assert from "node:assert/strict";
import {rarityTiers,calibrateRarity,classifyRarity} from "../src/v4Rarity.js";
const key={species:"Whitetail",method:"geometry-index-v1",cohort:"mature-male"};
const samples=Array.from({length:10000},(_,i)=>({...key,value:i}));
test("seven fixed rarity tiers match the approved target distribution",()=>{
 assert.equal(rarityTiers.length,7);assert.equal(rarityTiers[3].color,"#A16ADB");
 const c=calibrateRarity({...key,samples,recordFloor:{...key,value:9990,source:"synthetic test fixture"}});
 const counts=Array(7).fill(0);
 for(const s of samples)counts[classifyRarity(s,c).tier]++;
 assert.deepEqual(counts,[4500,3000,1500,700,200,90,10]);
});
test("classification is deterministic and never mixes species or score methods",()=>{
 const c=calibrateRarity({...key,samples});
 assert.deepEqual(classifyRarity(samples[8000],c),classifyRarity(samples[8000],c));
 assert.equal(classifyRarity({...samples[8000],species:"Elk"},c),null);
 assert.equal(classifyRarity({...samples[8000],method:"legacy"},c),null);
 assert.equal(calibrateRarity({...key,samples:samples.slice(0,100)}),null);
});
test("ties are conservative and highest rarity requires a documented anchor",()=>{
 const c=calibrateRarity({...key,samples});
 assert.equal(classifyRarity(samples.at(-1),c).tier,5);
 const tied=calibrateRarity({...key,samples:samples.map(s=>({...s,value:1}))});
 assert.equal(classifyRarity({...key,value:1},tied).tier,0);
});

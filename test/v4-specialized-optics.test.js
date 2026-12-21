import test from "node:test";
import assert from "node:assert/strict";
import {fieldSupplies,scopePowers,selectedScope,validMounts} from "../src/supplies.js";
const scope=id=>fieldSupplies.find(i=>i.id===id);
test("scope tiers have three stops and dedicated long range bands",()=>{
 const expected=[[3,6,9],[4,8,12],[12,14,16],[18,21,24],[28,32,36]];
 for(let i=0;i<expected.length;i++)assert.deepEqual(scopePowers(scope("scope"+(i+1))),expected[i]);
});
test("shotguns cannot add low power to an equipped long range scope",()=>{
 assert.deepEqual(scopePowers(scope("scope5"),true),[28,32,36]);
 assert.deepEqual(scopePowers(null,true),[2]);
 assert.deepEqual(scopePowers(null),[4]);
 const powers=scopePowers(scope("scope5"));powers.push(2);
 assert.deepEqual(scopePowers(scope("scope5")),[28,32,36]);
});
test("old purchased scope and mount IDs remain valid without charging again",()=>{
 const a={stock:{scope2:1,scope5:1},gear:{0:1},mounts:{0:"scope5"},credits:100};
 assert.equal(validMounts(a),true);assert.equal(selectedScope(a,0),"scope5");
 assert.equal(a.credits,100);assert.equal(scope("scope5").price,10800);
});

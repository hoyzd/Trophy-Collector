import test from "node:test";
import assert from "node:assert/strict";
import {sightStyle,setSightStyle,validSightStyle,sightOptions} from "../src/v4SightStyle.js";
test("old saves retain the existing default without adding a new key",()=>{
 const p={version:2};assert.equal(sightStyle(p),"standard");assert.equal(validSightStyle(undefined),true);assert.deepEqual(p,{version:2});
});
test("known styles roundtrip and reverting to default removes optional field",()=>{
 const p={version:2};assert.equal(setSightStyle(p,"ring"),true);assert.equal(sightStyle(JSON.parse(JSON.stringify(p))),"ring");
 assert.equal(setSightStyle(p,"ring"),false);assert.equal(setSightStyle(p,"standard"),true);assert.equal(p.sightStyle,undefined);
});
test("unknown values and prototype properties are rejected",()=>{
 const p={sightStyle:"fine"};for(const id of ["__proto__","constructor","<svg>",null,1,undefined]){
  assert.equal(setSightStyle(p,id),false);if(id!==undefined)assert.equal(validSightStyle(id),false);
 }
 assert.equal(sightStyle(p),"fine");assert.equal(sightStyle({sightStyle:"bad"}),"standard");
});
test("select options are static and exactly one is selected",()=>{
 const html=sightOptions({sightStyle:"dot"});assert.equal((html.match(/ selected/g)||[]).length,1);
 assert.ok(html.includes('value="dot" selected'));assert.equal((html.match(/<option/g)||[]).length,4);
});

import test from "node:test";
import assert from "node:assert/strict";
import {ohioOpeningChapter as chapter} from "../src/v4OhioOpening.js";
import {validObjective,evaluateObjective} from "../src/v4Objectives.js";
const ev=(id,values={})=>({id,sessionId:"opening",region:7,kind:"sighting",species:"Whitetail",animalId:id,...values});
const run=(index,...events)=>evaluateObjective(chapter.contracts[index].objective,{id:"opening",region:7,events});
test("opening Ohio gate has eight distinct authored contract IDs and Copper King",()=>{
  assert.equal(chapter.contracts.length,8);
  assert.equal(new Set(chapter.contracts.map(c=>c.id)).size,8);
  assert.equal(chapter.trophyId,"ohio.copper-king");
  assert.equal(chapter.contracts.every(c=>validObjective(c.objective)),true);
});
test("first scouting tasks use actual distinct locations without deer harvest",()=>{
  assert.equal(run(0,ev("a",{site:0})).complete,true);
  assert.equal(run(0,ev("a",{site:0}),ev("b",{kind:"harvest"})).complete,false);
  assert.equal(run(1,ev("a",{site:1}),ev("b",{site:1})).complete,false);
  assert.equal(run(1,ev("a",{site:1}),ev("b",{site:5})).complete,true);
});
test("harvest tasks enforce authored constraints",()=>{
  const h=values=>ev("h",{kind:"harvest",...values});
  assert.equal(run(2,h({})).complete,true);
  assert.equal(run(3,h({sex:"Male",site:3})).complete,true);
  assert.equal(run(3,h({sex:"Female",site:3})).complete,false);
  assert.equal(run(4,h({site:0,distanceM:92})).complete,true);
  assert.equal(run(4,h({site:0,distanceM:91})).complete,false);
  assert.equal(run(5,h({cameraSites:[1,2]})).complete,true);
  assert.equal(run(5,h({cameraSites:[1,1]})).complete,false);
  assert.equal(run(6,h({age:5})).complete,true);
  assert.equal(run(7,h({sex:"Male",points:10})).complete,true);
  assert.equal(run(7,h({sex:"Male",points:9})).complete,false);
});

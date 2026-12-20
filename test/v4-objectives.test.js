import test from "node:test";
import assert from "node:assert/strict";
import {validObjective,evaluateObjective,harvestEvent} from "../src/v4Objectives.js";
const event = (id, values={}) => ({id,sessionId:"hunt",region:7,kind:"harvest",
  animalId:id,species:"Whitetail",sex:"Male",age:5,points:10,distanceM:100,site:3,weapon:0,...values});
const session = (...events) => ({id:"hunt",region:7,events});
const objective = (where={},count=1) => ({requirements:[{kind:"harvest",count,where}]});
test("harvest checks actual traits, site, weapon and range",()=>{
  const o=objective({species:"Whitetail",sex:"Male",minAge:5,minPoints:10,minDistanceM:92,site:3,weapon:0});
  assert.equal(evaluateObjective(o,session(event("a"))).complete,true);
  for(const change of [{age:4},{points:undefined},{distanceM:91},{sex:"Female"},{site:0},{weapon:1}])
    assert.equal(evaluateObjective(o,session(event("a",change))).complete,false);
});
test("unrelated regions and historical missions do not count",()=>{
  assert.equal(evaluateObjective(objective(),session(event("a",{region:6}),event("b",{sessionId:"old"}))).complete,false);
});
test("multi-harvest requires genuinely different animals",()=>{
  assert.equal(evaluateObjective(objective({},2),session(event("a"),event("b"))).complete,true);
  assert.equal(evaluateObjective(objective({},2),session(event("a"),event("b",{animalId:"a"}))),null);
  assert.equal(evaluateObjective(objective({},2),session(event("a"),event("a"))),null);
});
test("protected animals invalidate success",()=>{
  const o={...objective(),protect:["Doe"]};
  assert.equal(evaluateObjective(o,session(event("a"),event("b",{species:"Doe"}))).failed,true);
  assert.equal(evaluateObjective(o,session(event("a"),event("b",{protected:true}))).complete,false);
});
test("distinct scouting sites and camera sites cannot be double counted",()=>{
  const o={requirements:[{kind:"sighting",count:2,distinctBy:"site"}]};
  const a=event("a",{kind:"sighting",site:0}), b=event("b",{kind:"sighting",site:0});
  assert.equal(evaluateObjective(o,session(a,b)).complete,false);
  assert.equal(evaluateObjective(o,session(a,{...b,site:1})).complete,true);
  assert.equal(evaluateObjective(objective({minCameraSites:2}),session(event("c",{cameraSites:[0,0]}))).complete,false);
});
test("invalid objective fails closed",()=>{
  assert.equal(validObjective(objective({minDistanceM:100,maxDistanceM:50})),false);
  assert.equal(validObjective(objective({typo:true})),false);
  assert.equal(evaluateObjective(objective({},0),session()),null);
});
test("existing harvest report conversion preserves measured values without inventing traits",()=>{
  const r={id:0,c:7,genes:{seed:"a",age:5,sex:"Male",metrics:{points:10}},distance:92,gun:0,site:3,cameraSites:[1,2]};
  const e=harvestEvent(r,[{name:"Whitetail"}],"hunt","event");
  assert.equal(e.distanceM,92); assert.equal(e.points,10); assert.equal(e.score,undefined);
  assert.equal(harvestEvent({...r,legend:"white"},[{name:"Whitetail"}],"hunt","event"),null);
  assert.equal(evaluateObjective(objective({minScore:1}),session(e)).complete,false);
});

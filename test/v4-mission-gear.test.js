import test from "node:test";
import assert from "node:assert/strict";
import {checkMissionGear,canExposeMission} from "../src/v4MissionGear.js";
const rifle={id:"frontier",kind:"rifle",playable:true},scope={id:"scope",kind:"optic",playable:true};
const registry=[rifle,scope],loadout={owned:["frontier"],equipped:["frontier"]};
test("advisory gear never blocks a hunt",()=>{
 const p=checkMissionGear([{kind:"optic",level:"recommended"}],loadout,registry);
 assert.equal(p.allowed,true);assert.equal(p.results[0].reason,"obtain");
});
test("mandatory gear must be owned and equipped and rechecked at launch",()=>{
 const req=[{kind:"optic",level:"required"}];
 assert.equal(checkMissionGear(req,loadout,registry).allowed,false);
 assert.equal(checkMissionGear(req,{owned:["scope"],equipped:[]},registry).results[0].reason,"equip");
 assert.equal(checkMissionGear(req,{owned:["scope"],equipped:["scope"]},registry).allowed,true);
 assert.equal(checkMissionGear(req,{owned:[],equipped:["scope"]},registry).allowed,false);
});
test("unimplemented bow cannot be advertised or bypassed",()=>{
 const req=[{kind:"bow",level:"required"}];
 assert.equal(canExposeMission(req,registry),false);
 assert.equal(checkMissionGear(req,loadout,registry).results[0].reason,"not-implemented");
 assert.equal(canExposeMission(req,[...registry,{id:"compound",kind:"bow",playable:true}]),true);
});

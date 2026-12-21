import test from "node:test";
import assert from "node:assert/strict";
import {expansionDrafts} from "../src/v4ExpansionCampaign.js";
import {expansionObjectiveEngine as engine} from "../src/v4ExpansionObjectives.js";
const session=(events)=>({id:"field",region:8,events});
const event=(kind,animalId,over={})=>({kind,animalId,sessionId:"field",region:8,site:0,species:"Deer",...over});
const req=(kind,count=1,where={})=>({kind,count,distinctBy:kind==="evidence"?"evidenceId":"animalId",where:{species:"Deer",site:0,...where}});
test("all authored expansion objectives and region gate definitions validate",()=>{
 const drafts=expansionDrafts();assert.equal(drafts.length,12);
 for(const d of drafts){assert.ok(engine.validateRegion(d.definition));for(const j of d.jobs)assert.ok(engine.validObjective(j.objective),j.id);}
});
test("sightings require unique residents at the correct site and session",()=>{
 const o={protect:["Deer"],requirements:[req("sighting",2,{minDistanceM:75})]};
 const a=event("sighting","a",{distanceM:80}),b=event("sighting","b",{distanceM:90});
 assert.equal(engine.evaluateObjective(o,session([a,a,{...b,site:1},{...b,sessionId:"other"},{...b,distanceM:70}])).complete,false);
 assert.equal(engine.evaluateObjective(o,session([a,b])).complete,true);
});
test("harvests require recovery, exact constraints, no prohibited harvests",()=>{
 const o={protect:["Fox"],requirements:[req("harvest",1,{maxHits:1,minAge:3})]};
 const a=event("harvest","a",{weapon:0,hits:1,age:3,recovered:true});
 assert.equal(engine.evaluateObjective(o,session([a])).complete,true);
 assert.equal(engine.evaluateObjective(o,session([{...a,hits:2}])).complete,false);
 assert.equal(engine.evaluateObjective(o,session([{...a,recovered:false}])).failed,true);
 assert.equal(engine.evaluateObjective(o,session([a,{...a,animalId:"b",species:"Fox"}])).failed,true);
 assert.equal(engine.evaluateObjective(o,session([a,{...a,animalId:"b",species:"Other"}])).failed,true);
});
test("evidence requires exact clue, survey cannot accept a harvest, unknown facts rejected",()=>{
 const o={protect:["Deer"],requirements:[req("evidence",1,{evidenceId:"clue"})]};
 const a=event("evidence","a",{evidenceId:"clue"});
 assert.equal(engine.evaluateObjective(o,session([a])).complete,true);
 assert.equal(engine.evaluateObjective(o,session([{...a,evidenceId:"wrong"}])).complete,false);
 assert.equal(engine.evaluateObjective(o,session([a,event("harvest","a",{weapon:0,hits:1,recovered:true})])).failed,true);
 assert.equal(engine.validObjective({protect:[],requirements:[req("sighting",1,{untrusted:true})]}),false);
});

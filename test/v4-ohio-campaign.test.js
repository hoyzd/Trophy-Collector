import test from "node:test";
import assert from "node:assert/strict";
import {ohioRegionDefinition,ohioMissionCatalog,ohioOptionalLegends,ohioChapters} from "../src/v4OhioCampaign.js";
import {validateRegion} from "../src/v4RegionalProgression.js";
import {validObjective,evaluateObjective} from "../src/v4Objectives.js";
test("Ohio contains forty unique authored contracts and five named trophy gates",()=>{
 assert.equal(validateRegion(ohioRegionDefinition),true);assert.equal(ohioMissionCatalog.length,40);
 assert.equal(new Set(ohioMissionCatalog.map(x=>x.id)).size,40);
 assert.equal(ohioMissionCatalog.every(x=>validObjective(x.objective)),true);
 assert.equal(ohioChapters.at(-1).trophyId,"ohio.the-survivor");
 assert.equal(ohioOptionalLegends.some(x=>ohioRegionDefinition.gates.some(g=>g.trophy===x)),false);
});
test("distinct locations and optional sightings cannot masquerade as required evidence",()=>{
 const m=ohioMissionCatalog.find(x=>x.id==="ohio.six-views");
 const events=Array.from({length:6},(_,i)=>({id:"e"+i,sessionId:"s",region:7,kind:"sighting",species:"Whitetail",site:i}));
 assert.equal(evaluateObjective(m.objective,{id:"s",region:7,events}).complete,true);
 assert.equal(evaluateObjective(m.objective,{id:"s",region:7,events:events.map(e=>({...e,site:0}))}).complete,false);
 const last=ohioMissionCatalog.at(-1);
 assert.equal(evaluateObjective(last.objective,{id:"s",region:7,events}).complete,false);
 assert.equal(evaluateObjective(last.objective,{id:"s",region:7,events:[{id:"proof",sessionId:"s",region:7,kind:"evidence",evidenceId:"ohio.survivor.broken-arrow"}]}).complete,true);
});

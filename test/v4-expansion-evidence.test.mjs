import test from "node:test";
import assert from "node:assert/strict";
import {bindEvidenceArtifact} from "../src/v4ExpansionEvidenceData.js";
import {recordExpansionEvidence,createExpansionSessionBook,expansionObjectiveEngine as engine} from "../src/v4ExpansionObjectives.js";
const where={species:"Elk",site:0,evidenceId:"fixture.clue"};
const raw={kind:"field-record",id:where.evidenceId,species:where.species,site:0,region:8,asset:"src/expansion/evidence/fixture.webp",x:2,z:-12,width:1,height:.7};
test("evidence artifacts are exact authored assets at the correct site",()=>{
 assert.ok(bindEvidenceArtifact(raw,where,8));
 for(const patch of [{kind:"interruption"},{site:1},{id:"wrong"},{asset:"https://example.com/a.png"},{asset:"src/expansion/evidence/../other.png"},{z:1},{width:1000}])assert.equal(bindEvidenceArtifact({...raw,...patch},where,8),null);
});
test("clue proof requires actual observation and matching session field",()=>{
 const book=createExpansionSessionBook(),objective={protect:["Elk"],requirements:[{kind:"evidence",count:1,distinctBy:"evidenceId",where}]};
 const s=book.start({id:"clue",region:8,sites:[0],assess:x=>engine.evaluateObjective(objective,x)});
 assert.equal(recordExpansionEvidence(s,{...raw,distanceM:0},{region:8,site:0}),false);
 assert.equal(recordExpansionEvidence(s,{...raw,distanceM:12},{region:8,site:1}),false);
 assert.equal(recordExpansionEvidence(s,{...raw,distanceM:12},{region:8,site:0}),true);
 assert.equal(s.finish().complete,true);
});

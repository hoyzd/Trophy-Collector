import test from "node:test";import assert from "node:assert/strict";
import {remainingEncounterRules,qualifiesResident,entryRangeAllowed,selectOutstandingRule} from "../src/v4ExpansionEncounters.js";
test("encounter planning rotates unfinished objectives and never edits a resident",()=>{
 const requirements=[{kind:"sighting",count:2,where:{species:"Elk",sex:"Male",minAge:4}},{kind:"track",count:1,where:{species:"Mule"}},{kind:"shed",count:1,where:{species:"Elk"}}];
 const progress={progress:[{count:1},{count:0},{count:0}]};
 assert.deepEqual(remainingEncounterRules(requirements,progress),requirements.slice(0,2));
 assert.equal(selectOutstandingRule(requirements,progress,1),requirements[1]);
 assert.equal(qualifiesResident({sex:"Female",born:0},60,requirements[0].where),false);
 const record=Object.freeze({sex:"Male",born:12});assert.equal(qualifiesResident(record,60,requirements[0].where),true);
 assert.equal(qualifiesResident(record,59,requirements[0].where),false);
 assert.equal(entryRangeAllowed(0,-100,{x:0,z:0},{minDistanceM:75}),true);
 assert.equal(entryRangeAllowed(0,-30,{x:0,z:0},{minDistanceM:75}),false);
});
import test from "node:test";
import assert from "node:assert/strict";
import {auditEncounters,proportionInterval} from "../src/v4EncounterAudit.js";
const key={species:"Whitetail",cohort:"mature"};
const e=(eventId,identity,tier,time)=>({...key,eventId,identity,tier,time});
test("repeat encounters do not inflate distinct animal rarity",()=>{
 const report=auditEncounters([e("1","buck",6,10),e("2","buck",6,11),e("3","doe",0,12)],key);
 assert.equal(report.encounters,3);assert.equal(report.uniqueAnimals,2);
 assert.equal(report.byTier[6],2);assert.equal(report.uniqueByTier[6],1);
});
test("earliest observation wins, duplicate events fail, uncertainty is explicit",()=>{
 const report=auditEncounters([e("1","a",6,2),e("2","a",4,1)],key);
 assert.equal(report.uniqueByTier[4],1);assert.equal(report.conflicts,1);
 assert.equal(auditEncounters([e("1","a",4,1),e("1","b",4,2)],key),null);
 assert.equal(proportionInterval(0,1500).high>0,true);
 assert.equal(proportionInterval(2,1),null);
});

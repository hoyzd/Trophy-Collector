import test from "node:test";
import assert from "node:assert/strict";
import {SURVIVOR_ARROW_EVIDENCE,legendDefinitions} from "../src/v4LegendDefinitions.js";
import {ohioMissionCatalog} from "../src/v4OhioCampaign.js";
test("the final Ohio contract and named Survivor share one canonical physical arrow evidence ID",()=>{
 const mission=ohioMissionCatalog.at(-1),boss=legendDefinitions.find(d=>d.id==="ohio.the-survivor");
 assert.equal(mission.objective.requirements[0].where.evidenceId,SURVIVOR_ARROW_EVIDENCE);
 assert.equal(boss.evidenceIds.includes(SURVIVOR_ARROW_EVIDENCE),true);
 assert.equal(legendDefinitions.filter(d=>d.evidenceIds.includes(SURVIVOR_ARROW_EVIDENCE)).length,1);
 assert.equal(boss.evidenceIds.includes("survivor.arrow-fragment"),false);
});

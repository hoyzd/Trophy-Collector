import test from "node:test";import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {expansionCatalog} from "../src/v4ExpansionCampaignData.js";
const rows=JSON.parse(readFileSync(new URL("../dev/model-intake/expansion-batch-01.json",import.meta.url)));
test("ten distinct candidate species belong to the approved expansion and remain unreleased",()=>{
 const names=new Set(expansionCatalog.flatMap(r=>r.species));
 assert.equal(rows.length,10);assert.equal(new Set(rows.map(r=>r.species)).size,10);
 for(const r of rows){assert.ok(names.has(r.species));assert.equal(r.license,"CC0-1.0");assert.match(r.artifact,/^[a-f0-9]{64}$/);assert.equal(r.url,"https://cdn.mint.gg/owned-artifacts/"+r.artifact);assert.equal(r.status,"unreviewed-source");assert.ok(r.massKg>0&&r.lifespanYears>0&&r.groupMax>0);}
});

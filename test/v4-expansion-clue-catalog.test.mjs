import test from "node:test";import assert from "node:assert/strict";
import {expansionClueDescriptors,legacyClueDescriptors} from "../planning/v4LegacyClueField.js";
import {expansionDrafts} from "../src/v4ExpansionDrafts.js";
import {expansionSiteForSlot,expansionWater} from "../src/v4ExpansionTerrain.js";
import {canonicalExpansionSpecies} from "../src/v4ExpansionRoster.js";
test("all exact required static evidence across twelve new regions has original unique physical clue art; script is separate",()=>{
 const drafts=expansionDrafts(),all=Array.from({length:12},(_,i)=>expansionClueDescriptors(i+8)).flat();
 assert.equal(drafts.length,12);assert.equal(all.length,63);
 assert.equal(new Set(all.map(d=>d.id)).size,63);assert.equal(new Set(all.map(d=>d.style)).size,63);
 assert.equal(legacyClueDescriptors().length,32);
 const expected=[];
 for(const draft of drafts)for(const job of draft.jobs)for(const r of job.objective.requirements.filter(r=>r.kind==="evidence")){
  if(job.id==="brazil.river-interruption")continue;
  expected.push({id:r.where.evidenceId,jobId:job.id,region:job.region,site:r.where.site,species:canonicalExpansionSpecies(r.where.species)});
 }
 const ordered=a=>a.sort((a,b)=>a.id.localeCompare(b.id));
 assert.deepEqual(ordered(all.map(({id,jobId,region,site,species})=>({id,jobId,region,site,species}))),ordered(expected));
 assert.ok(!all.some(d=>d.jobId==="brazil.river-interruption"));
 for(const d of all){
  const p=expansionSiteForSlot(d.region,d.site);assert.ok(p,d.id);
  assert.ok(Math.abs(d.x)<p.half-2&&d.z<=-5&&d.z>=-p.far+2&&!expansionWater(p,d.x,d.z),d.id);
 }
 const mutated=expansionClueDescriptors(8);mutated[0].x=999;
 assert.notEqual(expansionClueDescriptors(8)[0].x,999);
});

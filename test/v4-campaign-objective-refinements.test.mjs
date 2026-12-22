import test from "node:test";import assert from "node:assert/strict";
import {legacyCampaignDrafts} from "../planning/v4LegacyCampaignData.js";
import {refineExpansionChapterCards,expansionMissionRefinementEdits} from "../planning/v4ExpansionMissionRefinements.js";
import {expansionCatalog,expansionChapterCards} from "../src/v4ExpansionCampaignData.js";
import {compileDraft} from "../src/v4ExpansionDraftCompiler.js";
import {expansionSiteWildlifeWeight} from "../src/v4ExpansionEcology.js";
import {validObjective,evaluateObjective} from "../src/v4Objectives.js";
const cards=expansionChapterCards,baseline=structuredClone(cards);
for(const {region,before,after} of expansionMissionRefinementEdits()){
 const matches=baseline[region].flatMap(c=>c.jobs).filter(row=>row[0]===after[0]);
 assert.equal(matches.length,1);assert.deepEqual(matches[0],after);
 matches[0].splice(0,matches[0].length,...before);
}
const all=[...legacyCampaignDrafts(compileDraft),...expansionCatalog.map(r=>compileDraft(r,cards[r.id]))];
const signature=j=>JSON.stringify([j.requiredClass??null,!!j.objective.any,j.objective.requirements.map(r=>[r.kind,r.count,r.distinctBy,Object.fromEntries(Object.entries(r.where).sort(([a],[b])=>a.localeCompare(b)))]).sort((a,b)=>JSON.stringify(a).localeCompare(JSON.stringify(b)))]);
test("31 guarded expansions preserve exact identities, chapter gates, site and equipment class",()=>{
 assert.equal(expansionMissionRefinementEdits().length,31);
 assert.throws(()=>refineExpansionChapterCards(cards),/Stale mission source/);
 assert.deepEqual(refineExpansionChapterCards(baseline),cards);
 for(const r of expansionCatalog){
  const before=compileDraft(r,baseline[r.id]),after=compileDraft(r,cards[r.id]);
  assert.deepEqual(after.definition,before.definition);
  assert.deepEqual(after.jobs.map(j=>[j.id,j.site,j.requiredClass]),before.jobs.map(j=>[j.id,j.site,j.requiredClass]));
  for(const j of after.jobs)for(const q of j.objective.requirements)assert.ok(expansionSiteWildlifeWeight(r.id,q.where.species,q.where.site)>0,j.id+" "+q.where.species);
 }
});
test("twenty regions contain 900 unique stable identities and no repeated exact objective",()=>{
 assert.equal(all.length,20);
 const ids=[];
 for(const d of all){
  assert.equal(d.jobs.length,40); assert.equal(d.definition.gates.length,5);
  assert.deepEqual(d.definition.gates.flatMap(g=>g.contracts),d.jobs.map(j=>j.id));
  for(const j of d.jobs){assert.ok(validObjective(j.objective),j.id);assert.equal(j.readiness,"draft");}
  assert.equal(new Set(d.jobs.map(signature)).size,40,d.definition.id);
  ids.push(...d.jobs.map(j=>j.id),...d.definition.gates.map(g=>g.trophy));
 }
 assert.equal(new Set(ids).size,900);
});
test("Ohio new multi-site evidence cannot be replaced by duplicate sightings or missing facts",()=>{
 const j=all.find(d=>d.definition.id==="ohio").jobs.find(j=>j.id==="ohio.survivor-notes");
 const e=(id,kind,animalId,site,facts={})=>({id,kind,animalId,site,sessionId:"s",region:7,species:"Whitetail",...facts});
 const events=[e("a","track","a",3),e("b","sighting","b",2,{sex:"Female",mode:"feeding"}),e("c","sighting","c",4,{sex:"Male",age:3,distanceM:70})];
 const done=events=>evaluateObjective(j.objective,{id:"s",region:7,events})?.complete;
 assert.equal(done(events),true);assert.equal(done(events.slice(1)),false);
 assert.equal(done([events[0],events[1],{...events[2],distanceM:69}]),false);
 assert.equal(done([events[0],events[1],{...events[2],site:2}]),false);
 assert.equal(done([...events,e("d","harvest","d",3)]),false);
});

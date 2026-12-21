import test from "node:test";
import assert from "node:assert/strict";
import {expansionDrafts,expansionDraft,expansionDependencies,createExpansionCampaignBridge} from "../src/v4ExpansionCampaign.js";
import {regionIds} from "../src/v4RegionSlots.js";
import {expansionSiteForSlot} from "../src/v4ExpansionTerrain.js";
test("author-approved drafts bind to twelve appended slots and actual terrain IDs",()=>{
 const drafts=expansionDrafts();assert.equal(drafts.length,12);
 const all=drafts.flatMap(d=>d.jobs);assert.equal(all.length,480);assert.equal(new Set(all.map(j=>j.id)).size,480);
 const trophies=drafts.flatMap(d=>d.definition.gates.map(g=>g.trophy));
 assert.equal(trophies.length,60);assert.equal(new Set(trophies).size,60);
 for(let slot=8;slot<20;slot++){
  const d=expansionDraft(slot);assert.equal(d.definition.id,regionIds[slot]);
  assert.equal(d.jobs.length,40);assert.equal(d.definition.draft,true);
  assert.ok(d.jobs.every(j=>j.region===slot&&j.regionId===regionIds[slot]&&expansionSiteForSlot(slot,j.site)));
  assert.deepEqual(d.definition.gates.flatMap(g=>g.contracts),d.jobs.map(j=>j.id));
 }
 assert.equal(expansionDraft(7),null);assert.equal(expansionDraft(20),null);
 const d=expansionDraft(8);d.jobs.length=0;assert.equal(expansionDraft(8).jobs.length,40);
});
test("inventory reports missing species, equipment and real proof instead of granting playability",()=>{
 const d=expansionDependencies(8);assert.ok(d.missingSpecies.length>0&&d.missingProofs.length>0&&d.missingWeaponClasses.length>0);
 assert.ok(d.sites.every(Boolean));assert.equal(d.contracts,40);
 const supplied=expansionDependencies(8,{species:d.missingSpecies,proofs:d.missingProofs,weaponClasses:d.missingWeaponClasses});
 assert.equal(supplied.missingSpecies.length+supplied.missingProofs.length+supplied.missingWeaponClasses.length,0);
});
test("unreviewed, wrong-slot or incomplete registries cannot launch any expansion contract",()=>{
 const id=expansionDraft(8).jobs[0].id;
 for(const bridge of [createExpansionCampaignBridge(),createExpansionCampaignBridge({canLaunch:()=>true,registry:new Map([[8,{region:8,regionId:"colorado",sites:{0:0}}]])}),createExpansionCampaignBridge({canLaunch:()=>true,engine:{validateRegion:()=>true,validObjective:()=>true},registry:new Map([[8,{region:8,regionId:"colorado",sites:{0:0,1:1,2:2,3:3,4:4,5:5},buildId:"fixture"}]])})]){
  assert.deepEqual(bridge.readySlots(),[]);assert.equal(bridge.contract(8,id,0,[0]),null);
 }
});

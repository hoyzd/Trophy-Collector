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

import {readExpansionProgress,expansionProgressAt,canLaunchExpansion,createExpansionProgression} from "../src/v4ExpansionProgression.js";
const reviewed={legacyComplete:true,readySlots:Array.from({length:12},(_,i)=>i+8)};
const state=n=>({version:1,completed:{8:n}});
test("expansion progression preserves legacy absence and rejects invalid or out-of-order saves",()=>{
 assert.deepEqual(readExpansionProgress(undefined),{version:1,completed:{}});
 for(const raw of [null,{version:2,completed:{}},state(46),state(-1),state(1.5),{version:1,completed:{7:45}},{version:1,completed:{8:44,9:1}},{version:1,completed:{"08":1}}])assert.equal(readExpansionProgress(raw),null);
 assert.deepEqual(readExpansionProgress({version:1,completed:{8:45,9:3}}),{version:1,completed:{8:45,9:3}});
 assert.equal(expansionProgressAt(undefined,7),null);
});
test("all eight contracts per chapter and all five trophies are sequential gates",()=>{
 const first=expansionDraft(8).definition.gates, second=expansionDraft(9).definition.gates[0].contracts[0];
 assert.equal(canLaunchExpansion(undefined,8,"contract",first[0].contracts[0],reviewed),true);
 assert.equal(canLaunchExpansion(undefined,8,"contract",first[0].contracts[0],{...reviewed,legacyComplete:false}),false);
 assert.equal(canLaunchExpansion(undefined,8,"contract",first[0].contracts[0],{...reviewed,readySlots:[]}),false);
 for(let i=0;i<5;i++){
  const n=i*9+8;
  assert.equal(expansionProgressAt(state(n),8).contracts,(i+1)*8);
  assert.equal(expansionProgressAt(state(n),8).trophies,i);
  assert.equal(canLaunchExpansion(state(n-1),8,"trophy",first[i].trophy,reviewed),false);
  assert.equal(canLaunchExpansion(state(n),8,"trophy",first[i].trophy,reviewed),true);
  if(i<4)assert.equal(canLaunchExpansion(state(n),8,"contract",first[i+1].contracts[0],reviewed),false);
 }
 assert.equal(canLaunchExpansion(state(44),9,"contract",second,reviewed),false);
 assert.equal(canLaunchExpansion(state(45),9,"contract",second,reviewed),true);
 assert.equal(canLaunchExpansion(state(45),9,"contract",second,{...reviewed,readySlots:[9]}),false);
});
test("only verified, current, single-use settlements advance; failed commits leave progress unchanged",()=>{
 let raw,access=reviewed,fail=false,writes=0;
 const p=createExpansionProgression({read:()=>raw,access:()=>access,commit:(next)=>{if(fail)return false;raw=next;writes++;return true;}});
 const id=expansionDraft(8).jobs[0].id, good=()=>({complete:true,failed:false});
 const abandoned=p.begin(8,"contract",id,good);assert.equal(abandoned.abandon(),true);assert.equal(abandoned.settle(),false);
 for(const proof of [null,{complete:true},{complete:false,failed:false},{complete:true,failed:true}]){
  const x=p.begin(8,"contract",id,()=>proof);assert.equal(x.settle(),false);assert.equal(x.settle(),false);
 }
 const revoked=p.begin(8,"contract",id,good);access={...reviewed,legacyComplete:false};assert.equal(revoked.settle(),false);access=reviewed;
 fail=true;assert.equal(p.begin(8,"contract",id,good).settle(),false);assert.equal(raw,undefined);fail=false;
 const a=p.begin(8,"contract",id,good),b=p.begin(8,"contract",id,good);
 assert.equal(a.settle(),true);assert.equal(a.settle(),false);assert.equal(b.settle(),false);assert.equal(writes,1);
 assert.equal(expansionProgressAt(raw,8).contracts,1);
 assert.equal(p.begin(8,"contract",id,good),null);
});
test("settlement cannot overwrite progress changed by another callback",()=>{
 let raw;const p=createExpansionProgression({read:()=>raw,access:()=>reviewed,commit:()=>{throw Error("unexpected commit");}});
 const id=expansionDraft(8).jobs[0].id;
 assert.equal(p.begin(8,"contract",id,()=>{raw=state(1);return {complete:true,failed:false};}).settle(),false);
 assert.equal(raw.completed[8],1);
});

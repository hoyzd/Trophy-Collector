import test from "node:test";
import assert from "node:assert/strict";
import {fresh,restore,species} from "../src/game.js";
import {expansionDraft,expansionDrafts,createExpansionCampaignBridge} from "../src/v4ExpansionCampaign.js";
import {expansionBuildRegistry} from "../src/v4ExpansionRegistry.js";
import {createExpansionController} from "../src/v4ExpansionController.js";
import {expansionObjectiveEngine,createExpansionSessionBook,evaluateObjective} from "../src/v4ExpansionObjectives.js";
import {expansionSiteWildlifeWeight} from "../src/v4ExpansionEcology.js";
import {legacyExpansionComplete} from "../src/v4ExpansionLegacyGate.js";
import {prepareExpansionHunt,prepareExpansionFreeHunt} from "../src/v4ExpansionLaunch.js";
import {canonicalExpansionSpecies} from "../src/v4ExpansionRoster.js";
import {commitExpansionReward} from "../src/v4ExpansionReward.js";
import {createExpansionProgression} from "../src/v4ExpansionProgression.js";
import {fieldBuilder} from "../src/wildlife.js";

test("all 480 campaign objective targets can occur within their configured habitat",()=>{
 for(const draft of expansionDrafts())for(const job of draft.jobs)for(const r of job.objective.requirements)
  assert.ok(expansionSiteWildlifeWeight(job.region,r.where.species,job.site)>0,job.id);
});
test("canonical save entry rejects fabricated expansion counts and hidden trophy records without resetting old saves",()=>{
 const legacy=fresh();legacy.credits=2345;legacy.freeHunt.credits=753;const raw=JSON.stringify(legacy);
 assert.deepEqual(restore(raw),legacy);
 for(const v of [{version:1,completed:{8:45}},{version:2,completed:{8:45},receipts:[]}]) {
  const state=fresh();state.freeHunt.expansionProgress=v;
  assert.throws(()=>restore(JSON.stringify(state)),/Invalid save/);
 }
 const bad=fresh();bad.freeHunt.harvests.push({expansionTrophy:"colorado.fake",c:8});
 assert.throws(()=>restore(JSON.stringify(bad)),/Invalid save/);
 const unplayed=fresh();unplayed.freeHunt.expansionProgress={version:1,completed:{}};
 assert.deepEqual(restore(JSON.stringify(unplayed)).freeHunt.expansionProgress,{version:2,completed:{},receipts:[]});
});
test("campaign controller cannot launch, award, or free-roam any incomplete region despite wealth or forged route",()=>{
 const s=fresh();s.freeHunt.credits=99999999;let writes=0;
 assert.equal(legacyExpansionComplete(s),false);
 const c=createExpansionController({state:s,registry:expansionBuildRegistry(),legacyComplete:()=>true,persist:()=>{writes++;return true;}});
 assert.deepEqual(c.readySlots(),[]);
 for(let slot=8;slot<20;slot++){
  const d=expansionDraft(slot),status=c.status(slot);
  assert.equal(status.available,false);assert.equal(status.mission,null);
  assert.equal(c.openContract(slot,d.jobs[0].id,0),null);
  assert.equal(c.openTrophy(slot,d.definition.gates[0].trophy,0),null);
  assert.equal(c.openFree(slot,0,0),null);
 }
 assert.equal(prepareExpansionFreeHunt(s,8,0,0,[],{available:true,complete:true}),null);
 const d=expansionDraft(8),h={contract:{...d.jobs[0],readiness:"reviewed"},field:{id:"colorado",site:d.jobs[0].site},roster:["Mule"],equipped:0,session:{completedResult:()=>null}};
 assert.equal(prepareExpansionHunt(s,h),null);
 assert.equal(writes,0);assert.equal(s.freeHunt.expansionProgress,undefined);
});
test("registry cannot replace a proposed animal with an unrelated available model",()=>{
 const first=expansionDraft(8);
 const registry=new Map([[8,{region:8,regionId:"colorado",buildId:"fixture",sites:[0,1,2,3,4,5],species:{"Mule deer":"Elk"}}]]);
 const c=createExpansionCampaignBridge({engine:expansionObjectiveEngine,registry,canLaunch:()=>true});
 assert.deepEqual(c.readySlots(),[]);assert.equal(c.contract(8,first.jobs[0].id,0,[0]),null);
});
test("strict field rendering never substitutes an unreviewed model",async()=>{
 await assert.rejects(fieldBuilder([{name:"Unregistered test fixture"}],{strict:true}),/Unreviewed wildlife/);
});
test("receipt and reward commit are atomic and one-use",()=>{
 const job=expansionDraft(8).jobs[0],a={credits:100,xp:10,harvests:[]};let saved=false,writes=0;
 const objective={protect:job.objective.protect.map(canonicalExpansionSpecies),requirements:job.objective.requirements.map(r=>({...r,where:{...r.where,species:canonicalExpansionSpecies(r.where.species)}}))};
 const book=createExpansionSessionBook(),session=book.start({id:"fixture",region:8,sites:[job.site],assess:s=>evaluateObjective(objective,s),objective});
 for(const r of objective.requirements)for(let i=0;i<r.count;i++)session.record({kind:r.kind,site:job.site,species:r.where.species,animalId:"animal"+i,distanceM:90});
 assert.equal(session.finish().complete,true);
 const p=createExpansionProgression({read:()=>a.expansionProgress,access:()=>({legacyComplete:true,readySlots:[8],harvests:a.harvests,species}),commit:(next,before)=>commitExpansionReward(a,next,before,job.reward,job.xp,()=>{writes++;return saved;},null,species)});
 assert.equal(p.begin(8,"contract",job.id,session.completedResult).settle(),false);
 assert.deepEqual(a,{credits:100,xp:10,harvests:[]});
 saved=true;assert.equal(p.begin(8,"contract",job.id,session.completedResult).settle(),true);
 assert.equal(a.credits,100+job.reward);assert.equal(a.xp,10+job.xp);assert.equal(a.expansionProgress.completed[8],1);
 assert.equal(p.begin(8,"contract",job.id,session.completedResult),null);
 assert.equal(writes,2);
});

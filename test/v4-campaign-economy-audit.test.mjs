import test from "node:test";
import assert from "node:assert/strict";
import {fresh,cost,species,unlocked} from "../src/game.js";
import {expansionDraft} from "../src/v4ExpansionDrafts.js";
import {createExpansionProgression} from "../src/v4ExpansionProgression.js";
import {commitExpansionReward} from "../src/v4ExpansionReward.js";
import {createExpansionSessionBook,evaluateObjective} from "../src/v4ExpansionObjectives.js";
import {canonicalExpansionSpecies} from "../src/v4ExpansionRoster.js";
import {marsh} from "../src/specialists.js";
import {repeater} from "../src/series.js";
import {regionSlot} from "../src/v4RegionSlots.js";
import {expansionCatalog} from "../src/v4ExpansionCampaignData.js";
import {expansionDrafts} from "../src/v4ExpansionDrafts.js";
import {compileDraft} from "../src/v4ExpansionDraftCompiler.js";
import {expansionWeaponModels} from "../src/v4ExpansionRuntimeCatalog.js";
import {campaignEconomyOrder,campaignClassMilestones,campaignModelMilestones,classMilestonePassed,auditGearAtContract,auditPermittedTrophyGear,auditCampaignEconomy,proposeEarlierClassMilestones,summarizeCampaignEconomy} from "../planning/v4CampaignEconomyAudit.js";
const inspect=(wallet,requiredClass,region,completedGates,modelsByClass)=>auditGearAtContract(wallet,requiredClass,{region,completedGates,modelsByClass});

test("canonical class milestones have no wealth shortcut or same-gate circular unlock",()=>{
 const state=fresh();
 state.credits=900000;state.xp=900000;
 const a=state.freeHunt;
 a.credits=100000;a.xp=900000;
 assert.equal(classMilestonePassed("shotgun","ohio",1),false);
 assert.equal(classMilestonePassed("shotgun","ohio",2),true);
 assert.equal(inspect(a,"shotgun","ohio",1).reason,"late-story-unlock");
 assert.equal(inspect(a,"air-rifle","florida",0,{}).reason,"missing-runtime-class");
 assert.equal(inspect(a,"bow","colorado",1,{}).reason,"missing-runtime-class");
 assert.equal(inspect(a,"air-rifle","florida",0,{"air-rifle":[0]}).reason,"unrecognized-class-model");
 assert.equal(inspect(a,null,"ohio",0).ok,true); // advisory only
 assert.equal(inspect(a,"rifle","unknown-region",0).reason,"invalid-milestone");
 assert.equal(inspect(a,null,"ohio",6).reason,"invalid-milestone");
});
test("purchase witness uses real Free Hunt XP and CR; no campaign account, TC or inventory mutation",()=>{
 const a=fresh();
 a.credits=100000;a.xp=100000;
 assert.equal(inspect(a.freeHunt,"shotgun","reserve",4).reason,"xp-locked");
 a.freeHunt.xp=10000;
 assert.equal(inspect(a.freeHunt,"shotgun","reserve",4).reason,"unaffordable");
 a.freeHunt.credits=cost(a.freeHunt,marsh);
 const before=JSON.stringify(a);
 assert.equal(auditGearAtContract(a.freeHunt,"shotgun",{region:"reserve",completedGates:4,modelMilestones:{[marsh]:["reserve",5]}}).reason,"late-model-unlock");
 const b=inspect(a.freeHunt,"shotgun","reserve",4);
 assert.equal(b.ok,true);assert.equal(b.model,marsh);assert.equal(b.spent,a.freeHunt.credits);
 assert.equal(b.account.credits,0);assert.ok(b.account.gear[marsh]);
 assert.equal(JSON.stringify(a),before);
 const c=inspect(b.account,"shotgun","ohio",0);
 assert.equal(c.ok,true);assert.equal(c.spent,0); // historical model retained
 assert.equal(auditGearAtContract(b.account,"shotgun",{region:"ohio",completedGates:0,modelMilestones:{[marsh]:["reserve",5]}}).ok,true);
 if(!expansionWeaponModels()["lever-action"]?.includes(13))assert.equal(inspect(a.freeHunt,"lever-action","montana",0).reason,"no-credit-acquisition");
 b.account.gear[repeater]=[0,0,0,0];
 assert.equal(inspect(b.account,"lever-action","montana",0).spent,0);
});

test("canonical first-time award stays in the Free Hunt wallet and replay cannot pay again",()=>{
 const state=fresh(),a=state.freeHunt;
 state.credits=9876;state.xp=6543;
 a.credits=100;a.xp=10;
 const rootSnapshot=()=>JSON.stringify(Object.fromEntries(Object.entries(state).filter(([key])=>key!=="freeHunt")));
 const rootBefore=rootSnapshot(),job=expansionDraft(8).jobs[0],book=createExpansionSessionBook();
 const objective={protect:job.objective.protect.map(canonicalExpansionSpecies),requirements:job.objective.requirements.map(r=>({...r,where:{...r.where,species:canonicalExpansionSpecies(r.where.species)}}))};
 // Synthetic proof fixture solely for shared settlement regression; not a release or field playtest.
 const session=book.start({id:"economy-first-award-fixture",region:8,sites:[job.site],assess:s=>evaluateObjective(objective,s),objective});
 for(const r of objective.requirements)for(let i=0;i<r.count;i++)session.record({kind:r.kind,site:job.site,species:r.where.species,animalId:"proof-"+i,distanceM:90});
 assert.equal(session.finish().complete,true);
 let writes=0,saved=false,replayArgs=null;
 const persist=()=>{writes++;return saved;};
 const progression=createExpansionProgression({read:()=>a.expansionProgress,access:()=>({legacyComplete:true,readySlots:[8],harvests:a.harvests,species}),
  commit:(next,before)=>{replayArgs=[a,next,before,job.reward,job.xp,persist,null,species];return commitExpansionReward(...replayArgs);}});
 assert.equal(progression.begin(8,"contract",job.id,session.completedResult).settle(),false);
 assert.equal(a.credits,100);assert.equal(a.xp,10);assert.equal(rootSnapshot(),rootBefore);
 saved=true;
 assert.equal(progression.begin(8,"contract",job.id,session.completedResult).settle(),true);
 assert.equal(a.credits,100+job.reward);assert.equal(a.xp,10+job.xp);assert.equal(rootSnapshot(),rootBefore);
 assert.equal(progression.begin(8,"contract",job.id,session.completedResult),null);
 assert.equal(commitExpansionReward(...replayArgs),false);assert.equal(writes,2);
 assert.equal(a.credits,100+job.reward);assert.equal(a.xp,10+job.xp);assert.equal(rootSnapshot(),rootBefore);
});
function fixture(){
 const drafts=[],catalog=[],trophyProfiles={};
 for(const region of campaignEconomyOrder){
  const jobs=[],gates=[],chapters=[];
  for(let gate=0;gate<5;gate++){
   const contracts=[];
   for(let i=0;i<8;i++){
    const id=region+".j"+gate+i;contracts.push(id);
    jobs.push({id,regionId:region,chapter:gate+1,reward:20,xp:10,requiredClass:null,advisoryClass:"unavailable-class"});
   }
   const trophy=region+".g"+gate;gates.push({contracts,trophy});
   chapters.push({trophy:{id:trophy,requiredClass:"rifle"}});
   // synthetic fixture for testing arithmetic only, not campaign/review evidence
   trophyProfiles[trophy]={id:trophy,region:regionSlot(region),requiredClass:"rifle",permittedModels:[0],reward:100,xp:50};
  }
  drafts.push({definition:{id:region,gates},jobs});catalog.push({id:region,chapters});
 }
 return {drafts,catalog,trophyProfiles};
}
test("900 assignments use strict chapter order; no own reward or later reward pays for current gate",()=>{
 const f=fixture();
 const ok=auditCampaignEconomy(f);
 assert.equal(ok.ready,true);assert.equal(ok.assignments,900);assert.equal(ok.economicallyReachablePrefix,900);
 assert.equal(ok.projected.earned,800*20+100*100);
 assert.equal(ok.projected.spent,0);
 assert.equal(ok.rows[8].kind,"trophy");assert.equal(ok.rows[9].gate,1);
 f.drafts[0].jobs[16].requiredClass="shotgun"; // Ohio chapter three, story milestone now available, XP still low
 f.drafts[0].jobs[16].reward=100000;f.drafts[0].jobs[16].xp=100000;
 const blocked=auditCampaignEconomy(f);
 assert.equal(blocked.economicallyReachablePrefix,18);
 assert.deepEqual(blocked.rows[18].reasons,["xp-locked"]);
 assert.equal(blocked.rows[19].conditional,true);
 assert.equal(blocked.ready,false);
});
test("reviewed regional class bindings are narrower than global ownership and cannot be bypassed",()=>{
 const f=fixture();f.drafts[0].jobs[0].requiredClass="rifle";
 const global=auditCampaignEconomy(f);assert.equal(global.rows[0].reasons.length,0);
 const narrow=auditCampaignEconomy({...f,modelsByRegion:new Map([["ohio",{}]])});
 assert.deepEqual(narrow.rows[0].reasons,["missing-runtime-class"]);
 assert.equal(narrow.rows[0].model,null);assert.equal(narrow.economicallyReachablePrefix,0);
 assert.equal(narrow.rows[45].conditional,true);
 assert.throws(()=>auditCampaignEconomy({...f,modelsByRegion:new Map([["wrong-region",{}]])}),/Invalid reviewed regional class map/);
});
test("earlier class correction is a staged exact candidate, never a default unlock or unfunded grant",()=>{
 const f=fixture();f.drafts[0].jobs[16].requiredClass="heavy-rifle";
 const before=campaignClassMilestones();
 assert.equal(proposeEarlierClassMilestones(f).changes.length,0); // no guarantee available at this point
 for(const job of f.drafts[0].jobs.slice(0,16)){job.reward=400;job.xp=200;}
 const candidate=proposeEarlierClassMilestones(f);
 assert.equal(candidate.changes.length,1);
 assert.deepEqual(candidate.changes[0].candidate,["ohio",2]);
 assert.equal(candidate.changes[0].firstRequiredId,f.drafts[0].jobs[16].id);
 assert.equal(candidate.changes[0].readyForIntegration,false);
 assert.equal(candidate.changes[0].conditional,false);
 assert.ok(candidate.changes[0].projectedPurchase>0);
 assert.equal(candidate.audit.ready,true);
 assert.deepEqual(campaignClassMilestones(),before);
 assert.equal(classMilestonePassed("heavy-rifle","ohio",2),false);
});
test("a trophy requires only its permitted model subset, never a cheaper same-class substitution",()=>{
 const f=fixture(),id=f.drafts[0].definition.gates[0].trophy;
 f.trophyProfiles[id].permittedModels=[1];
 const blocked=auditCampaignEconomy(f);
 assert.equal(blocked.economicallyReachablePrefix,8);
 assert.deepEqual(blocked.rows[8].reasons,["xp-locked"]);
 assert.equal(blocked.rows[8].model,null);
 f.trophyProfiles[id].permittedModels=[marsh]; // not a model of the required class
 const incompatible=auditCampaignEconomy(f);
 assert.deepEqual(incompatible.rows[8].reasons,["unbound-trophy-profile"]);
 assert.equal(incompatible.rows[8].reward,0);
});
test("regional pacing summaries preserve predecessor gates despite conditional wealth",()=>{
 const f=fixture();delete f.trophyProfiles[f.drafts[0].definition.gates[0].trophy];
 const r=auditCampaignEconomy(f),summary=summarizeCampaignEconomy(r);
 assert.equal(summary.length,20);
 assert.equal(summary[0].economicallyWitnessedSteps,8);
 assert.equal(summary[0].conditionalProjection,true);
 assert.equal(summary[1].priorRegionBlocked,true);
 assert.equal(summary[1].readyFromStart,false);
 assert.equal(summary[1].economicallyWitnessedSteps,0);
 assert.ok(summary.at(-1).carryIn>0);
 assert.equal(summary.at(-1).readyFromStart,false);
 assert.equal(summary.reduce((sum,row)=>sum+row.rewardTotal,0),r.projected.earned);
 assert.equal(summary.reduce((sum,row)=>sum+row.purchaseTotal,0),r.projected.spent);
 assert.equal(summary.reduce((sum,row)=>sum+row.localBlockedSteps,0),r.blockers.length);
});
test("unbound trophies contribute no invented rewards and malformed identities are rejected",()=>{
 const f=fixture();delete f.trophyProfiles[f.drafts[0].definition.gates[0].trophy];
 const r=auditCampaignEconomy(f);
 assert.equal(r.economicallyReachablePrefix,8);
 assert.deepEqual(r.rows[8].reasons,["unbound-trophy-profile"]);
 assert.equal(r.rows[8].reward,0);assert.equal(r.rows[8].xp,0);
 assert.equal(r.rows[9].conditional,true);
 f.drafts[0].definition.gates[0].contracts[1]=f.drafts[0].definition.gates[0].contracts[0];
 assert.throws(()=>auditCampaignEconomy(f),/Invalid contract/);
});
test("real twenty-region authored source uses 900 distinct IDs and reports current blockers",async t=>{
 let legacy;
 try{legacy=await import("../planning/v4LegacyCampaignData.js");}
 catch(err){if(err.code==="ERR_MODULE_NOT_FOUND"&&String(err.message).includes("v4LegacyCampaignData.js"))return t.skip("Staged legacy dependency not on this isolated branch");throw err;}
 const r=auditCampaignEconomy({drafts:[...legacy.legacyCampaignDrafts(compileDraft),...expansionDrafts()],catalog:[...legacy.legacyCampaignCatalog(),...expansionCatalog]});
 assert.equal(r.assignments,900);assert.equal(new Set(r.rows.map(s=>s.id)).size,900);
 assert.equal(r.ready,false);assert.ok(r.blockers.some(b=>b.reasons.includes("unbound-trophy-profile")));
 assert.equal(r.rows[0].before.credits,0);assert.equal(r.rows[0].before.xp,0);
 if(expansionWeaponModels()["lever-action"]?.includes(13)){
  const lever=r.rows.filter(x=>x.requiredClass==="lever-action"&&x.kind==="contract");
  assert.equal(lever.length,4);assert.ok(lever.every(x=>x.model===13&&x.reasons.length===0&&x.conditional));
  assert.equal(lever[0].spent,1950);assert.ok(lever[0].before.credits>=1950&&lever[0].before.xp>=650);
  assert.ok(lever.slice(1).every(x=>x.spent===0));
 }
 assert.ok(r.blockers.every(b=>b.model===null));
 if(expansionWeaponModels()["double-rifle"]?.includes(14)){
  const twin=r.rows.filter(x=>x.requiredClass==="double-rifle"&&x.kind==="contract");
  assert.equal(twin.length,4);assert.ok(twin.every(x=>x.model===14&&x.conditional&&x.reasons.length===0));
  assert.equal(twin[0].spent,3250);assert.ok(twin[0].before.credits>=3250&&twin[0].before.xp>=1200);
  assert.ok(twin.slice(1).every(x=>x.spent===0));
 }
 const correction=proposeEarlierClassMilestones({drafts:[...legacy.legacyCampaignDrafts(compileDraft),...expansionDrafts()],catalog:[...legacy.legacyCampaignCatalog(),...expansionCatalog]});
 assert.ok(correction.changes.every(c=>c.readyForIntegration===false));
 const summary=summarizeCampaignEconomy(r);assert.equal(summary.length,20);assert.equal(summary.reduce((sum,s)=>sum+s.assignments,0),900);
 assert.equal(summary.reduce((sum,s)=>sum+s.economicallyWitnessedSteps,0),r.economicallyReachablePrefix);
 console.log("Staged correction candidates",JSON.stringify(correction.changes));
 console.log("Economy audit counts",JSON.stringify({assignments:r.assignments,reachablePrefix:r.economicallyReachablePrefix,blockers:r.blockers.length,projection:r.projected}));
});

test("new independent CR lever acquisition requires exact canonical model and Montana story milestone; collectible ownership persists",()=>{
 const models=expansionWeaponModels(),a=fresh().freeHunt;
 a.credits=10000;a.xp=10000;
 assert.deepEqual(campaignModelMilestones()[13],["montana",0]);
 if(!models["lever-action"]?.includes(13)){
  // Older candidate source remains fail-closed; actual newly reconciled class
  // mapping must be present before this is a gameplay availability witness.
  assert.equal(inspect(a,"lever-action","montana",0,{"lever-action":[13]}).reason,"unrecognized-class-model");
  return;
 }
 assert.equal(cost(a,13),1950);assert.equal(Number.isFinite(cost(a,repeater)),false);
 assert.equal(inspect(a,"lever-action","alaska",5).reason,"late-story-unlock");
 assert.equal(inspect(a,"lever-action","montana",0,{"lever-action":[repeater]}).reason,"no-credit-acquisition");
 assert.equal(auditGearAtContract(a,"lever-action",{region:"montana",completedGates:0,modelMilestones:{}}).reason,"missing-model-milestone");
 assert.equal(auditGearAtContract(a,"lever-action",{region:"montana",completedGates:0,modelMilestones:{13:["montana",1]}}).reason,"late-model-unlock");
 a.xp=649;assert.equal(unlocked(a,13),false);assert.equal(inspect(a,"lever-action","montana",0).reason,"xp-locked");
 a.xp=650;a.credits=1949;assert.equal(inspect(a,"lever-action","montana",0).reason,"unaffordable");
 a.credits=1950;const old=JSON.stringify(a),result=inspect(a,"lever-action","montana",0);
 assert.equal(result.ok,true);assert.equal(result.model,13);assert.equal(result.spent,1950);assert.equal(result.account.credits,0);assert.deepEqual(result.account.gear[13],[0,0,0,0]);assert.equal(JSON.stringify(a),old);
 a.gear[repeater]=[0,0,0,0];assert.equal(inspect(a,"lever-action","montana",0).spent,0);
});

test("advisory trophy class stays null; only exact permitted models, ownership or actual specialized acquisition unlock",()=>{
 const f=fixture(),id=f.drafts[0].definition.gates[0].trophy,p=f.trophyProfiles[id],authored=f.catalog[0].chapters[0].trophy;
 delete authored.requiredClass;authored.advisoryClass="heavy-rifle";p.requiredClass=null;p.permittedModels=[0,marsh];
 const ready=auditCampaignEconomy(f);assert.equal(ready.ready,true);assert.equal(ready.rows[8].requiredClass,null);assert.equal(ready.rows[8].model,0);
 p.requiredClass="rifle";assert.deepEqual(auditCampaignEconomy(f).rows[8].reasons,["unbound-trophy-profile"]);
 p.requiredClass=null;p.permittedModels=[marsh];
 const blocked=auditCampaignEconomy(f);assert.deepEqual(blocked.rows[8].reasons,["late-story-unlock"]);assert.equal(blocked.rows[8].model,null);
 assert.deepEqual(auditCampaignEconomy({...f,modelsByRegion:new Map([["ohio",{rifle:[0]}]])}).rows[8].reasons,["unbound-trophy-profile"]);
 const a=fresh().freeHunt;a.credits=100000;a.xp=100000;
 assert.equal(auditPermittedTrophyGear(a,[7],{region:"ohio",completedGates:0}).reason,"late-story-unlock"); // heavy, not broad rifle
 assert.equal(auditPermittedTrophyGear(a,[7],{region:"okavango",completedGates:4}).model,7);
 a.gear[7]=[0,0,0,0];assert.equal(auditPermittedTrophyGear(a,[7],{region:"ohio",completedGates:0}).spent,0);
 assert.equal(auditPermittedTrophyGear(a,[marsh,marsh],{region:"ohio",completedGates:3}).ok,false);
});
test("exact new CR double-rifle model story milestone never follows XP alone",()=>{
 const a=fresh().freeHunt;a.credits=100000;a.xp=100000;
 assert.deepEqual(campaignModelMilestones()[14],["serengeti",4]);
 const models=expansionWeaponModels();
 if(!models["double-rifle"]?.includes(14)){
  assert.equal(inspect(a,"double-rifle","serengeti",4,{"double-rifle":[14]}).reason,"unrecognized-class-model");
  return;
 }
 assert.equal(cost(a,14),3250);assert.equal(inspect(a,"double-rifle","serengeti",3).reason,"late-story-unlock");
 assert.equal(auditPermittedTrophyGear(a,[14],{region:"serengeti",completedGates:3}).reason,"late-story-unlock");
 assert.equal(auditGearAtContract(a,"double-rifle",{region:"serengeti",completedGates:4,modelMilestones:{}}).reason,"missing-model-milestone");
 a.xp=1199;assert.equal(inspect(a,"double-rifle","serengeti",4).reason,"xp-locked");a.xp=1200;
 a.credits=3250;const w=inspect(a,"double-rifle","serengeti",4);assert.equal(w.model,14);assert.equal(w.spent,3250);assert.equal(w.account.credits,0);
});

import test from "node:test";
import assert from "node:assert/strict";
import {fresh,cost} from "../src/game.js";
import {marsh} from "../src/specialists.js";
import {repeater} from "../src/series.js";
import {regionSlot} from "../src/v4RegionSlots.js";
import {expansionCatalog} from "../src/v4ExpansionCampaignData.js";
import {expansionDrafts} from "../src/v4ExpansionDrafts.js";
import {compileDraft} from "../src/v4ExpansionDraftCompiler.js";
import {campaignEconomyOrder,classMilestonePassed,auditGearAtContract,auditCampaignEconomy} from "../planning/v4CampaignEconomyAudit.js";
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
 const b=inspect(a.freeHunt,"shotgun","reserve",4);
 assert.equal(b.ok,true);assert.equal(b.model,marsh);assert.equal(b.spent,a.freeHunt.credits);
 assert.equal(b.account.credits,0);assert.ok(b.account.gear[marsh]);
 assert.equal(JSON.stringify(a),before);
 const c=inspect(b.account,"shotgun","ohio",0);
 assert.equal(c.ok,true);assert.equal(c.spent,0); // historical model retained
 assert.equal(inspect(a.freeHunt,"lever-action","montana",0).reason,"no-credit-acquisition");
 b.account.gear[repeater]=[0,0,0,0];
 assert.equal(inspect(b.account,"lever-action","montana",0).spent,0);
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
   chapters.push({trophy:{id:trophy}});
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
 assert.ok(r.blockers.every(b=>b.model===null));
 console.log("Economy audit counts",JSON.stringify({assignments:r.assignments,reachablePrefix:r.economicallyReachablePrefix,blockers:r.blockers.length,projection:r.projected}));
});

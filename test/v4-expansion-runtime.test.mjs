import test from "node:test";
import assert from "node:assert/strict";
import {expansionRoster,expansionWeaponModels} from "../src/v4ExpansionRuntimeCatalog.js";
import {species,rifles} from "../src/game.js";
import {expansionDependencies} from "../src/v4ExpansionCampaign.js";
test("expansion roster maps only genuine existing species and reports missing animals",()=>{
 const roster=expansionRoster(8);
 assert.equal(roster.mapping["Mule deer"],"Mule");
 assert.equal(roster.mapping.Elk,"Elk");
 assert.ok(roster.missing.includes("Bighorn sheep"));
 assert.equal(roster.mapping["Mountain lion"],"Mountain lion");
 assert.ok(!roster.unrigged.includes("Mountain lion"));
 assert.equal(expansionRoster(7),null);
 for(let slot=8;slot<20;slot++){
  const r=expansionRoster(slot);
  assert.ok(Object.values(r.mapping).every(n=>species.some(s=>s.name===n)));
  assert.ok(r.missing.length>0);
 }
});
test("weapon mappings do not silently substitute unavailable weapon classes",()=>{
 const models=expansionWeaponModels();
 assert.ok(models.rifle.includes(0));
 assert.deepEqual(models["lever-action"],[5]);
 assert.deepEqual(models["small-game"],[6]);
 assert.deepEqual(models.shotgun,[8]);
 assert.equal(models.bow,undefined);assert.equal(models.ar,undefined);
 assert.ok(Object.values(models).flat().every(i=>rifles[i]));
 assert.ok(expansionDependencies(8,{weaponClasses:Object.keys(models)}).missingWeaponClasses.includes("bow"));
});

import {fieldBuilder} from "../src/wildlife.js";
test("strict expansion renderer refuses unreviewed models without falling back",async()=>{
 await assert.rejects(fieldBuilder([{name:"Unregistered"}],{strict:true}),/Unreviewed wildlife/);
});

import {fresh,restore} from "../src/game.js";
test("game restore preserves valid expansion progress and rejects noncontiguous records",()=>{
 const state=fresh();assert.equal(restore(JSON.stringify(state)).freeHunt.expansionProgress,undefined);
 state.freeHunt.expansionProgress={version:1,completed:{8:8}};
 assert.deepEqual(restore(JSON.stringify(state)).freeHunt.expansionProgress,state.freeHunt.expansionProgress);
 state.freeHunt.expansionProgress.completed[8]=9;
 assert.throws(()=>restore(JSON.stringify(state)),/Invalid save/);
 state.freeHunt.expansionProgress={version:1,completed:{8:44,9:3}};
 assert.throws(()=>restore(JSON.stringify(state)),/Invalid save/);
});

import {commitExpansionReward} from "../src/v4ExpansionReward.js";
test("campaign wallet and progress are persisted together or rolled back",()=>{
 const a={credits:100,xp:10},next={version:1,completed:{8:1}};
 assert.equal(commitExpansionReward(a,next,undefined,50,5,()=>false),false);
 assert.deepEqual(a,{credits:100,xp:10});
 assert.equal(commitExpansionReward(a,next,undefined,50,5,()=>{assert.equal(a.credits,150);assert.equal(a.expansionProgress.completed[8],1);return true;}),true);
 assert.equal(commitExpansionReward(a,next,undefined,50,5,()=>true),false);
 assert.equal(a.credits,150);assert.equal(a.xp,15);
 assert.equal(commitExpansionReward(a,{version:1,completed:{8:3}},next,50,5,()=>true),false);
});

import {prepareExpansionHunt} from "../src/v4ExpansionLaunch.js";
test("unregistered expansion rosters cannot launch from a draft or fabricated equipment",()=>{
 const s=fresh(),job={region:8,site:0,readiness:"reviewed",survey:true,objective:{protect:["Elk"],requirements:[{kind:"sighting",count:1,distinctBy:"animalId",where:{species:"Elk",site:0}}]}};
 const launch={contract:job,field:{id:"colorado",site:0},roster:["Elk"],session:{completedResult:()=>null},equipped:0};
 assert.equal(prepareExpansionHunt(s,launch),null);
 assert.equal(prepareExpansionHunt(s,{...launch,equipped:999}),null);
 assert.equal(prepareExpansionHunt(s,{...launch,contract:{...job,readiness:"draft"}}),null);
});

import {createExpansionController} from "../src/v4ExpansionController.js";
test("campaign controller cannot open or award anything from an unverified registry",()=>{
 const s=fresh();let writes=0;
 const c=createExpansionController({state:s,registry:new Map(),legacyComplete:()=>true,persist:()=>{writes++;return true;}});
 assert.deepEqual(c.readySlots(),[]);assert.equal(c.openContract(8,"not-reviewed",0),null);
 assert.equal(writes,0);assert.equal(s.freeHunt.expansionProgress,undefined);
});

import {expansionRegionRosters} from "../src/v4ExpansionRoster.js";
import {validHarvestRegion,expansionHarvestSite} from "../src/v4ExpansionHarvestRegion.js";
import {regions} from "../src/game.js";
test("expansion slots are stable but incomplete rosters are never registered",()=>{
 assert.equal(regions.length,20);assert.equal(regions[8].length,0);
 const roster=expansionRegionRosters([{name:"Elk"},{name:"Mule"}],{Elk:[],Mule:[]});
 assert.deepEqual(roster[8],[]);
 const fake=[...regions];fake[8]=[species.find(s=>s.name==="Mule")];
 const id=species.indexOf(fake[8][0]);
 assert.equal(validHarvestRegion({c:8,site:0,id},fake,species),true);
 assert.equal(validHarvestRegion({c:8,site:6,id},fake,species),false);
 assert.equal(validHarvestRegion({c:9,site:0,id},fake,species),false);
 assert.deepEqual(expansionHarvestSite({c:8,expansionField:{id:"colorado",site:2}}),{site:2});
});

import {expansionRegionAccess} from "../src/v4ExpansionProgression.js";
test("region status distinguishes missing legacy progress, prior region and runtime review",()=>{
 const s=fresh(),p={version:1,completed:{}};
 assert.equal(expansionRegionAccess(p,8,{legacyComplete:false,readySlots:[8]}).reason,"legacy");
 assert.equal(expansionRegionAccess(p,9,{legacyComplete:true,readySlots:[8,9]}).reason,"previous");
 assert.equal(expansionRegionAccess(p,8,{legacyComplete:true,readySlots:[]}).reason,"review");
 assert.equal(expansionRegionAccess(p,8,{legacyComplete:true,readySlots:[8]}).available,true);
 const c=createExpansionController({state:s,registry:new Map(),legacyComplete:()=>true,persist:()=>true});
 assert.deepEqual(c.status(8),{contracts:0,trophies:0,complete:false,available:false,reason:"review",mission:null});
 assert.equal(c.status(7),null);
});
test("a cyclic trophy receipt cannot partially change the campaign wallet",()=>{
 const id=expansionDraftForSerialization(8),before={version:1,completed:{8:8}},after={version:1,completed:{8:9}};
 const a={credits:100,xp:10,expansionProgress:before,harvests:[]},report={expansionTrophy:id,c:8,reward:300,xp:80};
 report.self=report;
 assert.equal(commitExpansionReward(a,after,before,300,80,()=>true,report),false);
 assert.equal(a.credits,100);assert.equal(a.expansionProgress,before);assert.equal(a.harvests.length,0);
});
import {expansionDraft} from "../src/v4ExpansionCampaign.js";
const expansionDraftForSerialization=slot=>expansionDraft(slot).definition.gates[0].trophy;

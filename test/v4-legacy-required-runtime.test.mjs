import test from "node:test";
import assert from "node:assert/strict";
import {fresh,restore,species} from "../src/game.js";
import {collectCase,validStory} from "../src/story.js";
import {canonicalLegacyVerifier,validRequiredLegacySave,requiredLegacyWeaponClass,createLegacyRequiredController} from "../src/v4LegacyRequiredRuntime.js";
import {legacyExpansionComplete} from "../src/v4ExpansionLegacyGate.js";

test("runtime canonical legacy gate preserves historical Ohio trophy and entitlements, never infers completion",()=>{
 const old=fresh();old.freeHunt.story={7:{stage:3,trophies:[]}};
 const report=collectCase(old.freeHunt,{regional:true,c:7,slot:0,survey:false,confirmed:true,gun:0},{distance:21,zones:["Heart"]},1700000000000);
 assert.ok(report&&validStory(old.freeHunt));old.freeHunt.credits=50000;
 old.v4RequiredLegacy={version:2,receipts:[],completed:{}};
 const restored=restore(JSON.stringify(old));
 assert.deepEqual(restored.freeHunt.story,old.freeHunt.story);assert.equal(restored.freeHunt.credits,old.freeHunt.credits);
 const v=canonicalLegacyVerifier(species);assert.deepEqual(v.inspect(restored),old.v4RequiredLegacy);
 assert.equal(legacyExpansionComplete(restored,v.verifyRequiredLegacyCampaign),false);
 assert.equal(v.proposeArchivedTrophy(restored),null);
 assert.equal(requiredLegacyWeaponClass(restored,0),"rifle");
 assert.equal(requiredLegacyWeaponClass(restored,9),null); // unowned gear
});
test("canonical save entry rejects fake ordered legacy counts and unreviewed field evidence, preserves noncampaign historical fields",()=>{
 const state=fresh();state.v4Campaign={version:1,receipts:{ohio:{contracts:["legacy"]}}};
 assert.deepEqual(restore(JSON.stringify(state)).v4Campaign,state.v4Campaign);
 assert.equal(validRequiredLegacySave(state,species),true);
 const raw=structuredClone(state);raw.v4RequiredLegacy={version:2,receipts:[],completed:{7:45}};
 assert.throws(()=>restore(JSON.stringify(raw)),/Invalid save/);
 raw.v4RequiredLegacy={version:2,receipts:[{region:7,id:"ohio.first-look",kind:"contract",proof:{id:"invented",region:7,events:[]}}],completed:{7:1}};
 assert.throws(()=>restore(JSON.stringify(raw)),/Invalid save/);
});

test("canonical runtime controller rejects direct draft legacy field and archive adoption",()=>{
 const state=fresh(),controller=createLegacyRequiredController(state,species,()=>true);
 const step=controller.next();assert.equal(step.region,7);
 assert.equal(controller.openContract(step.region,step.id,0,()=>0),null);
 assert.equal(controller.openContract(6,step.id,0,()=>0),null);
 assert.equal(controller.adoptArchivedTrophy(),false);
 assert.equal(state.v4RequiredLegacy,undefined);
});

import {prepareOhioRequiredSurvey,legacySurveyField} from "../src/v4LegacySurveyField.js";
import {legacyExistingDraft} from "../planning/v4LegacyCampaignData.js";
import {regions} from "../src/game.js";
import {createLegacyFieldProofSession} from "../planning/v4LegacyFieldProof.js";
import {evaluateObjective} from "../src/v4Objectives.js";
test("Ohio staged survey bridge uses current physical property site and actual roster; copied launch cannot enter",()=>{
 const state=fresh(),job={...legacyExistingDraft(7).jobs[0],readiness:"reviewed"};
 const view={region:7,site:0,reviewed:true,routeKind:"ohio-property"}; // private adapter fixture, not actual release registry
 assert.equal(prepareOhioRequiredSurvey(state,job,{...view,reviewed:false},0,[],regions[7]),null);
 assert.equal(prepareOhioRequiredSurvey(state,{...job,survey:false},view,0,[],regions[7]),null);
 assert.equal(prepareOhioRequiredSurvey(state,job,{...view,site:1},0,[],regions[7]),null);
 const setup=prepareOhioRequiredSurvey(state,job,view,0,[],regions[7]);assert.ok(setup);
 const session=createLegacyFieldProofSession({state,job,id:"private-legacy-survey",species,readSite:setup.readSite,evaluateObjective,validateArtifact:()=>false});
 const handle={job,gun:0,hunt:setup.hunt,session};assert.ok(legacySurveyField(setup.hunt,handle));
 assert.equal(legacySurveyField({...setup.hunt},handle),null);assert.equal(legacySurveyField(setup.hunt,null),null);
});

import {ranchLever,twinSporting} from "../src/specialists.js";
import {expansionWeaponModels} from "../src/v4ExpansionRuntimeCatalog.js";
test("validated Phase 6 credit lever is recognized only through real catalog ownership and exact required class",()=>{
 const s=fresh();assert.deepEqual(expansionWeaponModels()["lever-action"],[5,ranchLever]);
 assert.equal(requiredLegacyWeaponClass(s,ranchLever),null);
 s.freeHunt.gear[ranchLever]=[0,0,0,0];assert.equal(requiredLegacyWeaponClass(s,ranchLever),"lever-action");
 assert.deepEqual(expansionWeaponModels()["double-rifle"],[twinSporting]);
 assert.equal(requiredLegacyWeaponClass(s,twinSporting),null);s.freeHunt.gear[twinSporting]=[0,0,0,0];assert.equal(requiredLegacyWeaponClass(s,twinSporting),"double-rifle");
 assert.equal(expansionWeaponModels().bow,undefined); // expansion archery route still unreviewed
});

import {deployVerified} from "../src/free.js";
test("actual required survey deployment debits owned consumable once and rolls back a rejected save",()=>{
 const state=fresh(),account=state.freeHunt,job={...legacyExistingDraft(7).jobs[0],readiness:"reviewed"};
 const view={region:7,site:0,reviewed:true,routeKind:"ohio-property"};account.stock.corn1=2;
 const setup=prepareOhioRequiredSurvey(state,job,view,0,["corn1"],regions[7]);assert.ok(setup);
 const h=setup.hunt,prior=account.gun;let writes=0;
 assert.equal(deployVerified(account,h,()=>{writes++;return false;}),false);
 assert.equal(account.stock.corn1,2);assert.equal(account.gun,prior);assert.equal(h.started,undefined);
 assert.equal(deployVerified(account,h,()=>{writes++;return true;}),true);
 assert.equal(account.stock.corn1,1);assert.equal(h.started,true);
 assert.equal(deployVerified(account,h,()=>{writes++;return true;}),false);
 assert.equal(account.stock.corn1,1);assert.equal(writes,2);
});

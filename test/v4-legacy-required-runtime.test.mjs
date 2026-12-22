import test from "node:test";
import assert from "node:assert/strict";
import {fresh,restore,species} from "../src/game.js";
import {collectCase,validStory} from "../src/story.js";
import {canonicalLegacyVerifier,validRequiredLegacySave,requiredLegacyWeaponClass} from "../src/v4LegacyRequiredRuntime.js";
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

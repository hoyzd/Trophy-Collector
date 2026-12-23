import test from "node:test";
import assert from "node:assert/strict";
import {fresh,restore,species} from "../src/game.js";
import {cases,order,champion,collectCase,validStory} from "../src/story.js";
import {currentBodyVersion} from "../src/wildlife.js";
import {legacyCampaignCatalog,legacySlots} from "../planning/v4LegacyCampaignData.js";
import {exactLegacyBoardRecord} from "../planning/v4LegacyEvidenceMigration.js";
import {canonicalLegacyVerifier,validLegacyArchiveForAdoption,validRequiredLegacySave} from "../src/v4LegacyRequiredRuntime.js";

// Unit fixture constructed through the real historical story report writer,
// not an actual player save, completed gameplay, or a proposed new trophy.
test("all 39 historical board positions round-trip through actual old-format writer and restore without granting any required chapter progress",()=>{
 const state=fresh(),a=state.freeHunt;a.story={};
 for(const c of order){
  const board=(a.story[c]={stage:0,trophies:[]});
  for(let slot=0;slot<(c===7?4:5);slot++){
   board.stage=3;const e=cases(c)[slot],spec=species.find(s=>s.name===e.animal),hit={distance:42+slot,zones:["Heart"]};
   if(c!==7){assert.ok(spec,e.animal);hit.genes=champion(spec,c,slot);hit.bodyVersion=currentBodyVersion(spec);}
   const record=collectCase(a,{regional:true,c,slot,survey:false,confirmed:true,gun:0},hit,1700000000000+c*5+slot);
   assert.ok(record);assert.ok(validStory(a));
  }
 }
 // Keep the old inventory, currency and historical board; an old count-only
 // completion field cannot become a verified mandatory campaign receipt.
 state.v4Campaign={version:1,legacyRegions:Object.keys(legacySlots),receipts:{}};
 a.credits+=800000;a.xp+=5000;
 const original=JSON.parse(JSON.stringify(state)),restored=restore(JSON.stringify(state));
 assert.deepEqual(restored.freeHunt.story,original.freeHunt.story);assert.equal(restored.freeHunt.credits,original.freeHunt.credits);
 assert.equal(restored.freeHunt.xp,original.freeHunt.xp);assert.deepEqual(restored.freeHunt.gear,original.freeHunt.gear);
 assert.deepEqual(restored.v4Campaign,original.v4Campaign);
 let adopted=0;
 for(const region of legacyCampaignCatalog()){
  const c=legacySlots[region.id];for(const [i,ch] of region.chapters.entries()){
   const record=exactLegacyBoardRecord(restored,ch.trophy.id,validLegacyArchiveForAdoption);
   if(c===7&&i===4)assert.equal(record,null);else{assert.deepEqual(record,original.freeHunt.story[c].trophies[i]);adopted++;}
  }
 }
 assert.equal(adopted,39);assert.equal(exactLegacyBoardRecord(restored,"ohio.white-ghost",validLegacyArchiveForAdoption),null);
 const v=canonicalLegacyVerifier(species);assert.deepEqual(v.inspect(restored),{version:2,receipts:[],completed:{}});
 assert.equal(v.next(restored).region,7);assert.equal(v.next(restored).kind,"contract");assert.equal(v.proposeArchivedTrophy(restored),null);
 for(const c of order)assert.equal(v.verifyRequiredLegacyCampaign(restored,c),false);
 assert.equal(validRequiredLegacySave(restored,species),true);
 assert.deepEqual(restored.freeHunt.story,original.freeHunt.story);
});

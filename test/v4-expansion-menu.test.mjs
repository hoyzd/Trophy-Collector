import test from "node:test";import assert from "node:assert/strict";
import {expansionMenu,expansionDirectory} from "../src/v4ExpansionMenu.js";
import {expansionBuildRegistry} from "../src/v4ExpansionRegistry.js";
import {legacyExpansionComplete} from "../src/v4ExpansionLegacyGate.js";
import {fieldRegionName} from "../src/v4ExpansionRegionName.js";
import {fresh,chapters,hunts,rifles} from "../src/game.js";
import {createExpansionController} from "../src/v4ExpansionController.js";
test("unreleased regions cannot expose story details or launch actions",()=>{
 const s=fresh(),registry=expansionBuildRegistry();assert.equal(registry.size,0);
 const c=createExpansionController({state:s,registry,legacyComplete:()=>true,persist:()=>true});
 assert.equal(expansionDirectory(c).length,12);assert.ok(expansionDirectory(c).every(r=>!r.available));
 const markup=expansionMenu(c,8,s.freeHunt,rifles);assert.ok(!markup.includes('data-action="expansionLaunch"'));assert.ok(markup.includes("Region not yet released"));
 assert.equal(legacyExpansionComplete(s),false);s.next=hunts.length;assert.equal(legacyExpansionComplete(s),false);
});
test("briefing escapes user-visible text and refuses unowned mandatory equipment",()=>{
 const status={contracts:3,trophies:0,available:true,mission:{title:"<fixture>",requiredClass:"bow",models:[99],reward:12,xp:2}};
 const markup=expansionMenu({status:()=>status},8,fresh().freeHunt,rifles,"<saved>");
 assert.ok(markup.includes("&lt;fixture&gt;"));assert.ok(markup.includes("&lt;saved&gt;"));assert.ok(markup.includes("Required equipment not owned"));assert.ok(!markup.includes('data-action="expansionLaunch"'));
 assert.equal(fieldRegionName(7,chapters),chapters[7]);assert.notEqual(fieldRegionName(8,chapters),"Unknown region");
});

import {expansionTrophyBoard} from "../src/v4ExpansionTrophyBoard.js";
import {expansionDraft} from "../src/v4ExpansionCampaign.js";
test("trophy board never reveals names until the exact receipt and gate both exist",()=>{
 const s=fresh(),a=s.freeHunt,id=expansionDraft(8).definition.gates[0].trophy;
 assert.equal(expansionTrophyBoard(a,8).length,5);assert.ok(expansionTrophyBoard(a,8).every(t=>!t.recovered&&!Object.hasOwn(t,"name")));
 a.harvests.push({c:8,expansionTrophy:id});assert.equal(expansionTrophyBoard(a,8)[0].recovered,false);
 a.expansionProgress={version:1,completed:{8:9}};assert.equal(expansionTrophyBoard(a,8)[0].recovered,true);
 assert.ok(expansionTrophyBoard(a,8).slice(1).every(t=>!t.recovered&&!Object.hasOwn(t,"name")));
});
test("free exploration selection exposes six sites only on a completed reviewed region",()=>{
 const s=fresh(),status={contracts:40,trophies:5,complete:true,available:true,mission:null};
 const markup=expansionMenu({status:()=>status},8,s.freeHunt,rifles);
 assert.ok(markup.includes('data-action="expansionFree"'));assert.ok(markup.includes('id="expansionSite"'));
 assert.equal((markup.match(/aria-label="Unrevealed trophy"/g)||[]).length,5);
 const c=createExpansionController({state:s,registry:new Map(),legacyComplete:()=>true,persist:()=>true});assert.equal(c.openFree(8,0,0),null);
});

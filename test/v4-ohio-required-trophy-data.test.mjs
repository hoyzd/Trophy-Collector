import test from "node:test";import assert from "node:assert/strict";
import {species} from "../src/game.js";
import {genetics,trophyRarity} from "../src/genetics.js";
import {wildlifeRevision} from "../src/v4WildlifeFoundation.js";
import {compoundBow} from "../src/v4Archery.js";
import {legacyCampaignCatalog} from "../planning/v4LegacyCampaignData.js";
import {ohioRequiredTrophyDrafts,validOhioSurvivorCandidate} from "../planning/v4OhioRequiredTrophyData.js";
import {formation} from "../src/trophy.js";
import {measureCrownV1} from "../src/v4CrownMeasure.js";
test("exact five Ohio board identities, no optional replacement or fabricated old required profile",()=>{
 const rows=ohioRequiredTrophyDrafts(species),catalog=legacyCampaignCatalog().find(r=>r.id==="ohio");
 assert.deepEqual(rows.map(r=>r.id),catalog.chapters.map(c=>c.trophy.id));assert.equal(rows.length,5);
 assert.ok(rows.slice(0,4).every((r,i)=>r.profile===null&&r.legacyArchive.region===7&&r.legacyArchive.regionalBoardIndex===i));
 assert.ok(rows.every(r=>r.readiness==="draft"&&!r.reviewed&&r.blocking.length));
 assert.equal(rows[4].legacyArchive,null);assert.equal(rows[4].markIntent.rendered,false);
 assert.equal(rows[4].profile.requiredClass,"bow");assert.deepEqual(rows[4].profile.permittedModels,[compoundBow]);
});
test("immutable survivor phenotype was produced by the real natural generator and measured from actual crown paths",()=>{
 const {profile}=ohioRequiredTrophyDrafts(species)[4],spec=species.find(s=>s.name==="Whitetail");
 assert.ok(validOhioSurvivorCandidate(profile,species));
 const generated=genetics(spec,profile.genes.seed,0,false,{months:90,month:9,sex:"Male",generatorVersion:wildlifeRevision,farmRack:2,health:.96,nutrition:.98});
 assert.deepEqual(generated,profile.genes);
 assert.deepEqual(measureCrownV1(formation(spec,profile.genes)),profile.genes.metrics);
 assert.equal(trophyRarity({spec,g:profile.genes}),"Legendary");
 assert.equal(validOhioSurvivorCandidate({...profile,genes:{...profile.genes,score:400}},species),false);
 assert.equal(validOhioSurvivorCandidate({...profile,permittedModels:[0]},species),false);
 assert.equal(validOhioSurvivorCandidate({...profile,site:3},species),false);
 profile.genes.score=1;assert.equal(ohioRequiredTrophyDrafts(species)[4].profile.genes.score,229);
});

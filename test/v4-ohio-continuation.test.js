import test from "node:test";
import assert from "node:assert/strict";
import {assembleOhioContinuation,readyOhioPrefix,canonicalOhioOpeningIds} from "../src/v4OhioContinuation.js";
import {validateRegion} from "../src/v4RegionalProgression.js";
const opening=canonicalOhioOpeningIds.map(id=>({id,region:7,regionId:"ohio",reward:80,xp:40,
 objective:{protect:["Whitetail"],requirements:[{kind:"sighting",count:1,where:{species:"Whitetail",site:0}}]}}));
const allFields=["species","site","animalId","sex","age","points","score","weightKg","distanceM","cameraSites","hits","hour","weather","mode","form","stage","coat","evidenceId"];
const capabilities={protectedSurvey:true,...Object.fromEntries(["sighting","track","shed","harvest","evidence"].map(k=>[k,{verified:true,fields:allFields}]))};
test("exact published opening IDs are retained when assembling the forty-contract campaign",()=>{
 const a=assembleOhioContinuation(opening);
 assert.equal(validateRegion(a.definition),true);assert.equal(a.catalog.length,40);
 assert.deepEqual(a.definition.gates[0].contracts,canonicalOhioOpeningIds);
 assert.equal(a.catalog[0],opening[0]);assert.equal(a.catalog.at(-1).id,"ohio.earls-last-page");
 assert.equal(assembleOhioContinuation([...opening].reverse()),null);
});
test("verified chapters expose only a contiguous playable prefix",()=>{
 const a=assembleOhioContinuation(opening),v=Object.fromEntries(a.definition.gates.map(g=>[g.trophy,true]));
 const all=readyOhioPrefix(a,capabilities,v);
 assert.equal(all.verifiedChapters,5);assert.equal(all.definition.staged,undefined);
 const blocked=readyOhioPrefix(a,{...capabilities,track:{verified:false,fields:allFields}},v);
 assert.equal(blocked.verifiedChapters,1);assert.equal(blocked.definition.staged,true);assert.equal(blocked.catalog.length,8);
 const missing=readyOhioPrefix(a,capabilities,{...v,"ohio.scragg":false});
 assert.equal(missing.verifiedChapters,1);assert.equal(missing.catalog.length,8);
});

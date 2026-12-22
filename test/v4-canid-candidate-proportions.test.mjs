import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {inspectCanidCandidateProportions} from "../planning/v4CanidCandidateProportions.js";
const dir=process.env.PHASE7_CANID_ASSET_DIR?new URL(process.env.PHASE7_CANID_ASSET_DIR):new URL("../src/assets/expansion/",import.meta.url);
const fixtures=[["Coyote","coyote-1.glb","33f55267b84b019343496f5e024f7b23c197501db76df0a86eebb2ed66fd57b1",.6301348384,.2217983721,364],["Red fox","red-fox-1.glb","d6a137cec77d801eec262d858cf3724aae163916577550992e91765f39a50c13",.4626208379,.1613744235,247]];
for(const [species,file,sha256,body,tail,count] of fixtures)test("exact original review-only "+species+" physical geometry baseline",async t=>{
 let bytes;try{bytes=await readFile(new URL(file,dir));}catch(err){if(err.code==="ENOENT"){t.skip("Independent exact candidate binary not present");return;}throw err;}
 const manifest={species,sha256,released:false},r=inspectCanidCandidateProportions(bytes,manifest);
 assert.equal(r.valid,true);assert.ok(Math.abs(r.projectedNoseToTailRoot-body)<1e-6);assert.ok(Math.abs(r.tailRigPathProxy-tail)<1e-6);assert.equal(r.dominantBrushVertexCount,count);
 assert.equal(r.score,null);assert.equal(r.rarity,null);assert.equal(r.releaseAuthorized,false);assert.equal(r.reviewOnly,true);
 assert.equal(inspectCanidCandidateProportions(bytes,{...manifest,sha256:"0".repeat(64)}).valid,false);
 assert.equal(inspectCanidCandidateProportions(bytes,{...manifest,released:true}).valid,false);
 assert.equal(inspectCanidCandidateProportions(bytes,{...manifest,species:"Wolf"}).valid,false);
});

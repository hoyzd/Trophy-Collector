import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {expansionCatalog} from "../src/v4ExpansionCampaignData.js";
import {expansionDrafts} from "../src/v4ExpansionDrafts.js";
import {compileDraft} from "../src/v4ExpansionDraftCompiler.js";
import {expansionSiteWildlifeWeight} from "../src/v4ExpansionEcology.js";
import {collectWildlifeReviewCandidates,auditRegionalWildlifeReadiness,wildlifeAuditRegionOrder} from "../planning/v4RegionalWildlifeReadiness.js";

const hash="a".repeat(64);
const exactManifest={id:"american-alligator",species:"Alligator mississippiensis",path:"candidate.glb",sha256:hash,
 sourceSha256:hash,license:"CC0-1.0",status:"review-only",releaseReady:false};
test("exact candidate identity and provenance are checked; approval fields do not promote a runtime model",()=>{
 const r=collectWildlifeReviewCandidates({
  mammalSources:[{species:"Bighorn sheep",slug:"bighorn-sheep",sha256:hash,license:"CC0-1.0",status:"unreviewed-source"}],
  stagedMammals:[{species:"Coyote",file:"coyote.glb",sha256:hash,sourceSha256:hash,license:"CC0-1.0",released:true}],
  nonMammals:[{...exactManifest,releaseReady:true,visualBodyApproved:true},{...exactManifest,species:"Crocodylus niloticus"},{...exactManifest,id:"unknown-animal"}]
 });
 assert.equal(r.candidates.get("Bighorn sheep")[0].status,"source-only");
 assert.equal(r.candidates.get("Coyote")[0].status,"review-only");
 assert.equal(r.candidates.get("American alligator").length,1);
 assert.equal(r.candidates.get("American alligator")[0].status,"review-only");
 assert.equal(r.candidates.has("Crocodile"),false);
 assert.equal(r.invalid.length,2);
});
async function authored(t){
 let legacy;
 try{legacy=await import("../planning/v4LegacyCampaignData.js");}
 catch(err){if(err.code==="ERR_MODULE_NOT_FOUND"&&String(err.message).includes("v4LegacyCampaignData.js")){t.skip("Independent legacy staged module absent");return null;}throw err;}
 const manifests=process.env.PHASE7_READINESS_MANIFESTS?JSON.parse(process.env.PHASE7_READINESS_MANIFESTS):{};
 const paths={
  mammalSources:"../dev/model-intake/expansion-batch-01.json",
  stagedMammals:"../src/assets/expansion/manifest.json",
  nonMammals:"../dev/model-intake/phase7-nonmammal/manifest.json",
  serpents:"../dev/model-intake/phase7-serpents/manifest.json"
 };
 for(const [key,path] of Object.entries(paths))if(!Object.hasOwn(manifests,key)){
  try{manifests[key]=JSON.parse(await readFile(new URL(path,import.meta.url),"utf8"));}
  catch(err){if(err.code!=="ENOENT")throw err;manifests[key]=[];}
 }
 return {catalog:[...legacy.legacyCampaignCatalog(),...structuredClone(expansionCatalog)],
  drafts:[...legacy.legacyCampaignDrafts(compileDraft),...expansionDrafts()],manifests};
}
test("real 20 roster targets and 900 unique assignments, exact model reuse and six-site habitat configuration",async t=>{
 const source=await authored(t);if(!source)return;
 const a=auditRegionalWildlifeReadiness(source);
 assert.equal(a.regions.length,20);
 assert.deepEqual(a.regions.map(r=>r.region),wildlifeAuditRegionOrder);
 assert.equal(a.assignments.length,900);
 assert.equal(new Set(a.assignments.map(r=>r.id)).size,900);
 assert.ok(a.regions.every(r=>r.rosterTargetMet));
 assert.ok(a.regions.filter(r=>r.slot>=8).every(r=>r.sites.length===6&&r.sites.every(site=>site.eligible.length>0)&&r.habitatUnmapped.length===0));
 assert.equal(a.assignments.filter(r=>r.blockers.includes("configured-incompatible")).length,0);
 const colorado=a.regions.find(r=>r.region==="colorado"),mule=colorado.roster.find(r=>r.label==="Mule deer");
 assert.equal(mule.canonicalName,"Mule");assert.equal(mule.status,"existing-runtime-model");
 assert.equal(mule.alreadyPlayableHere,false);assert.equal(mule.manualVisualApproved,false);
 const ohio=a.regions.find(r=>r.region==="ohio"),deer=ohio.roster.find(r=>r.label==="Whitetail");
 assert.equal(deer.alreadyPlayableHere,true);
 assert.equal(a.firstBlockedAssignment?.id,a.assignments.find(r=>r.blockers.length)?.id);
 assert.equal(a.releaseAuthorized,false);
 const states={};for(const row of a.regions.flatMap(r=>r.roster))states[row.status]=(states[row.status]??0)+1;
 console.log("Authored regional wildlife snapshot",JSON.stringify({assignments:a.assignments.length,states,distinctLabels:a.distinctLabels,
  distinctReviewFamilies:a.distinctReviewFamilies,firstBlockedRegion:a.firstBlockedRegion,firstBlockedAssignment:a.firstBlockedAssignment?.id,
  invalidCandidateRecords:a.invalidCandidateRecords.length,blockedAssignments:a.assignments.filter(r=>r.blockers.length).length}));
});
test("generic candidate donors and unresolved live label variants are not exact releases",async t=>{
 const source=await authored(t);if(!source)return;
 source.manifests.nonMammals=[exactManifest,{...exactManifest,id:"wild-turkey",species:"Meleagris gallopavo"},{...exactManifest,id:"black-caiman",species:"Melanosuchus niger"}];
 const a=auditRegionalWildlifeReadiness(source),roster=id=>a.regions.find(r=>r.region===id).roster;
 assert.equal(roster("florida").find(r=>r.label==="American alligator").status,"review-only-candidate");
 assert.equal(roster("florida").find(r=>r.label==="American alligator").modelAvailable,false);
 assert.equal(roster("ohio").find(r=>r.label==="Eastern wild turkey").status,"related-candidate-needs-identity-review");
 assert.equal(roster("brazil").find(r=>r.label==="Caiman").modelAvailable,false);
 assert.equal(roster("brazil").find(r=>r.label==="Caiman").relatedCandidate.name,"Black caiman");
 const buffalo=roster("serengeti").find(r=>r.label==="African buffalo");
 assert.equal(buffalo.modelAvailable,false);assert.equal(buffalo.relatedRuntimeName,"Buffalo");
});
test("duplicate canonical aliases and geographic variant families cannot inflate region roster count",async t=>{
 const source=await authored(t);if(!source)return;
 source.catalog.find(r=>r.id==="reserve").species.push("Mule deer");
 source.catalog.find(r=>r.id==="florida").species.push("Feral pig");
 const a=auditRegionalWildlifeReadiness(source);
 const reserve=a.regions.find(r=>r.region==="reserve"),florida=a.regions.find(r=>r.region==="florida");
 assert.equal(reserve.rosterTargetMet,false);assert.deepEqual(reserve.duplicateFamilies.find(f=>f.reviewFamily==="Mule").labels,["Mule","Mule deer"]);
 assert.equal(florida.rosterTargetMet,false);assert.deepEqual(florida.duplicateFamilies.find(f=>f.reviewFamily==="Wild boar").labels,["Feral hog","Feral pig"]);
});
test("ineligible and mismatched staged field targets fail coverage; one legacy generic habitat is not six reviewed sites",async t=>{
 const source=await authored(t);if(!source)return;
 const d=source.drafts.find(d=>d.definition.id==="colorado"),job=d.jobs[0],req=job.objective.requirements[0];
 const wrong=Array.from({length:6},(_,i)=>i).find(i=>i!==job.site&&expansionSiteWildlifeWeight(8,req.where.species,i)===0);
 assert.notEqual(wrong,undefined);
 req.where.site=wrong;
 const a=auditRegionalWildlifeReadiness(source),row=a.assignments.find(r=>r.id===job.id);
 assert.ok(row.blockers.includes("configured-incompatible"));
 assert.ok(row.blockers.includes("target-site-mismatch"));
 const reserve=a.regions.find(r=>r.region==="reserve");
 assert.equal(reserve.sites.every(s=>s.eligible.length===0&&s.unverified.length>0),true);
});
test("CI records alone cannot mark exact regional model visuals approved",async t=>{
 const source=await authored(t);if(!source)return;
 const review={region:8,species:"Elk",bodyVersion:"elk-1",buildId:"fixture",approved:true,manual:false,reviewRef:"fixture-ci"};
 const registry=new Map([[8,{region:8,regionId:"colorado",buildId:"fixture",species:{Elk:"Elk"},
  speciesEvidence:{Elk:{buildId:"fixture",passed:true,testRef:"fixture-ci"}}}]]);
 const row=r=>r.regions.find(region=>region.region==="colorado").roster.find(x=>x.label==="Elk");
 const ci=auditRegionalWildlifeReadiness({...source,registry,visualReviews:[review]});
 assert.equal(row(ci).manualVisualApproved,false);assert.equal(ci.releaseAuthorized,false);
 const explicit=auditRegionalWildlifeReadiness({...source,registry,visualReviews:[{...review,manual:true,reviewRef:"synthetic-review-fixture"}]});
 assert.equal(row(explicit).manualVisualApproved,true);
 assert.equal(explicit.releaseAuthorized,false); // individual review is never campaign acceptance
});

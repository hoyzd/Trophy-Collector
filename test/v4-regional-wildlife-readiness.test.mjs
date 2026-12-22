import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {expansionCatalog} from "../src/v4ExpansionCampaignData.js";
import {expansionDrafts} from "../src/v4ExpansionDrafts.js";
import {compileDraft} from "../src/v4ExpansionDraftCompiler.js";
import {expansionSiteWildlifeWeight} from "../src/v4ExpansionEcology.js";
import {collectWildlifeReviewCandidates,auditRegionalWildlifeReadiness,wildlifeAuditRegionOrder,prioritizeModelCoverage,collectStagedLegacyViewpoints} from "../planning/v4RegionalWildlifeReadiness.js";

const hash="a".repeat(64);
const exactManifest={id:"american-alligator",species:"Alligator mississippiensis",path:"candidate.glb",sha256:hash,
 sourceSha256:hash,license:"CC0-1.0",status:"review-only",releaseReady:false};
test("exact candidate identity and provenance are checked; approval fields do not promote a runtime model",()=>{
 const r=collectWildlifeReviewCandidates({
  mammalSources:[{species:"Bighorn sheep",slug:"bighorn-sheep",sha256:"b".repeat(64),license:"CC0-1.0",status:"unreviewed-source"}],
  stagedMammals:[{species:"Coyote",file:"coyote.glb",sha256:"c".repeat(64),sourceSha256:hash,license:"CC0-1.0",released:true}],
  nonMammals:[{...exactManifest,releaseReady:true,visualBodyApproved:true},{...exactManifest,species:"Crocodylus niloticus"},{...exactManifest,id:"unknown-animal"}],
  authoredCandidates:[{species:"Pronghorn",sha256:"d".repeat(64),reviewOnly:true,liveRegistration:false,visualAcceptance:false,provenance:"original fixture",licensing:"original",generator:"build.mjs",sourcePath:"generate.mjs",sourceCommit:"a".repeat(40)}]
 });
 assert.equal(r.candidates.get("Bighorn sheep")[0].status,"source-only");
 assert.equal(r.candidates.get("Coyote")[0].status,"review-only");
 assert.equal(r.candidates.get("American alligator").length,1);
 assert.equal(r.candidates.get("American alligator")[0].status,"review-only");
 assert.equal(r.candidates.has("Crocodile"),false);
 assert.equal(r.candidates.get("Pronghorn")[0].status,"review-only");
 assert.equal(r.candidates.get("Pronghorn")[0].source,"authored-candidate");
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
  serpents:"../dev/model-intake/phase7-serpents/manifest.json",easternCandidates:["../dev/model-intake/phase7-eastern-turkey/manifest.json","../dev/model-intake/phase7-eastern-turkey/manifest-hen.json"],duskyCandidates:"../dev/model-intake/phase7-dusky-grouse/manifest.json",flightlessCandidates:"../dev/model-intake/phase7-flightless/manifest.json",birdFlightSources:"../dev/model-intake/phase7-bird-flight/sources.json",birdFlightLods:"../dev/model-intake/phase7-bird-flight/lod-report.json",authoredCandidates:["../dev/model-intake/pronghorn-original-manifest.json","../dev/model-intake/marmot-original-manifest.json"]
 };
 for(const [key,path] of Object.entries(paths))if(!Object.hasOwn(manifests,key)){
  manifests[key]=[];
  for(const file of Array.isArray(path)?path:[path])try{const manifest=JSON.parse(await readFile(new URL(file,import.meta.url),"utf8"));manifests[key].push(...(Array.isArray(manifest)?manifest:[manifest]));}
  catch(err){if(err.code!=="ENOENT")throw err;}
 }
 let legacyViewpointProfiles=JSON.parse(process.env.PHASE7_LEGACY_VIEWPOINT_PROFILES??"[]");
 if(!legacyViewpointProfiles.length)try{const v=await import("../src/v4LegacyViewpoints.js");legacyViewpointProfiles=Array.from({length:7},(_,slot)=>v.legacyViewpoints(slot).map(x=>v.legacyViewpointProfile(slot,x.id))).flat();}catch(err){if(err.code!=="ERR_MODULE_NOT_FOUND")throw err;}
 return {catalog:[...legacy.legacyCampaignCatalog(),...structuredClone(expansionCatalog)],
  drafts:[...legacy.legacyCampaignDrafts(compileDraft),...expansionDrafts()],manifests,legacyViewpointProfiles};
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
 source.manifests.easternCandidates=[];
 source.manifests.nonMammals=[exactManifest,{...exactManifest,id:"wild-turkey",species:"Meleagris gallopavo",sha256:"5".repeat(64)},{...exactManifest,id:"black-caiman",species:"Melanosuchus niger",sha256:"6".repeat(64)}];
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

test("exact model work queue prioritizes required region sequence, repeated demand and separate variants",async t=>{
 const source=await authored(t);if(!source)return;
 const a=auditRegionalWildlifeReadiness(source),queue=prioritizeModelCoverage(a),newQueue=prioritizeModelCoverage(a,{expansionOnly:true});
 assert.equal(new Set(queue.map(x=>x.canonicalName)).size,queue.length);
 assert.ok(queue.every(item=>item.status!=="existing-runtime-model"));
 assert.ok(queue.some(item=>item.canonicalName==="Feral pig")&&queue.some(item=>item.canonicalName==="Feral hog"));
 assert.ok(queue.every(item=>item.directlyBlockedCount===new Set(item.affectedAssignmentIds).size));
 assert.ok(newQueue.every(item=>item.rosterRegions.every(region=>wildlifeAuditRegionOrder.indexOf(region)>=8)));
 assert.equal(newQueue[0].firstRegion,"colorado");
 const first=newQueue[0];assert.ok(first.firstRequiredAssignment===null||first.affectedAssignmentIds[0]===first.firstRequiredAssignment);
 const pronghorn=source.manifests.authoredCandidates?.find(p=>p.species==="Pronghorn");
 if(pronghorn){const row=a.regions.find(x=>x.region==="colorado").roster.find(x=>x.label==="Pronghorn");assert.equal(row.status,"review-only-candidate");assert.equal(row.modelAvailable,false);assert.equal(row.candidate.sha256,pronghorn.sha256);}
 const marmot=source.manifests.authoredCandidates?.find(p=>p.species==="Marmot"&&p.sourceCommit);
 if(marmot){const row=a.regions.find(x=>x.region==="colorado").roster.find(x=>x.label==="Marmot");assert.equal(row.modelAvailable,false);assert.ok(row.candidateAlternatives.some(m=>m.sha256===marmot.sha256));assert.equal(a.regions.find(x=>x.region==="colorado").roster.filter(x=>x.canonicalName==="Marmot").length,1);}
 assert.ok(queue.every(item=>item.action));
});

test("staged physical legacy sites preserve exact identities and do not grant campaign habitat acceptance",async t=>{
 const source=await authored(t);if(!source)return;
 if(!source.legacyViewpointProfiles.length){t.skip("Independent staged legacy physical profiles absent");return;}
 assert.equal(source.legacyViewpointProfiles.length,42);
 const a=auditRegionalWildlifeReadiness(source);
 assert.equal(a.stagedLegacyViewpointCount,42);
 for(const r of a.regions.filter(r=>r.slot<7)){
  assert.equal(r.sites.length,6);
  assert.ok(r.sites.every(s=>s.stagedLegacyViewpoint&&s.eligible.length===0&&s.unverified.length===r.roster.length));
 }
 const p=source.legacyViewpointProfiles[0];assert.throws(()=>collectStagedLegacyViewpoints([p,p]),/duplicate staged legacy/);
 assert.throws(()=>collectStagedLegacyViewpoints([{...p,site:{...p.site,regionId:"wrong"}}]),/Invalid or duplicate/);
 assert.throws(()=>collectStagedLegacyViewpoints([{...p,anchor:{x:p.terrain.half+1,z:0}}]),/Invalid or duplicate/);
});

test("independent candidate alternatives retain one exact species and conflicting checksum identities are rejected",()=>{
 const original={species:"Marmot",sha256:"1".repeat(64),reviewOnly:true,liveRegistration:false,visualAcceptance:false,provenance:"original fixture",licensing:"original",generator:"build.mjs",sourcePath:"generate.mjs",sourceCommit:"a".repeat(40)};
 const donor={species:"Marmot",file:"marmot.glb",sha256:"2".repeat(64),sourceSha256:hash,license:"CC0-1.0"};
 const good=collectWildlifeReviewCandidates({stagedMammals:[donor],authoredCandidates:[original,original]});
 assert.equal(good.candidates.size,1);assert.equal(good.candidates.get("Marmot").length,2);
 const bad=collectWildlifeReviewCandidates({stagedMammals:[donor,{...donor,species:"Snowshoe hare"}],authoredCandidates:[original]});
 assert.equal(bad.candidates.get("Marmot").length,1);assert.equal(bad.candidates.has("Snowshoe hare"),false);assert.equal(bad.invalid.length,2);
});

test("Eastern adult-male art candidate is distinguished from the generic source, never an accepted runtime or other turkey variant",async t=>{
 const source=await authored(t);if(!source)return;
 const e=source.manifests.easternCandidates?.[0];
 if(!e){t.skip("Independent Eastern staged variant manifest absent");return;}
 const index=collectWildlifeReviewCandidates({easternCandidates:[e]});
 assert.equal(index.candidates.get("Eastern wild turkey")[0].status,"review-only");
 assert.equal(index.candidates.has("Wild turkey"),false);
 assert.equal(collectWildlifeReviewCandidates({easternCandidates:[{...e,calibration:"unclassified"}]}).candidates.size,0);
 assert.equal(collectWildlifeReviewCandidates({nonMammals:[e]}).candidates.size,0);
 const report=auditRegionalWildlifeReadiness(source),row=report.regions.find(r=>r.region==="ohio").roster.find(r=>r.label==="Eastern wild turkey");
 assert.equal(row.status,"review-only-candidate");assert.equal(row.modelAvailable,false);assert.equal(row.manualVisualApproved,false);
 assert.ok(row.candidateAlternatives.some(x=>x.sha256===e.sha256));
 if(source.manifests.easternCandidates.length>1){assert.deepEqual(new Set(row.candidateAlternatives.filter(x=>x.source==="eastern-art").map(x=>x.variant.sex)),new Set(["Male","Female"]));assert.equal(report.regions.find(r=>r.region==="ohio").roster.filter(x=>x.canonicalName==="Eastern wild turkey").length,1);assert.deepEqual(row.candidateCohorts.adultSexes,["Female","Male"]);assert.equal(row.candidateCohorts.juvenileCandidate,false);assert.equal(row.candidateCohorts.visualAcceptance,false);}
 assert.equal(report.regions.find(r=>r.region==="florida").roster.find(r=>r.label==="Osceola turkey").modelAvailable,false);
});

test("exact Dusky sex models, licensed flight LOD pairs and limited winter variant never inflate roster or approve a runtime",async t=>{
 const source=await authored(t);if(!source)return;
 const m=source.manifests;
 if(!m.duskyCandidates?.length||!m.birdFlightSources?.length||!m.birdFlightLods?.length){t.skip("Independent bird variant manifests absent");return;}
 const a=auditRegionalWildlifeReadiness(source),index=collectWildlifeReviewCandidates(m);
 assert.deepEqual(new Set(index.candidates.get("Dusky grouse").map(x=>x.variant.sex)),new Set(["Male","Female"]));
 assert.equal(index.candidates.get("Dusky grouse").every(x=>x.status==="review-only"),true);
 for(const region of ["colorado","montana"]){
  const row=a.regions.find(r=>r.region===region).roster.filter(x=>x.label==="Dusky grouse");
  assert.equal(row.length,1);assert.equal(row[0].status,"review-only-candidate");assert.equal(row[0].modelAvailable,false);assert.equal(row[0].manualVisualApproved,false);assert.deepEqual(row[0].candidateCohorts.sexes,["Female","Male"]);assert.equal(row[0].candidateCohorts.juvenileCandidate,false);
 }
 const mallard=index.candidates.get("Mallard").filter(x=>x.source==="bird-flight-lod");
 assert.deepEqual(new Set(mallard.map(x=>x.variant.sex)),new Set(["Male","Female"]));
 assert.equal(index.candidates.get("Rock ptarmigan").find(x=>x.source==="bird-flight-lod").variant.season,"Winter");
 const willow=a.regions.find(r=>r.region==="alaska").roster.find(x=>x.label==="Willow ptarmigan");
 assert.equal(willow.modelAvailable,false);assert.equal(willow.candidate?.name,undefined);
 const bad=collectWildlifeReviewCandidates({birdFlightSources:m.birdFlightSources.map((x,i)=>i?x:{...x,species:"Branta canadensis"}),birdFlightLods:m.birdFlightLods});
 assert.ok(bad.invalid.length>=2);
 const badSex=collectWildlifeReviewCandidates({duskyCandidates:[{...m.duskyCandidates[0],sex:"Female"}]});assert.equal(badSex.candidates.size,0);
 if(m.flightlessCandidates?.length){
  const emu=m.flightlessCandidates[0],row=a.regions.find(r=>r.region==="australian-outback").roster.find(x=>x.label==="Emu");
  assert.equal(row.modelAvailable,false);
  if(emu.license&&emu.provenance)assert.equal(row.status,"review-only-candidate");
  else assert.ok(index.invalid.some(x=>x.source==="flightless"));
 }
});

 test("license and provenance required for exact flightless bird, and accepted stage cannot expose emu",async t=>{
  const source=await authored(t);if(!source)return;const e=source.manifests.flightlessCandidates?.[0];if(!e?.license||!e.provenance){t.skip("Independent explicit emu provenance not present");return;}
  const idx=collectWildlifeReviewCandidates({flightlessCandidates:[e,e]});assert.equal(idx.candidates.get("Emu").length,1);
  assert.equal(collectWildlifeReviewCandidates({flightlessCandidates:[{...e,license:null}]}).candidates.size,0);
  assert.equal(collectWildlifeReviewCandidates({flightlessCandidates:[{...e,provenance:null}]}).candidates.size,0);
  assert.equal(collectWildlifeReviewCandidates({flightlessCandidates:[{...e,species:"Struthio camelus"}]}).candidates.size,0);
  const row=auditRegionalWildlifeReadiness(source).regions.find(r=>r.region==="australian-outback").roster.find(x=>x.label==="Emu");assert.equal(row.status,"review-only-candidate");assert.equal(row.modelAvailable,false);assert.equal(row.manualVisualApproved,false);
 });

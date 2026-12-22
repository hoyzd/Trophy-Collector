import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {expansionCatalog} from "../src/v4ExpansionCampaignData.js";
import {expansionDrafts} from "../src/v4ExpansionDrafts.js";
import {expansionWeaponModels} from "../src/v4ExpansionRuntimeCatalog.js";
import {compileDraft} from "../src/v4ExpansionDraftCompiler.js";
const pins={campaign:"a".repeat(40),legacy:"b".repeat(40),terrain:"c".repeat(40),reptile:"d".repeat(40),legacyViewpoints:"f".repeat(40)};
const hash="a".repeat(64);
async function inputs(t){
 let bundle,economy,wildlife,legacy;
 try{
  bundle=await import("../planning/v4Phase7ReleaseReadiness.js");
  economy=await import("../planning/v4CampaignEconomyAudit.js");
  wildlife=await import("../planning/v4RegionalWildlifeReadiness.js");
  legacy=await import("../planning/v4LegacyCampaignData.js");
 }catch(err){
  if(err.code==="ERR_MODULE_NOT_FOUND"&&/v4(CampaignEconomyAudit|LegacyCampaignData)\.js/.test(String(err.message))){t.skip("Independent staged audit or legacy authored module absent");return null;}
  throw err;
 }
 const manifests=process.env.PHASE7_READINESS_MANIFESTS?JSON.parse(process.env.PHASE7_READINESS_MANIFESTS):{};
 const paths={mammalSources:"../dev/model-intake/expansion-batch-01.json",stagedMammals:"../src/assets/expansion/manifest.json",nonMammals:"../dev/model-intake/phase7-nonmammal/manifest.json",serpents:"../dev/model-intake/phase7-serpents/manifest.json",easternCandidates:["../dev/model-intake/phase7-eastern-turkey/manifest.json","../dev/model-intake/phase7-eastern-turkey/manifest-hen.json"],duskyCandidates:"../dev/model-intake/phase7-dusky-grouse/manifest.json",flightlessCandidates:"../dev/model-intake/phase7-flightless/manifest.json",birdFlightSources:"../dev/model-intake/phase7-bird-flight/sources.json",birdFlightLods:"../dev/model-intake/phase7-bird-flight/lod-report.json",authoredCandidates:["../dev/model-intake/pronghorn-original-manifest.json","../dev/model-intake/marmot-original-manifest.json"]};
 for(const [key,path] of Object.entries(paths))if(!Object.hasOwn(manifests,key)){
  manifests[key]=[];
  for(const file of Array.isArray(path)?path:[path])try{const manifest=JSON.parse(await readFile(new URL(file,import.meta.url),"utf8"));manifests[key].push(...(Array.isArray(manifest)?manifest:[manifest]));}
  catch(err){if(err.code!=="ENOENT")throw err;}
 }
 let legacyViewpointProfiles=JSON.parse(process.env.PHASE7_LEGACY_VIEWPOINT_PROFILES??"[]");
 if(!legacyViewpointProfiles.length)try{const v=await import("../src/v4LegacyViewpoints.js");legacyViewpointProfiles=Array.from({length:7},(_,slot)=>v.legacyViewpoints(slot).map(x=>v.legacyViewpointProfile(slot,x.id))).flat();}catch(err){if(err.code!=="ERR_MODULE_NOT_FOUND")throw err;}
 return {bundle,economy,wildlife,source:{sourcePins:pins,
  drafts:[...legacy.legacyCampaignDrafts(compileDraft),...expansionDrafts()],catalog:[...legacy.legacyCampaignCatalog(),...structuredClone(expansionCatalog)],manifests,legacyViewpointProfiles}};
}
test("one invocation correlates exact 900 assignments and fails closed on unresolved predecessor, not conditional wealth",async t=>{
 const c=await inputs(t);if(!c)return;
 // These pins are test fixtures for formatting and deterministic correlation.
 // Real pinned source hashes are recorded in the developer checkpoint.
 const unreviewed={...c.source,registry:new Map()};
 const a=c.bundle.runPhase7ReadinessBundle(unreviewed);
 assert.equal(a.assignments.length,900);assert.equal(new Set(a.assignments.map(r=>r.id)).size,900);
 assert.equal(a.regions.length,20);assert.equal(a.releaseAuthorized,false);
 assert.equal(a.firstBlockedRegion,"ohio");assert.equal(a.diagnosticRegionPrefix,0);
 assert.equal(a.regions.filter(r=>r.region!=="ohio").every(r=>r.priorRegionBlocked&&!r.diagnosticPrerequisitesSatisfied),true);
 assert.ok(a.economy.projection.remainingCredits>0);assert.equal(a.economy.witnessedPrefix<45,true);
 assert.ok(a.blockedAssignments>=Math.max(a.economy.blocked,a.wildlife.blocked));
 assert.equal(a.wildlife.stagedLegacyViewpointCount,c.source.legacyViewpointProfiles.length);
 if(expansionWeaponModels()["lever-action"]?.includes(13)){
  const required=c.source.drafts.flatMap(d=>d.jobs.filter(j=>j.requiredClass==="lever-action").map(j=>j.id));
  assert.equal(required.length,4);assert.ok(required.every(id=>a.assignments.find(x=>x.id===id)?.economy.length===0));
  assert.ok(required.some(id=>a.assignments.find(x=>x.id===id)?.wildlife.length>0));
  assert.equal(a.releaseAuthorized,false);assert.equal(a.diagnosticRegionPrefix,0);
 }
 if(expansionWeaponModels()["double-rifle"]?.includes(14)){
  const required=c.source.drafts.flatMap(d=>d.jobs.filter(j=>j.requiredClass==="double-rifle").map(j=>j.id));
  assert.equal(required.length,4);assert.ok(required.every(id=>a.assignments.find(x=>x.id===id)?.economy.length===0));
  assert.equal(a.releaseAuthorized,false);assert.equal(a.diagnosticRegionPrefix,0);
 }
 if(c.source.legacyViewpointProfiles.length){const {legacyViewpoints,...without}=pins;assert.throws(()=>c.bundle.runPhase7ReadinessBundle({...unreviewed,sourcePins:without}),/Pin exact staged legacy viewpoint/);}
 assert.match(a.scenarioDigest,/^[a-f0-9]{64}$/);
 assert.equal(a.scenarioDigest,c.bundle.runPhase7ReadinessBundle(unreviewed).scenarioDigest);
 const changed=c.bundle.runPhase7ReadinessBundle({...unreviewed,sourcePins:{...pins,terrain:"e".repeat(40)}});
 assert.notEqual(changed.scenarioDigest,a.scenarioDigest);
 console.log("Combined Phase 7 diagnostics",JSON.stringify({assignments:a.assignments.length,blockedAssignments:a.blockedAssignments,
  diagnosticRegionPrefix:a.diagnosticRegionPrefix,economyBlocked:a.economy.blocked,wildlifeBlocked:a.wildlife.blocked,scenarioDigest:a.scenarioDigest}));
});
test("different source digests, duplicate or reordered assignment identities cannot be stitched together",async t=>{
 const c=await inputs(t);if(!c)return;
 const economy=c.economy.auditCampaignEconomy(c.source),wildlife=c.wildlife.auditRegionalWildlifeReadiness(c.source);
 assert.throws(()=>c.bundle.correlatePhase7Readiness(economy,wildlife,{economyDigest:hash,wildlifeDigest:"b".repeat(64)}),/Mismatched readiness scenario digests/);
 const mismatch=structuredClone(wildlife);
 [mismatch.assignments[0],mismatch.assignments[1]]=[mismatch.assignments[1],mismatch.assignments[0]];
 assert.throws(()=>c.bundle.correlatePhase7Readiness(economy,mismatch,{economyDigest:hash,wildlifeDigest:hash}),/Mismatched audit assignment/);
 const duplicate=structuredClone(economy),dupeWild=structuredClone(wildlife);
 duplicate.rows[1].id=duplicate.rows[0].id;dupeWild.assignments[1].id=dupeWild.assignments[0].id;
 assert.throws(()=>c.bundle.correlatePhase7Readiness(duplicate,dupeWild,{economyDigest:hash,wildlifeDigest:hash}),/Mismatched audit assignment/);
 assert.throws(()=>c.bundle.runPhase7ReadinessBundle({...c.source,sourcePins:{...pins,legacy:"maybe"}}),/Pin exact/);
});
test("trophy reward/class and wildlife site identity come from same reviewed registry, not divergent profile arguments",async t=>{
 const c=await inputs(t);if(!c)return;
 const profile={id:"colorado.aspen-split",region:8,requiredClass:"rifle",permittedModels:[0],reward:100,xp:50,species:"Mule",site:0};
 assert.throws(()=>c.bundle.runPhase7ReadinessBundle({...c.source,registry:new Map(),trophyProfiles:{[profile.id]:profile}}),/Trophy profile source diverges/);
 const runtime={region:8,regionId:"colorado",modelsByClass:{},trophyProfiles:{}};
 const guarded=c.bundle.runPhase7ReadinessBundle({...c.source,registry:new Map([[8,runtime]])});
 const expected=c.source.drafts.find(d=>d.definition.id==="colorado").jobs.find(j=>j.requiredClass==="rifle");
 assert.ok(guarded.assignments.find(j=>j.id===expected.id).economy.includes("missing-runtime-class"));
 assert.throws(()=>c.bundle.runPhase7ReadinessBundle({...c.source,registry:new Map([[8,{...runtime,regionId:"florida"}]])}),/Mismatched runtime registry region/);
});

test("exact nullable trophy profile never forces advisory class and never grants regional release",async t=>{
 const c=await inputs(t);if(!c)return;
 const trophy=c.source.catalog.find(r=>r.id==="colorado").chapters[0].trophy;
 assert.equal(trophy.requiredClass??null,null);
 const profile={id:trophy.id,region:8,requiredClass:null,permittedModels:[0],reward:100,xp:50,species:"Mule",site:0};
 const runtime={region:8,regionId:"colorado",modelsByClass:{rifle:[0]},trophyProfiles:{[profile.id]:profile}};
 const review=c.bundle.runPhase7ReadinessBundle({...c.source,registry:new Map([[8,runtime]])});
 assert.deepEqual(review.assignments.find(r=>r.id===profile.id).economy,[]);
 assert.equal(review.releaseAuthorized,false);assert.equal(review.diagnosticRegionPrefix,0);
 const forced={...runtime,trophyProfiles:{[profile.id]:{...profile,requiredClass:"rifle"}}};
 const rejected=c.bundle.runPhase7ReadinessBundle({...c.source,registry:new Map([[8,forced]])});
 assert.ok(rejected.assignments.find(r=>r.id===profile.id).economy.includes("unbound-trophy-profile"));
});

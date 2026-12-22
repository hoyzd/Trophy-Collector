// Planning/build-only combined readiness report. Both audits are run over one
// exact authored snapshot; separate snapshots cannot be spliced to make a
// region look ready. This is diagnostic, never production launch authority.
import {createHash} from "node:crypto";
import {auditCampaignEconomy,summarizeCampaignEconomy,campaignClassMilestones,campaignModelMilestones,campaignEconomyOrder} from "./v4CampaignEconomyAudit.js";
import {auditRegionalWildlifeReadiness,wildlifeAuditRegionOrder} from "./v4RegionalWildlifeReadiness.js";
import {expansionBuildRegistry} from "../src/v4ExpansionRegistry.js";
import {expansionWeaponModels} from "../src/v4ExpansionRuntimeCatalog.js";
import {regionId} from "../src/v4RegionSlots.js";
const nat=n=>Number.isSafeInteger(n)&&n>=0;
const text=s=>typeof s==="string"&&s.length>0;
const sha=s=>typeof s==="string"&&/^[0-9a-f]{40}$/.test(s);
const sha256=s=>typeof s==="string"&&/^[0-9a-f]{64}$/.test(s);
const expectedPins=["campaign","legacy","terrain","reptile"];
function canonical(value){
 if(value instanceof Map)return [...value.entries()].sort(([a],[b])=>a<b?-1:a>b?1:0).map(([k,v])=>[k,canonical(v)]);
 if(Array.isArray(value))return value.map(canonical);
 if(value&&typeof value==="object")return Object.fromEntries(Object.keys(value).sort().map(k=>[k,canonical(value[k])]));
 return value;
}
function digest(value){return createHash("sha256").update(JSON.stringify(canonical(value))).digest("hex");}
export function validateReadinessSourcePins(pins){
 // A tool/caller must verify these exact repository refs separately.
 // This checks their shape and persists them in the result; it does not
 // pretend a caller-supplied hash authenticates GitHub or visual evidence.
 if(!pins||expectedPins.some(key=>!sha(pins[key]))||Object.values(pins).some(value=>!sha(value)))throw Error("Pin exact campaign, legacy, terrain and reptile source commits");
 return Object.fromEntries(Object.entries(pins).filter(([,value])=>sha(value)).sort(([a],[b])=>a.localeCompare(b)));
}
export function correlatePhase7Readiness(economy,wildlife,{economyDigest,wildlifeDigest}={}){
 if(!sha256(economyDigest)||economyDigest!==wildlifeDigest)throw Error("Mismatched readiness scenario digests");
 const e=economy?.rows,w=wildlife?.assignments;
 if(!Array.isArray(e)||!Array.isArray(w)||e.length!==900||w.length!==900||
    !Array.isArray(wildlife?.regions)||wildlife.regions.length!==20||
    !nat(economy.economicallyReachablePrefix)||economy.economicallyReachablePrefix>900||
    campaignEconomyOrder.join("|")!==wildlifeAuditRegionOrder.join("|"))
  throw Error("Expected matching complete Phase 7 audit snapshots");
 const seen=new Set(),combined=e.map((er,i)=>{
  const wr=w[i],region=campaignEconomyOrder[Math.floor(i/45)],expectedKind=i%9===8?"trophy":"contract";
  if(!text(er?.id)||seen.has(er.id)||!wr||er.id!==wr.id||er.kind!==expectedKind||er.kind!==wr.kind||er.region!==region||wr.region!==region||
     !Array.isArray(er.reasons)||!Array.isArray(wr.blockers))throw Error("Mismatched audit assignment at position "+i);
  seen.add(er.id);
  return {id:er.id,region,kind:er.kind,economy:er.reasons.slice(),wildlife:wr.blockers.slice(),
   conditionalEconomy:er.conditional===true,blocked:er.reasons.length>0||wr.blockers.length>0};
 });
 const economyRegions=summarizeCampaignEconomy(economy);
 let predecessorClear=true,diagnosticRegionPrefix=0;
 const regions=campaignEconomyOrder.map((region,i)=>{
  const wr=wildlife.regions[i],er=economyRegions[i],missions=combined.slice(i*45,(i+1)*45);
  if(wr?.region!==region||er?.region!==region)throw Error("Mismatched audit region at position "+i);
  const blockedMissions=missions.filter(m=>m.blocked),blockers=[];
  if(!Array.isArray(wildlife.invalidCandidateRecords)||wildlife.invalidCandidateRecords.length)blockers.push("invalid-candidate-manifest-record");
  if(!wr.rosterTargetMet)blockers.push("roster-target-or-duplicate");
  if(!wr.modelAndHabitatCoverageComplete)blockers.push("wildlife-model-or-habitat-coverage");
  if(!wr.visualReviewComplete)blockers.push("exact-manual-visual-approval");
  if(!er.readyFromStart)blockers.push("mandatory-economy-prefix");
  if(blockedMissions.length)blockers.push("assignment-model-site-or-economy");
  const priorRegionBlocked=!predecessorClear;
  if(priorRegionBlocked)blockers.push("predecessor-region-diagnostic");
  const diagnosticPrerequisitesSatisfied=blockers.length===0;
  if(diagnosticPrerequisitesSatisfied)diagnosticRegionPrefix++;else predecessorClear=false;
  return {region,diagnosticPrerequisitesSatisfied,priorRegionBlocked,blockers,
   firstAssignmentBlocker:blockedMissions[0]??null,blockedAssignments:blockedMissions.length,
   rosterCount:wr.plannedLabels,existingModels:wr.existingModels,manualApprovals:wr.manualApprovals,
   witnessedEconomySteps:er.economicallyWitnessedSteps,conditionalEconomyProjection:er.conditionalProjection};
 });
 return {regions,assignments:combined,diagnosticRegionPrefix,firstBlockedRegion:regions.find(r=>!r.diagnosticPrerequisitesSatisfied)?.region??null,
  firstBlockedAssignment:combined.find(r=>r.blocked)??null,blockedAssignments:combined.filter(r=>r.blocked).length,
  releaseAuthorized:false};
}
export function runPhase7ReadinessBundle({sourcePins,drafts,catalog,manifests={},trophyProfiles,registry=expansionBuildRegistry(),
 modelsByClass=expansionWeaponModels(),classMilestones=campaignClassMilestones(),modelMilestones=campaignModelMilestones(),visualReviews=[],legacyViewpointProfiles=[]}={}){
 const pins=validateReadinessSourcePins(sourcePins);
 if(legacyViewpointProfiles.length&&!sha(pins.legacyViewpoints))throw Error("Pin exact staged legacy viewpoint source commit");
 if(!(registry instanceof Map))throw Error("Expected exact reviewed runtime registry");
 const actualTrophies=Object.create(null),modelsByRegion=new Map();
 for(const [slot,entry] of registry){
  const id=regionId(slot);
  if(!id||entry?.region!==slot||entry.regionId!==id)throw Error("Mismatched runtime registry region");
  const classMap=entry.modelsByClass;
  if(!classMap||Array.isArray(classMap)||typeof classMap!=="object")throw Error("Missing exact reviewed regional class mapping: "+id);
  modelsByRegion.set(id,classMap);
  for(const [key,profile] of Object.entries(entry.trophyProfiles??{})){
   if(!key.startsWith(id+".")||Object.hasOwn(actualTrophies,key)||profile?.id!==key||profile.region!==slot)throw Error("Mismatched runtime trophy profile: "+key);
   actualTrophies[key]=profile;
  }
 }
 // Economic trophy price/reward/class and wildlife trophy identity/site must
 // be the same reviewed registry entries, never two independent profiles.
 if(trophyProfiles!==undefined&&digest(trophyProfiles)!==digest(actualTrophies))
  throw Error("Trophy profile source diverges from reviewed runtime registry");
 // Same input object and same invocation, not precomputed audits from
 // different checkout revisions or changed candidate manifests.
 const scenario={pins,drafts,catalog,manifests,trophyProfiles:actualTrophies,registry,modelsByClass,modelsByRegion,classMilestones,modelMilestones,visualReviews,legacyViewpointProfiles};
 const scenarioDigest=digest(scenario);
 const economy=auditCampaignEconomy({drafts,catalog,trophyProfiles:actualTrophies,modelsByClass,modelsByRegion,classMilestones,modelMilestones});
 const wildlife=auditRegionalWildlifeReadiness({drafts,catalog,manifests,registry,visualReviews,legacyViewpointProfiles});
 const combined=correlatePhase7Readiness(economy,wildlife,{economyDigest:scenarioDigest,wildlifeDigest:scenarioDigest});
 return {sourcePins:pins,scenarioDigest,...combined,
  economy:{blocked:economy.blockers.length,witnessedPrefix:economy.economicallyReachablePrefix,projection:economy.projected},
  wildlife:{blocked:wildlife.assignments.filter(r=>r.blockers.length).length,distinctLabels:wildlife.distinctLabels,
   distinctReviewFamilies:wildlife.distinctReviewFamilies,invalidCandidateRecords:wildlife.invalidCandidateRecords.length,stagedLegacyViewpointCount:wildlife.stagedLegacyViewpointCount}};
}

import {prepareOhioRequiredSurvey,prepareRegionalRequiredSurvey,legacySurveySiteAllowed} from "./v4LegacySurveyField.js";
import {createLegacyRequiredCampaignVerifier} from "../planning/v4LegacyEvidenceMigration.js";
import {legacyCampaignDraft,legacyCampaignCatalog,legacySlots} from "../planning/v4LegacyCampaignData.js";
import {createLegacyClueValidator,consumeLegacyClueWitness,legacyClueField} from "../planning/v4LegacyClueField.js";
import {commitLegacyReceipt} from "./v4LegacyRequiredReceipt.js";
import {createLegacyFieldProofSession,createLegacyContractEventValidator} from "../planning/v4LegacyFieldProof.js";
import {compileDraft} from "./v4ExpansionDraftCompiler.js";
import {evaluateObjective} from "./v4Objectives.js";
import {validStory,legacyCaseReward} from "./story.js";
import {archeryWeapon} from "./v4Archery.js";
import {repeater} from "./series.js";
import {alder,bastion,marsh,ranchLever,twinSporting} from "./specialists.js";
import {validContact} from "./impact.js";
import {nextRequiredSessionId} from "./v4RequiredFieldEvidence.js";
import {validRequiredTrophyContacts} from "./v4ExpansionTrophy.js";
import {validShell} from "./shells.js";
import {validGenes} from "./genetics.js";
import {sameArchivedData,validEncounterVersion,validTrophyClass} from "./v4ExpansionTrophyIdentity.js";
// Canonical build-reviewed legacy region contracts, field artifacts and new
// required trophy profiles only. Existing classic and old board records are
// untouched; no unreviewed 40+5 assignment is available for launch.
import {canonicalExpansionSpecies} from "./v4ExpansionRoster.js";
const reviewedLegacyRegions=new Map();
const cache=new WeakMap();
const nat=n=>Number.isSafeInteger(n)&&n>=0;
export function requiredLegacyWeaponClass(state,gun){
 if(!nat(gun)||!state?.freeHunt?.gear?.[gun])return null;
 if(gun<=4)return "rifle";
 if(gun===repeater||gun===ranchLever)return "lever-action";
 if(gun===twinSporting)return "double-rifle";
 if(gun===alder)return "small-game";
 if(gun===bastion)return "heavy-rifle";
 if(gun===marsh)return "shotgun";
 const style=archeryWeapon(gun)?.style;
 return style==="compound"?"bow":style==="crossbow"?"crossbow":style==="longbow"?"longbow":style==="recurve"?"recurve":null;
}
function reviewedContract(job){
 const r=reviewedLegacyRegions.get(job?.region),record=r?.contractEvidence?.[job?.id];
 return !!r&&record?.buildId===r.buildId&&record?.passed===true&&!!record.testRef;
}
function reviewedRegion(slot){
 const r=reviewedLegacyRegions.get(slot),draft=legacyCampaignDraft(slot,compileDraft);
 if(!r||r.reviewed!==true||!draft||!r.buildId||r.region!==slot||r.regionId!==draft.definition.id||
  !draft.jobs.every(job=>reviewedContract(job))||!draft.definition.gates.every(g=>{
   const e=r.trophyEvidence?.[g.trophy];return e?.buildId===r.buildId&&e.passed===true&&!!e.testRef;
  })||!Array.from({length:6},(_,site)=>reviewedSite(slot,site)).every(Boolean))return false;
 return ["save-compatibility","touch-layout","offline-reload","all-route-locks","starter-gear-path","unseeded-campaign","site-navigation","wildlife-persistence","genetics-scoring","animation-review","harvest-replay","population-performance"].every(k=>{
  const e=r.regionEvidence?.[k];return e?.buildId===r.buildId&&e.passed===true&&!!e.testRef;
 });
}
function reviewedSite(region,site,viewRevision,placementRevision,clueRevision){
 const r=reviewedLegacyRegions.get(region),view=r?.sites?.[site];
 const valid=v=>v?.reviewed===true&&v.region===region&&v.site===site;
 if(viewRevision===undefined)return valid(view)?view:null;
 const candidates=[view,...(Array.isArray(r?.siteHistory?.[site])?r.siteHistory[site]:[])].filter(v=>valid(v)&&v.revision===viewRevision&&
   (placementRevision===undefined||Object.values(v.cluePlacements??{}).some(p=>p?.reviewed===true&&p.placementRevision===placementRevision&&p.clueRevision===clueRevision)));
 return candidates.length===1?candidates[0]:null;
}

const clueValidator=createLegacyClueValidator(reviewedSite);
function validatedArtifact(state,job,artifact){
 return reviewedContract(job)&&clueValidator(state,{...job,readiness:"reviewed"},artifact)===true;
}

// Exact staged report validation independent of the approval registry. This
// does not approve a profile or launch: only the canonical wrapper can do so.
export function validLegacyRequiredTrophyReport(state,step,report,species,profile,authored){
 const weapon=requiredLegacyWeaponClass(state,report?.gun);
 return !!step&&step.kind==="trophy"&&!!report&&!!profile&&!!authored&&Array.isArray(species)&&
  authored.id===step.id&&profile.id===step.id&&profile.region===step.region&&report.requiredLegacyTrophy===step.id&&
  validEncounterVersion(profile.revision)&&report.encounterVersion===profile.revision&&validTrophyClass(profile.requiredClass)&&
  profile.requiredClass===(authored.requiredClass??null)&&report.requiredClass===profile.requiredClass&&
  profile.species===canonicalExpansionSpecies(authored.species)&&report.c===step.region&&nat(profile.site)&&profile.site<6&&report.site===profile.site&&
  nat(report.id)&&species[report.id]?.name===profile.species&&validGenes(profile.genes)&&profile.genes.version===2&&validGenes(report.genes)&&sameArchivedData(profile.genes,report.genes)&&
  typeof profile.bodyVersion==="string"&&profile.bodyVersion.length>0&&report.bodyVersion===profile.bodyVersion&&
  Array.isArray(profile.permittedModels)&&profile.permittedModels.length>0&&new Set(profile.permittedModels).size===profile.permittedModels.length&&profile.permittedModels.every(nat)&&
  profile.permittedModels.includes(report.gun)&&!!weapon&&(profile.requiredClass===null||weapon===profile.requiredClass)&&
  nat(profile.reward)&&nat(profile.xp)&&report.reward===profile.reward&&report.xp===profile.xp&&nat(report.distance)&&nat(report.date)&&
  report.legend===undefined&&report.expansionTrophy===undefined&&report.requiredFieldEvidence===undefined&&report.requiredFieldConditions===undefined&&report.tag===undefined&&
  (report.gun===marsh?validShell(report.shell):report.shell===undefined)&&validRequiredTrophyContacts(report);
}
// Retain immutable previously reviewed encounter revisions across later model
// releases. Never resolve an older report to the newest body or genetics.
export function matchingLegacyTrophyRevision(region,step,report){
 if(!region||region.region!==step?.region||!validEncounterVersion(report?.encounterVersion))return null;
 const current=region.trophyProfiles?.[step.id],history=region.trophyHistory?.[step.id];
 const candidates=[...(current?[current]:[]),...(Array.isArray(history)?history:[])].filter(p=>p?.revision===report.encounterVersion&&p.id===step.id&&p.region===step.region);
 return candidates.length===1?candidates[0]:null;
}
function requiredTrophy(state,step,report,species){
 const region=reviewedLegacyRegions.get(step.region),review=region?.trophyEvidence?.[step.id];
 if(!region||review?.buildId!==region.buildId||review?.passed!==true||!review.testRef)return false;
 const profile=matchingLegacyTrophyRevision(region,step,report),authored=legacyCampaignCatalog().find(r=>legacySlots[r.id]===step.region)?.chapters.find(ch=>ch.trophy.id===step.id)?.trophy;
 return validLegacyRequiredTrophyReport(state,step,report,species,profile,authored);
}
// Leave ordinary historical saves/board display alone. Only migration into a
// new required receipt requires an exact authentic-format old payout and
// existing optional contact/body fields, never a fabricated new archive.
export function validLegacyArchiveForAdoption(state,binding,record){
 const expected=legacyCaseReward(binding?.regionalBoardIndex);
 return !!expected&&!!record&&state?.freeHunt?.story?.[binding.region]?.trophies?.[binding.regionalBoardIndex]===record&&validStory(state.freeHunt)&&record.reward===expected.reward&&record.xp===expected.xp&&
  record.requiredLegacyTrophy===undefined&&record.expansionTrophy===undefined&&record.legend===undefined&&record.tag===undefined&&
  record.requiredFieldEvidence===undefined&&record.requiredFieldConditions===undefined&&
  (record.bodyVersion===undefined||typeof record.bodyVersion==="string"&&record.bodyVersion.length>0)&&
  (record.impacts===undefined||Array.isArray(record.impacts)&&record.impacts.length===record.zones?.length&&record.impacts.every((h,i)=>validContact(h)&&h.zone===record.zones[i]));
}
// Both attach and restore use canonical, immutable build registry rather than
// callbacks supplied by a save or UI. Exact old archive adoption remains
// possible only after the preceding actual required contract receipts.
export function canonicalLegacyVerifier(species){
 if(!Array.isArray(species))return null;
 if(!cache.has(species)){
  const eventValidator=createLegacyContractEventValidator({species,validateArtifact:validatedArtifact});
  cache.set(species,createLegacyRequiredCampaignVerifier({compileDraft,evaluateObjective,
   validateLegacyArchive:validLegacyArchiveForAdoption,validateRequiredTrophy:(s,step,r)=>requiredTrophy(s,step,r,species),
   validateContractEvent:(s,job,event)=>reviewedContract(job)&&eventValidator(s,job,event),weaponClass:requiredLegacyWeaponClass}));
 }
 return cache.get(species);
}
// Only an exact next reviewed legacy named encounter may own a persisted
// dedicated attempt. Historical reviewed revisions remain addressable; an
// unknown replacement never rewrites its saved body or genes.
export function canonicalLegacyTrophyAttemptProfile(state,attempt,species){
 const step=canonicalLegacyVerifier(species)?.next(state);
 if(step?.kind!=="trophy"||step.id!==attempt?.id||step.region!==attempt.region||!reviewedRegion(step.region))return null;
 const region=reviewedLegacyRegions.get(step.region),profile=matchingLegacyTrophyRevision(region,step,attempt),authored=legacyCampaignCatalog().find(r=>legacySlots[r.id]===step.region)?.chapters.find(ch=>ch.trophy.id===step.id)?.trophy;
 const view=reviewedSite(step.region,attempt.site,step.region<7?attempt.viewRevision:undefined),weapon=requiredLegacyWeaponClass(state,attempt.gun);
 if(!profile||!authored||!view||!weapon||profile.species!==canonicalExpansionSpecies(authored.species)||profile.requiredClass!==(authored.requiredClass??null)||
  (profile.requiredClass!==null&&profile.requiredClass!==weapon)||!profile.permittedModels?.includes(attempt.gun))return null;
 return {profile,view};
}
export function validRequiredLegacySave(state,species){
 const verifier=canonicalLegacyVerifier(species),checked=verifier?.inspect(state);
 if(!checked)return false;
 const archived=state.freeHunt.harvests?.filter(r=>r?.requiredLegacyTrophy!==undefined)??[];
 const trophies=checked.receipts.filter(r=>r.kind==="trophy"&&r.proof.archive==="required-trophy");
 return archived.length===trophies.length&&archived.every(a=>trophies.some(t=>sameArchivedData(t.proof.record,a)));
}

// The runtime-owned handle binds the one next exact required job to its
// reviewed physical site and owned equipment. No function accepts a raw proof
// from a UI button or opens a draft location. Archived trophy adoption uses
// the verified prior prefix, not an old board count, and is never rewarded.
export function createLegacyRequiredController(state,species,persist,regionRosters=[]){
 const verifier=canonicalLegacyVerifier(species);if(!verifier||typeof persist!=="function"||!state?.freeHunt)return null;
 let active=null;
 function openContract(slot,id,gun,readSite,hunt=null,chosenSite){
   const step=verifier.next(state),source=legacyCampaignDraft(slot,compileDraft)?.jobs.find(j=>j.id===id),site=chosenSite??source?.site,view=reviewedSite(slot,site);
   if(active||!source||!legacySurveySiteAllowed(source,site)||!view||!reviewedRegion(slot)||!reviewedContract(source)||step?.region!==slot||step.kind!=="contract"||step.id!==id||
      typeof readSite!=="function"||readSite()!==site||!requiredLegacyWeaponClass(state,gun)||
      (source.requiredClass&&requiredLegacyWeaponClass(state,gun)!==source.requiredClass))return null;
   const job={...source,readiness:"reviewed"},sessionId=nextRequiredSessionId("legacy",state.v4RequiredLegacy?.receipts??[]);
   if(!sessionId)return null;
   const session=createLegacyFieldProofSession({state,job,id:sessionId,species,readSite,evaluateObjective,validateArtifact:validatedArtifact,consumeArtifactWitness:consumeLegacyClueWitness});
   if(!session)return null;
   const close=(settle)=>{
    if(active!==handle)return false;active=null;
    if(!settle)return session.abandon();
    const proof=session.finish();if(!proof)return false;
    return commitLegacyReceipt(state,verifier,{region:slot,id,kind:"contract",proof},persist);
   };
   const handle=Object.freeze({job,view,gun,session,hunt,
    clueField:(scene,terrain)=>legacyClueField({job,view,scene,terrain,readView:()=>reviewedSite(slot,readSite())}),
    settle:()=>close(true),abandon:()=>close(false)});
   active=handle;return handle;
 }
 return Object.freeze({
  next:()=>verifier.next(state),owns:handle=>active===handle,
  openContract:(slot,id,gun,readSite)=>openContract(slot,id,gun,readSite),
  // An unconstrained pure shed survey may use another reviewed physical
  // viewpoint in the same region. No other objective gets an alternate
  // launch, and the exact next receipt and reviewed-region checks remain.
  openSurvey(slot,id,gun,ids=[],chosenSite){
   const source=legacyCampaignDraft(slot,compileDraft)?.jobs.find(j=>j.id===id),site=chosenSite??source?.site,view=reviewedSite(slot,site);
   if(!source||!legacySurveySiteAllowed(source,site)||!view||!reviewedRegion(slot)||!reviewedContract(source))return null;
   const job={...source,readiness:"reviewed"},label=legacyCampaignCatalog().find(r=>legacySlots[r.id]===slot)?.sites[site];
   const setup=slot===7?prepareOhioRequiredSurvey(state,job,view,gun,ids,regionRosters[slot]):prepareRegionalRequiredSurvey(state,job,view,gun,ids,regionRosters[slot],label);
   return setup?openContract(slot,id,gun,setup.readSite,setup.hunt,site):null;
  },
  adoptArchivedTrophy(){
   if(active)return false;const candidate=verifier.proposeArchivedTrophy(state);if(!candidate||!reviewedRegion(candidate.region))return false;
   const {priorReceiptCount,...receipt}=candidate;
   return commitLegacyReceipt(state,verifier,receipt,persist);
  }
 });
}

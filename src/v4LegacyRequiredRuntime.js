import {createLegacyRequiredCampaignVerifier} from "../planning/v4LegacyEvidenceMigration.js";
import {createLegacyContractEventValidator} from "../planning/v4LegacyFieldProof.js";
import {compileDraft} from "./v4ExpansionDraftCompiler.js";
import {evaluateObjective} from "./v4Objectives.js";
import {validStory} from "./story.js";
import {archeryWeapon} from "./v4Archery.js";
import {repeater} from "./series.js";
import {alder,bastion,marsh} from "./specialists.js";
import {validContact} from "./impact.js";
import {validGenes} from "./genetics.js";
import {sameArchivedData,validEncounterVersion} from "./v4ExpansionTrophyIdentity.js";
// Canonical build-reviewed legacy region contracts, field artifacts and new
// required trophy profiles only. Existing classic and old board records are
// untouched; no unreviewed 40+5 assignment is available for launch.
const reviewedLegacyRegions=new Map();
const cache=new WeakMap();
const nat=n=>Number.isSafeInteger(n)&&n>=0;
export function requiredLegacyWeaponClass(state,gun){
 if(!nat(gun)||!state?.freeHunt?.gear?.[gun])return null;
 if(gun<=4)return "rifle";
 if(gun===repeater)return "lever-action";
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
function validatedArtifact(state,job,artifact){
 const region=reviewedLegacyRegions.get(job?.region),descriptor=region?.evidenceArtifacts?.[artifact?.id];
 return reviewedContract(job)&&!!descriptor&&sameArchivedData(descriptor,artifact);
}
function requiredTrophy(state,step,report,species){
 const region=reviewedLegacyRegions.get(step.region),profile=region?.trophyProfiles?.[step.id];
 const review=region?.trophyEvidence?.[step.id];
 if(!profile||review?.buildId!==region.buildId||review?.passed!==true||!review.testRef||
  !validEncounterVersion(profile.revision)||report.encounterVersion!==profile.revision||profile.id!==step.id||report.requiredLegacyTrophy!==profile.id||
  report.c!==step.region||profile.region!==step.region||!nat(profile.site)||profile.site>=6||report.site!==profile.site||
  species[report.id]?.name!==profile.species||!validGenes(report.genes)||!sameArchivedData(profile.genes,report.genes)||
  report.bodyVersion!==profile.bodyVersion||!profile.permittedModels?.includes(report.gun)||requiredLegacyWeaponClass(state,report.gun)!==profile.requiredClass||
  report.reward!==profile.reward||report.xp!==profile.xp||!Array.isArray(report.impacts)||!report.impacts.length||
  !Array.isArray(report.zones)||report.impacts.length!==report.zones.length||report.impacts.some((hit,i)=>!validContact(hit)||hit.zone!==report.zones[i]))return false;
 return true;
}
// Both attach and restore use canonical, immutable build registry rather than
// callbacks supplied by a save or UI. Exact old archive adoption remains
// possible only after the preceding actual required contract receipts.
export function canonicalLegacyVerifier(species){
 if(!Array.isArray(species))return null;
 if(!cache.has(species)){
  const eventValidator=createLegacyContractEventValidator({species,validateArtifact:validatedArtifact});
  cache.set(species,createLegacyRequiredCampaignVerifier({compileDraft,evaluateObjective,
   validateLegacyArchive:s=>validStory(s.freeHunt),validateRequiredTrophy:(s,step,r)=>requiredTrophy(s,step,r,species),
   validateContractEvent:(s,job,event)=>reviewedContract(job)&&eventValidator(s,job,event),weaponClass:requiredLegacyWeaponClass}));
 }
 return cache.get(species);
}
export function validRequiredLegacySave(state,species){
 const verifier=canonicalLegacyVerifier(species),checked=verifier?.inspect(state);
 if(!checked)return false;
 const archived=state.freeHunt.harvests?.filter(r=>r?.requiredLegacyTrophy!==undefined)??[];
 const trophies=checked.receipts.filter(r=>r.kind==="trophy"&&r.proof.archive==="required-trophy");
 return archived.length===trophies.length&&archived.every(a=>trophies.some(t=>sameArchivedData(t.proof.record,a)));
}

import {validDedicatedTrophyAttempt} from "./v4DedicatedTrophyAttempt.js";
import {canonicalLegacyTrophyAttemptProfile,canonicalLegacyVerifier} from "./v4LegacyRequiredRuntime.js";
import {expansionCatalog} from "./v4ExpansionCampaignData.js";
import {matchingExpansionTrophyRevision,validTrophyIdentity} from "./v4ExpansionTrophyIdentity.js";
import {canLaunchExpansion} from "./v4ExpansionProgression.js";
// Additive canonical restore gate. Older saves need no pending attempt field.
// A private field fixture can validate its exact staged profile separately,
// but cannot manufacture a production approval registry or completion.
export function validDedicatedTrophySave(state,species,registry){
 const account=state?.freeHunt,attempt=account?.requiredTrophyAttempt;
 if(attempt===undefined)return true;
 if(!attempt||!account?.gear?.[attempt.gun]||!Number.isFinite(account.wildlife?.seconds))return false;
 const now=account.wildlife.seconds;
 if(attempt.kind==="legacy"){
  const exact=canonicalLegacyTrophyAttemptProfile(state,attempt,species);
  return !!exact&&validDedicatedTrophyAttempt(attempt,exact.profile,{kind:"legacy",now,gun:attempt.gun,view:exact.view});
 }
 if(attempt.kind!=="expansion"||!(registry instanceof Map))return false;
 const runtime=registry.get(attempt.region),authored=expansionCatalog[attempt.region-8]?.chapters.find(ch=>ch.trophy.id===attempt.id)?.trophy;
 const profile=matchingExpansionTrophyRevision(runtime,attempt.region,attempt.id,attempt.encounterVersion);
 if(!validTrophyIdentity(profile,authored,attempt.region)||!validDedicatedTrophyAttempt(attempt,profile,{kind:"expansion",now,gun:attempt.gun}))return false;
 const verifier=canonicalLegacyVerifier(species),legacyComplete=[7,6,0,1,2,3,4,5].every(slot=>verifier?.verifyRequiredLegacyCampaign(state,slot)===true);
 return canLaunchExpansion(account.expansionProgress,attempt.region,"trophy",attempt.id,{legacyComplete,readySlots:[...registry.keys()],harvests:account.harvests,species,registry});
}

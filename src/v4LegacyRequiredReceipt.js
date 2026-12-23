import {legacyCampaignDraft} from "../planning/v4LegacyCampaignData.js";
import {compileDraft} from "./v4ExpansionDraftCompiler.js";
import {sameArchivedData} from "./v4ExpansionTrophyIdentity.js";
import {matchesDedicatedTrophyReport} from "./v4DedicatedTrophyAttempt.js";
import {validRequiredArchiveUniqueness} from "./v4RequiredFieldEvidence.js";
import {closedLegacyTrophyResult} from "./v4ExpansionTrophy.js";
const nat=n=>Number.isSafeInteger(n)&&n>=0;
// Atomic ordered receipt and payout. Production calls this exclusively with
// the canonical runtime verifier and a closed field session proof. An archive
// adoption can never be repaid. No pre-existing counts grant new receipts.
function settleLegacyReceipt(state,verifier,receipt,persist,newReport=null){
 const account=state?.freeHunt,before=verifier?.inspect(state),step=verifier?.next(state);
 if(!account||!before||!step||!receipt||typeof persist!=="function"||
  receipt.region!==step.region||receipt.id!==step.id||receipt.kind!==step.kind||
  !nat(account.credits)||!nat(account.xp))return false;
 const attempt=account.requiredTrophyAttempt;
 let reward=0,xp=0;
 if(step.kind==="contract"){
  const job=legacyCampaignDraft(step.region,compileDraft)?.jobs.find(j=>j.id===step.id);
  if(attempt!==undefined||newReport||!job||!nat(job.reward)||!nat(job.xp))return false;reward=job.reward;xp=job.xp;
 }else{
  const candidate=verifier.proposeArchivedTrophy(state);
  if(newReport){
   // An exact historical board remains an entitlement, never a second payout.
   if(attempt!==undefined&&!matchesDedicatedTrophyReport(attempt,newReport,"legacy")||candidate||receipt.proof?.archive!=="required-trophy"||!sameArchivedData(receipt.proof.record,newReport)||
    !Array.isArray(account.harvests)||account.harvests.some(r=>r.requiredLegacyTrophy===step.id||r.genes?.seed===newReport.genes?.seed)||
    !nat(newReport.reward)||!nat(newReport.xp))return false;
   reward=newReport.reward;xp=newReport.xp;
  }else{
   if(!candidate||attempt!==undefined&&(attempt.kind!=="legacy"||attempt.region!==step.region||attempt.id!==step.id))return false;
   const {priorReceiptCount,...proof}=candidate;
   if(priorReceiptCount!==before.receipts.length||!sameArchivedData(proof,receipt))return false;
  }
 }
 const credits=account.credits+reward,totalXp=account.xp+xp;
 if(!nat(credits)||!nat(totalXp))return false;
 const had=Object.hasOwn(state,"v4RequiredLegacy"),old=state.v4RequiredLegacy,oldCredits=account.credits,oldXp=account.xp;
 let savedReport=null;
 function rollback(){if(had)state.v4RequiredLegacy=old;else delete state.v4RequiredLegacy;account.credits=oldCredits;account.xp=oldXp;
  if(savedReport){const index=account.harvests.indexOf(savedReport);if(index>=0)account.harvests.splice(index,1);}
  if(attempt!==undefined)account.requiredTrophyAttempt=attempt;}

 try{
  state.v4RequiredLegacy={version:2,receipts:[...before.receipts,JSON.parse(JSON.stringify(receipt))],
   completed:{...before.completed,[step.region]:(before.completed[step.region]??0)+1}};
  if(newReport){savedReport=JSON.parse(JSON.stringify(newReport));account.harvests.push(savedReport);}
  if(attempt!==undefined)delete account.requiredTrophyAttempt;
  if(!validRequiredArchiveUniqueness(account.harvests)||!verifier.inspect(state)){rollback();return false;}
  account.credits=credits;account.xp=totalXp;
  if(persist()!==true){rollback();return false;}
  return true;
 }catch{rollback();return false;}
}

export function commitLegacyReceipt(state,verifier,receipt,persist){return settleLegacyReceipt(state,verifier,receipt,persist);}
// Private new-trophy bridge. Only an authentic closed runtime session can
// supply the staged archive; the full ordered verifier still decides proof.
export function commitLegacyRecoveredTrophy(state,verifier,session,persist){
 const result=closedLegacyTrophyResult(session),step=verifier?.next(state),report=result?.report;
 if(!result?.complete||result.failed!==false||step?.kind!=="trophy"||report?.requiredLegacyTrophy!==step.id||report.c!==step.region)return false;
 return settleLegacyReceipt(state,verifier,{region:step.region,id:step.id,kind:"trophy",proof:{archive:"required-trophy",record:report}},persist,report);
}

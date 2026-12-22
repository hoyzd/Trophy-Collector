import {legacyCampaignDraft} from "../planning/v4LegacyCampaignData.js";
import {compileDraft} from "./v4ExpansionDraftCompiler.js";
import {sameArchivedData} from "./v4ExpansionTrophyIdentity.js";
const nat=n=>Number.isSafeInteger(n)&&n>=0;
// Atomic ordered receipt and payout. Production calls this exclusively with
// the canonical runtime verifier and a closed field session proof. An archive
// adoption can never be repaid. No pre-existing counts grant new receipts.
export function commitLegacyReceipt(state,verifier,receipt,persist){
 const account=state?.freeHunt,before=verifier?.inspect(state),step=verifier?.next(state);
 if(!account||!before||!step||!receipt||typeof persist!=="function"||
  receipt.region!==step.region||receipt.id!==step.id||receipt.kind!==step.kind||
  !nat(account.credits)||!nat(account.xp))return false;
 let reward=0,xp=0;
 if(step.kind==="contract"){
  const job=legacyCampaignDraft(step.region,compileDraft)?.jobs.find(j=>j.id===step.id);
  if(!job||!nat(job.reward)||!nat(job.xp))return false;reward=job.reward;xp=job.xp;
 }else{
  const candidate=verifier.proposeArchivedTrophy(state);
  if(!candidate)return false;
  const {priorReceiptCount,...proof}=candidate;
  if(priorReceiptCount!==before.receipts.length||!sameArchivedData(proof,receipt))return false;
 }
 const credits=account.credits+reward,totalXp=account.xp+xp;
 if(!nat(credits)||!nat(totalXp))return false;
 const had=Object.hasOwn(state,"v4RequiredLegacy"),old=state.v4RequiredLegacy,oldCredits=account.credits,oldXp=account.xp;
 function rollback(){if(had)state.v4RequiredLegacy=old;else delete state.v4RequiredLegacy;account.credits=oldCredits;account.xp=oldXp;}
 try{
  state.v4RequiredLegacy={version:2,receipts:[...before.receipts,JSON.parse(JSON.stringify(receipt))],
   completed:{...before.completed,[step.region]:(before.completed[step.region]??0)+1}};
  if(!verifier.inspect(state)){rollback();return false;}
  account.credits=credits;account.xp=totalXp;
  if(persist()!==true){rollback();return false;}
  return true;
 }catch{rollback();return false;}
}

import {beginContract,recordContractEvent} from "./v4MissionSession.js";
import {evaluateObjective} from "./v4Objectives.js";
import {settleContractReward} from "./v4ContractReward.js";
const text=x=>typeof x==="string"&&x.length>0;
const natural=x=>Number.isSafeInteger(x)&&x>=0;
const kinds=new Set(["harvest","sighting","shed","track","evidence"]);
// Canonical hunt callbacks provide proof. This controller is not a public UI
// command; no caller-provided payout, objective, or wallet can settle a mission.
export function startContractController({getSave,publish,definitions,catalog,regionId,contractId,sessionId}={}){
 if(typeof getSave!=="function"||typeof publish!=="function"||!Array.isArray(catalog))return null;
 const job=catalog.find(j=>j.regionId===regionId&&j.id===contractId);
 if(!job||!natural(job.reward)||!natural(job.xp))return null;
 let session=beginContract(getSave(),definitions,catalog,regionId,contractId,sessionId);
 if(!session)return null;
 let status="active";
 function finish(){
  if(status!=="ready")return null;
  const before=getSave(),settled=settleContractReward(before,definitions,catalog,session);
  if(!settled)return null;
  // A concurrent save change or failed persistence leaves the proof available
  // for an explicit retry against the latest wallet. Never pay twice.
  if(publish(settled.save,before)!==true)return {complete:false,pending:true};
  status="complete";
  return {complete:true,award:settled.award};
 }
 function submit(proof){
  if(status!=="active"||!proof||!kinds.has(proof.kind)||!text(proof.id)||
     proof.sessionId!==session.id||proof.region!==session.region||proof.legend!==undefined||
     (proof.kind==="evidence"?!text(proof.evidenceId):!text(proof.animalId)||!text(proof.species)))return null;
  // Record protected harvests even in a sighting-only assignment. Filtering
  // by the desired objective first would discard the disqualifying event.
  const relevant=job.objective.requirements.some(r=>r.kind===proof.kind)||
   proof.kind==="harvest"&&(proof.protected===true||(job.objective.protect??[]).includes(proof.species));
  if(!relevant)return null;
  const next=recordContractEvent(session,proof);
  if(!next)return null;
  const result=evaluateObjective(job.objective,next);
  if(!result)return null;
  session=next;
  if(result.failed){status="failed";return {...result,complete:false}}
  if(!result.complete)return result;
  status="ready";
  return finish();
 }
 return {job,sessionId,submit,retry:finish,status:()=>status};
}

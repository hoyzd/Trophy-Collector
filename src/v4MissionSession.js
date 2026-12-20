import {regionalAccess} from "./v4RegionalProgression.js";
import {validCampaignState,storeCampaignAward} from "./v4CampaignSave.js";
import {validObjective,evaluateObjective} from "./v4Objectives.js";

// Catalog entries must correspond exactly to declared campaign contract IDs.
// Only the trusted hunt controller supplies confirmed events.
export function missionCatalogValid(definitions,catalog){
  if(!Array.isArray(catalog)||!Array.isArray(definitions))return false;
  const keys=new Set();
  for(const c of catalog){
    const d=definitions.find(r=>r.id===c?.regionId);
    if(!d||!Number.isSafeInteger(c.region)||c.region<0||!validObjective(c.objective)||
       !d.gates.some(g=>g.contracts.includes(c.id)))return false;
    const key=c.regionId+"/"+c.id;
    if(keys.has(key))return false;
    keys.add(key);
  }
  return true;
}
export function beginContract(save,definitions,catalog,regionId,contractId,sessionId){
  if(typeof sessionId!=="string"||!sessionId||!validCampaignState(save?.v4Campaign,definitions)||
     !missionCatalogValid(definitions,catalog))return null;
  const mission=catalog.find(c=>c.regionId===regionId&&c.id===contractId);
  if(!mission)return null;
  const definition=definitions.find(d=>d.id===regionId);
  const access=regionalAccess(definitions,save.v4Campaign.receipts,regionId);
  const gate=definition.gates.findIndex(g=>g.contracts.includes(contractId));
  if(!access?.campaign||!access.progress.gates[gate]?.available||
     save.v4Campaign.receipts[regionId]?.contracts.includes(contractId))return null;
  return {id:sessionId,region:mission.region,regionId,contractId,events:[]};
}
export function recordContractEvent(session,event){
  if(!session||!Array.isArray(session.events)||!event||event.sessionId!==session.id||
     event.region!==session.region||typeof event.id!=="string"||!event.id||
     session.events.some(e=>e.id===event.id))return null;
  // Snapshot primitive evidence and camera site lists to avoid later mutation.
  const copy={...event};
  if(Array.isArray(event.cameraSites))copy.cameraSites=[...event.cameraSites];
  return {...session,events:[...session.events,copy]};
}
export function finishContract(save,definitions,catalog,session){
  if(!session||!Array.isArray(session.events))return null;
  const allowed=beginContract(save,definitions,catalog,session.regionId,session.contractId,session.id);
  if(!allowed||allowed.region!==session.region)return null;
  const mission=catalog.find(c=>c.regionId===session.regionId&&c.id===session.contractId);
  const outcome=evaluateObjective(mission.objective,session);
  if(!outcome?.complete)return null;
  return storeCampaignAward(save,definitions,session.regionId,"contract",session.contractId);
}

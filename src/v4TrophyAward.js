import {regionalAccess} from "./v4RegionalProgression.js";
import {validCampaignState,storeCampaignAward} from "./v4CampaignSave.js";

// Dedicated named encounters are distinct from ordinary harvests and from
// historical story records. Only a trusted encounter controller may construct proof.
const text=x=>typeof x==="string"&&x.length>0;
export function trophyLaunch(save,definitions,entry,sessionId){
  if(!entry||!text(sessionId)||!text(entry.identity)||!Number.isSafeInteger(entry.region)||
     !validCampaignState(save?.v4Campaign,definitions))return null;
  const definition=definitions.find(d=>d.id===entry.regionId);
  const index=definition?.gates.findIndex(g=>g.trophy===entry.id)??-1;
  const access=regionalAccess(definitions,save.v4Campaign.receipts,entry.regionId);
  if(index<0||!access?.campaign||!access.progress.gates[index].trophyAvailable||
     access.progress.gates[index].trophyEarned)return null;
  return {sessionId,region:entry.region,regionId:entry.regionId,trophyId:entry.id,identity:entry.identity};
}
export function settleTrophy(save,definitions,entry,launch,proof){
  const allowed=trophyLaunch(save,definitions,entry,launch?.sessionId);
  if(!allowed||Object.keys(allowed).some(key=>allowed[key]!==launch[key]))return null;
  if(!proof||proof.sessionId!==allowed.sessionId||proof.region!==allowed.region||
     proof.identity!==allowed.identity||proof.trophyId!==allowed.trophyId||
     proof.dedicated!==true||proof.confirmed!==true||proof.recovered!==true||
     proof.protected===true||proof.archive===true)return null;
  return storeCampaignAward(save,definitions,allowed.regionId,"trophy",allowed.trophyId);
}

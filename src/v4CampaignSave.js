import {validateRegion,validRegionalReceipt,regionalAccess,awardRegionalCompletion} from "./v4RegionalProgression.js";
// Additive extension for an already validated version-2 game save. No old field
// is rewritten, no trophy is inferred from a legacy report, and no currency moves.
export const CAMPAIGN_SAVE_VERSION=1;
export const LEGACY_REGION_IDS=["ohio","reserve","serengeti","rift-valley","okavango","kalahari","west-congo","east-congo"];
const plain=x=>x!==null&&typeof x==="object"&&!Array.isArray(x);
export function validCampaignState(value,definitions){
  if(!plain(value)||value.version!==CAMPAIGN_SAVE_VERSION||!plain(value.receipts)||
     !Array.isArray(value.legacyRegions)||new Set(value.legacyRegions).size!==value.legacyRegions.length||
     !Array.from(value.legacyRegions).every(id=>LEGACY_REGION_IDS.includes(id))||
     !Array.isArray(definitions)||!definitions.length||!Array.from(definitions).every(validateRegion)||
     new Set(definitions.map(d=>d.id)).size!==definitions.length)return false;
  for(const [id,receipt] of Object.entries(value.receipts)){
    const def=definitions.find(d=>d.id===id);
    if(!def||!validRegionalReceipt(def,receipt)||!regionalAccess(definitions,value.receipts,id)?.campaign)return false;
  }
  return true;
}
export function migrateCampaignSave(save,definitions,{existingPlayer=false}={}){
  if(!plain(save)||save.version!==2||!plain(save.freeHunt))return null;
  if(Object.hasOwn(save,"v4Campaign"))return validCampaignState(save.v4Campaign,definitions)?save:null;
  const v4Campaign={version:CAMPAIGN_SAVE_VERSION,receipts:{},legacyRegions:existingPlayer?[...LEGACY_REGION_IDS]:[]};
  return validCampaignState(v4Campaign,definitions)?{...save,v4Campaign}:null;
}
// The integration caller must first validate the actual field outcome.
export function storeCampaignAward(save,definitions,regionId,kind,id){
  if(!validCampaignState(save?.v4Campaign,definitions))return null;
  const current=save.v4Campaign;
  const receipt=awardRegionalCompletion(definitions,current.receipts,regionId,kind,id);
  if(!receipt)return null;
  return {...save,v4Campaign:{...current,receipts:{...current.receipts,[regionId]:receipt}}};
}

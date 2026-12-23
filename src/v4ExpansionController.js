import {species} from "./game.js";
import {expansionCatalog} from "./v4ExpansionCampaignData.js";
import {regionId} from "./v4RegionSlots.js";
import {createExpansionCampaignBridge} from "./v4ExpansionCampaign.js";
import {createExpansionProgression,expansionProgressAt,expansionRegionAccess} from "./v4ExpansionProgression.js";
import {expansionObjectiveEngine} from "./v4ExpansionObjectives.js";
import {commitExpansionReward} from "./v4ExpansionReward.js";
import {nextRequiredSessionId} from "./v4RequiredFieldEvidence.js";
import {prepareExpansionHunt,prepareExpansionFreeHunt} from "./v4ExpansionLaunch.js";
// Settlement reads the final proof of the exact runtime-owned session.
export function createExpansionController({state,registry,legacyComplete,persist}={}){
 const account=state?.freeHunt;
 if(!Array.isArray(account?.gear))return null;
 const reviewed=new Map();
 if(registry instanceof Map)for(const [slot,value] of registry){try{reviewed.set(slot,JSON.parse(JSON.stringify(value)));}catch{}}
 if(!account||typeof legacyComplete!=="function"||typeof persist!=="function")return null;
 let bridge;
 const access=()=>({legacyComplete:legacyComplete()===true,readySlots:bridge?.readySlots()??[],harvests:account.harvests,species,registry:reviewed});
 let active=null,reward=null;
 const progression=createExpansionProgression({read:()=>account.expansionProgress,access,
  commit:(next,before)=>!!reward&&commitExpansionReward(account,next,before,reward.credits,reward.xp,persist,reward.report??null,species,reviewed)});
 bridge=createExpansionCampaignBridge({engine:expansionObjectiveEngine,registry:reviewed,canLaunch:progression.canLaunch});
 function open(slot,id,gun,kit,kind){
   if(active)return null;
   const owned=account.gear.flatMap((g,i)=>g?[i]:[]);
   const authored=kind==="trophy"?expansionCatalog.find(r=>r.id===regionId(slot))?.chapters.find(ch=>ch.trophy.id===id)?.trophy:null;
   const runtime=reviewed.get(slot);
   const speciesId=authored?species.findIndex(s=>s.name===runtime?.species?.[authored.species]):-1;
   const sessionId=kind==="trophy"?null:nextRequiredSessionId("expansion",account.expansionProgress?.receipts??[]);
   const launch=kind==="trophy"?bridge.trophy(slot,id,gun,owned,speciesId,account.requiredTrophyAttempt):sessionId?bridge.openSession(slot,id,gun,owned,sessionId):null;
   if(!launch)return null;
   const hunt=prepareExpansionHunt(state,launch,kit);
   if(!hunt){launch.session.abandon();return null;}
   const ticket=progression.begin(slot,kind,id,launch.session.completedResult);
   if(!ticket){launch.session.abandon();return null;}
   const payout={credits:launch.contract.reward,xp:launch.contract.xp};
   const close=(settle)=>{
    if(active!==handle)return false;
    try{
     if(!settle){launch.session.abandon();return ticket.abandon();}
     const proof=launch.session.completedResult();
     if(kind==="trophy"&&(!proof?.report||proof.report.id!==speciesId||species[speciesId]?.name!==launch.trophy.species))return false;
     reward={...payout,report:proof?.report??null};return ticket.settle();
    }finally{launch.session.abandon();ticket.abandon();reward=null;active=null;}
   };
   const handle=Object.freeze({hunt,launch,settle:()=>close(true),abandon:()=>close(false)});
   active=handle;return handle;
 }
 function status(slot){
  const p=expansionProgressAt(account.expansionProgress,slot),gate=expansionRegionAccess(account.expansionProgress,slot,access());
  if(!p)return null;
  const mission=gate.available&&p.next?bridge.briefing(slot,p.next.kind,p.next.id,p.next.kind==="trophy"?account.requiredTrophyAttempt:undefined):null;
  return {contracts:p.contracts,trophies:p.trophies,complete:p.complete,available:gate.available,reason:gate.reason,
   mission:mission?{...mission,id:p.next.id}:null};
 }
 function openFree(slot,site,gun,kit=[]){
  if(active)return null;
  const hunt=prepareExpansionFreeHunt(state,slot,site,gun,kit,status(slot));if(!hunt)return null;
  const close=()=>{if(active!==handle)return false;active=null;return true;};
  const handle=Object.freeze({kind:"free",hunt,launch:null,settle:close,abandon:close});active=handle;return handle;
 }
 return Object.freeze({readySlots:bridge.readySlots,status,openFree,
  owns:handle=>active===handle,
  openContract:(slot,id,gun,kit=[])=>open(slot,id,gun,kit,"contract"),
  openTrophy:(slot,id,gun,kit=[])=>open(slot,id,gun,kit,"trophy")});
}

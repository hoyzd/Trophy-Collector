import {createExpansionCampaignBridge} from "./v4ExpansionCampaign.js";
import {createExpansionProgression} from "./v4ExpansionProgression.js";
import {expansionObjectiveEngine} from "./v4ExpansionObjectives.js";
import {commitExpansionReward} from "./v4ExpansionReward.js";
import {prepareExpansionHunt} from "./v4ExpansionLaunch.js";
// Settlement reads the final proof of the exact runtime-owned session.
export function createExpansionController({state,registry,legacyComplete,persist}={}){
 const account=state?.freeHunt;
 if(!account||typeof legacyComplete!=="function"||typeof persist!=="function")return null;
 let bridge;
 const access=()=>({legacyComplete:legacyComplete()===true,readySlots:bridge?.readySlots()??[]});
 let active=null,reward=null,serial=0;
 const progression=createExpansionProgression({read:()=>account.expansionProgress,access,
  commit:(next,before)=>!!reward&&commitExpansionReward(account,next,before,reward.credits,reward.xp,persist)});
 bridge=createExpansionCampaignBridge({engine:expansionObjectiveEngine,registry,canLaunch:progression.canLaunch});
 return Object.freeze({
  readySlots:bridge.readySlots,
  openContract(slot,id,gun,kit=[]){
   if(active)return null;
   const owned=account.gear.flatMap((g,i)=>g?[i]:[]);
   const launch=bridge.openSession(slot,id,gun,owned,"expansion-"+(++serial));
   if(!launch)return null;
   const hunt=prepareExpansionHunt(state,launch,kit);
   if(!hunt){launch.session.abandon();return null;}
   const ticket=progression.begin(slot,"contract",id,launch.session.completedResult);
   if(!ticket){launch.session.abandon();return null;}
   const payout={credits:launch.contract.reward,xp:launch.contract.xp};
   const close=(settle)=>{
    if(active!==handle)return false;
    try{
     if(!settle){launch.session.abandon();return ticket.abandon();}
     reward=payout;return ticket.settle();
    }finally{reward=null;active=null;}
   };
   const handle=Object.freeze({hunt,launch,settle:()=>close(true),abandon:()=>close(false)});
   active=handle;return handle;
  }
 });
}

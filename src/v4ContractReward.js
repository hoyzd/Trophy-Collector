import {finishContract} from "./v4MissionSession.js";
// A receipt and its one-time reward are one state transition. The caller
// must publish the returned save as a whole, never pay before the receipt.
const money=x=>Number.isSafeInteger(x)&&x>=0;
export function settleContractReward(save,definitions,catalog,session){
 if(!save?.freeHunt||!Array.isArray(catalog)||!session)return null;
 const job=catalog.find(j=>j.regionId===session.regionId&&j.id===session.contractId);
 if(!job||!money(job.reward)||!money(job.xp)||!money(save.freeHunt.credits)||!money(save.freeHunt.xp))return null;
 const credits=save.freeHunt.credits+job.reward,xp=save.freeHunt.xp+job.xp;
 if(!money(credits)||!money(xp))return null;
 const completed=finishContract(save,definitions,catalog,session);
 if(!completed)return null;
 return {save:{...completed,freeHunt:{...completed.freeHunt,credits,xp}},
   award:{regionId:job.regionId,contractId:job.id,credits:job.reward,xp:job.xp}};
}

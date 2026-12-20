import {startContractController} from "./v4ContractController.js";
import {matches} from "./v4Objectives.js";

// Keep the account reference held by the hunt and the save callback intact.
// Apply both wallet counters and the receipt together before the normal save.
export function fieldSession(state,migrated,definitions,catalog,job,sessionId,onAward){
  const account=state.freeHunt;
  let active=migrated;
  const ctl=startContractController({
    definitions,catalog,regionId:job.regionId,contractId:job.id,sessionId,
    getSave:()=>active,
    publish(next,before){
      if(before!==state||account!==state.freeHunt)return false;
      state.v4Campaign=next.v4Campaign;
      account.credits=next.freeHunt.credits;
      account.xp=next.freeHunt.xp;
      onAward(state);
      return true;
    }
  });
  if(!ctl)return;
  state.v4Campaign=migrated.v4Campaign;
  active=state;
  const counted=new Set();
  const sites=job.objective.requirements[0].distinctBy==="site"?new Set():null;
  function submit(proof){
    if(!proof)return;
    const protectedHit=proof.kind==="harvest"&&(proof.protected||job.objective.protect?.includes(proof.species));
    // A deer can stay in the glass for minutes. Record one proof per required
    // identity, not one per change in range or pose.
    const keys=[];
    for(const [i,r] of job.objective.requirements.entries()){
      if(r.kind===proof.kind&&matches(proof,r.where??{}))keys.push(i+"/"+proof[r.distinctBy??"id"]);
    }
    if(!protectedHit&&keys.every(key=>counted.has(key)))return;
    const result=ctl.submit(proof);
    if(!result)return;
    for(const key of keys)counted.add(key);
    if(result.complete||result.failed||result.pending)return result;
    const count=result.requirements.reduce((n,r)=>n+r.completed,0);
    const target=result.requirements.reduce((n,r)=>n+r.target,0);
    const remaining=job.steps?.filter((_,i)=>!result.requirements[i].complete);
    sites?.add(proof.site);
    return {count,target,complete:false,remaining,sites:sites?[...sites]:undefined};
  }
  return {job,sessionId,submit};
}

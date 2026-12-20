// Pure story-unlock policy, integration candidate. IDs are game-only classes.
// This module never purchases equipment, modifies a save, or awards currency.
const own=(o,k)=>Object.prototype.hasOwnProperty.call(o??{},k);
const natural=n=>Number.isSafeInteger(n)&&n>=0;
const id=x=>typeof x==="string"&&/^[a-z0-9][a-z0-9._-]*$/.test(x);
export function createEquipmentPolicy(catalog, plan, engine) {
  const order=catalog.map(r=>r.id);
  if(new Set(order).size!==order.length||order[0]!=="ohio")throw Error("Invalid world");
  if(!Array.isArray(plan)||new Set(plan.map(p=>p.id)).size!==plan.length)throw Error("Invalid equipment plan");
  for(const p of plan){
    if(!id(p.id)||!order.includes(p.region)||!natural(p.afterGate)||p.afterGate>5||
      !natural(p.price)||!["class","model","exclusive"].includes(p.kind)||
      (p.kind==="exclusive"&&!p.afterGate))throw Error("Invalid unlock "+p.id);
    if(p.kind!=="class"&&(!id(p.classId)||!plan.some(c=>c.id===p.classId&&c.kind==="class")))throw Error("Missing class");
  }
  const entries=new Map(plan.map(p=>[p.id,p]));
  const milestone=(p,definitions,receipts,world)=>{
    const access=world.access(definitions,receipts,p.region);
    if(!access.enter)return false;
    return p.afterGate===0||access.progress.gates.slice(0,p.afterGate).length===p.afterGate&&
      access.progress.gates.slice(0,p.afterGate).every(g=>g.complete);
  };
  function unlocked(equipmentId,definitions,receipts,world){
    const p=entries.get(equipmentId);
    if(!p||!milestone(p,definitions,receipts,world))return false;
    return p.kind==="class"||unlocked(p.classId,definitions,receipts,world);
  }
  function canPurchase(equipmentId,balance,definitions,receipts,world){
    const p=entries.get(equipmentId);
    return !!p&&p.kind!=="exclusive"&&natural(balance)&&balance>=p.price&&unlocked(equipmentId,definitions,receipts,world);
  }
  // Already legitimately owned equipment remains owned; grandfathering
  // ownership never unlocks a new class purchase or a campaign region.
  // An explicit required class is satisfied only by the equipped owned model.
  function canUse(equipmentId,ownedIds,definitions,receipts,world){
    const p=entries.get(equipmentId);
    return !!p&&p.kind!=="class"&&Array.isArray(ownedIds)&&ownedIds.includes(equipmentId);
  }
  function meetsRequirement(requiredClass,equippedId,ownedIds,definitions,receipts,world){
    if(requiredClass===undefined||requiredClass===null)return true;
    return entries.get(equippedId)?.classId===requiredClass&&
      canUse(equippedId,ownedIds,definitions,receipts,world);
  }
  function rewardEligible(equipmentId,definitions,receipts,world){
    return entries.get(equipmentId)?.kind==="exclusive"&&unlocked(equipmentId,definitions,receipts,world);
  }
  // A linter for authored mandatory assignments; finds circular or too-late
  // unlocks and insufficient guaranteed rewards. Costs use an isolated
  // conservative cumulative budget, excluding optional earnings.
  function audit(required,guaranteedFunds=0){
    if(!Array.isArray(required)||!natural(guaranteedFunds))return ["invalid-input"];
    const errors=[], purchased=new Set();let funds=guaranteedFunds,last=-1;
    const rank=(region,gate)=>order.indexOf(region)*6+gate;
    for(const job of required){
      if(!order.includes(job.region)||!natural(job.beforeGate)||job.beforeGate>5||
        !natural(job.guaranteedRewardBefore??0)){errors.push("invalid-assignment");continue}
      const step=rank(job.region,job.beforeGate);
      if(step<last)errors.push("out-of-order:"+job.id);
      last=step;funds+=job.guaranteedRewardBefore??0;
      if(!job.requiredClass)continue;
      const p=entries.get(job.modelId),c=entries.get(job.requiredClass);
      if(!p||p.kind!=="model"||p.classId!==job.requiredClass||c?.kind!=="class"){
        errors.push("missing-starter:"+job.id);continue;
      }
      // beforeGate is the gate currently being attempted, 1-based for
      // trophy/contract chapters. Unlock after the same gate is too late.
      if(rank(p.region,p.afterGate)>=step||rank(c.region,c.afterGate)>=step)
        errors.push("late-unlock:"+job.id);
      if(!purchased.has(p.id)){
        funds-=p.price;
        if(funds<0)errors.push("unaffordable:"+job.id);
        purchased.add(p.id);
      }
    }
    return errors;
  }
  return {unlocked,canPurchase,canUse,meetsRequirement,rewardEligible,audit};
}

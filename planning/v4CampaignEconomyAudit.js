// Staged campaign economy audit. Uses canonical game wallet, purchase and class
// availability functions; never writes a player save or promotes a region.
// Class milestones below are the active-scope subset of
// roadmap-50-regions:planning/v4EquipmentPlan.js (class entries, not prices).
import {fresh,cost,unlocked,buy,rifles} from "../src/game.js";
import {archeryAllowed} from "../src/v4Archery.js";
import {order as legacyOrder} from "../src/story.js";
import {regionIds,regionSlot} from "../src/v4RegionSlots.js";
import {expansionWeaponModels} from "../src/v4ExpansionRuntimeCatalog.js";

const natural=n=>Number.isSafeInteger(n)&&n>=0;
const validText=s=>typeof s==="string"&&s.length>0;
const clone=x=>JSON.parse(JSON.stringify(x));
const own=(obj,key)=>Object.prototype.hasOwnProperty.call(obj??{},key);
const order=[...legacyOrder,...regionIds.map((_,i)=>i).filter(i=>i>=8)];
export const campaignEconomyOrder=Object.freeze(order.map(i=>regionIds[i]));
const schedule=Object.freeze({
 rifle:["ohio",0],shotgun:["ohio",2],bow:["ohio",4],crossbow:["reserve",2],
 "double-rifle":["serengeti",4],pistol:["colorado",3],"air-rifle":["florida",0],
 "heavy-rifle":["okavango",4],"straight-pull":["canada",2],ar:["texas",3],
 spear:["west-congo",3],revolver:["alaska",3],"small-game":["australian-outback",1],
 slingshot:["australian-outback",2],"lever-action":["montana",0],
 "falling-block":["montana",2],muzzleloader:["rift-valley",1]
});
const regionRank=id=>campaignEconomyOrder.indexOf(id);

export function classMilestonePassed(requiredClass,region,completedGates){
 if(!own(schedule,requiredClass)||!natural(completedGates)||completedGates>5)return false;
 const [unlock,gate]=schedule[requiredClass],here=regionRank(region),there=regionRank(unlock);
 return here>=0&&there>=0&&(there<here||there===here&&gate<=completedGates);
}

// A conservative, non-mutating wallet witness. Existing legitimate purchases
// remain owned and usable with the actual runtime class/launch restrictions.
// For a new purchase we require BOTH the story class milestone and game XP,
// then use canonical CR pricing and buy. Trophy credits, free grants from the
// 50-region concept and hypothetical unreleased equipment are never credited.
export function auditGearAtContract(account,requiredClass,{region,completedGates,modelsByClass=expansionWeaponModels()}={}){
 if(regionRank(region)<0||!natural(completedGates)||completedGates>5)return {ok:false,reason:"invalid-milestone"};
 if(!account||!natural(account.credits)||!natural(account.xp)||!Array.isArray(account.gear)||!Array.isArray(account.harvests))
  return {ok:false,reason:"invalid-account"};
 if(requiredClass===null||requiredClass===undefined)return {ok:true,reason:null,account:clone(account),model:null,spent:0};
 if(!validText(requiredClass))return {ok:false,reason:"invalid-required-class"};
 const slot=regionSlot(region),models=own(modelsByClass,requiredClass)?modelsByClass[requiredClass]:null;
 if(!Array.isArray(models)||!models.length||!models.every(natural))return {ok:false,reason:"missing-runtime-class"};
 const liveClasses=expansionWeaponModels(),canonical=own(liveClasses,requiredClass)?liveClasses[requiredClass]:[];
 if(models.some(id=>!canonical.includes(id)))return {ok:false,reason:"unrecognized-class-model"};
 const compatible=[...new Set(models)].filter(id=>typeof rifles[id]==="string"&&archeryAllowed(id,slot,true,true));
 if(!compatible.length)return {ok:false,reason:"runtime-launch-restricted"};
 const owned=compatible.filter(id=>!!account.gear[id]);
 if(owned.length)return {ok:true,reason:null,account:clone(account),model:owned[0],spent:0};
 if(!classMilestonePassed(requiredClass,region,completedGates))return {ok:false,reason:own(schedule,requiredClass)?"late-story-unlock":"missing-class-milestone"};
 const prices=compatible.map(id=>({id,price:cost(account,id)})).filter(m=>natural(m.price));
 if(!prices.length)return {ok:false,reason:"no-credit-acquisition"};
 const priced=prices.filter(m=>unlocked(account,m.id)).sort((a,b)=>a.price-b.price||a.id-b.id);
 if(!priced.length)return {ok:false,reason:"xp-locked"};
 const cheapest=priced[0];
 if(account.credits<cheapest.price)return {ok:false,reason:"unaffordable",minimumCredits:cheapest.price,shortfall:cheapest.price-account.credits};
 const simulated=clone(account);
 if(!buy(simulated,cheapest.id)||simulated.credits!==account.credits-cheapest.price||!simulated.gear[cheapest.id])
  return {ok:false,reason:"purchase-rejected"};
 return {ok:true,reason:null,account:simulated,model:cheapest.id,spent:cheapest.price};
}

function checkedDraft(draft,id,seen){
 if(!draft||draft.definition?.id!==id||!Array.isArray(draft.jobs)||draft.jobs.length!==40||
  !Array.isArray(draft.definition.gates)||draft.definition.gates.length!==5)throw Error("Invalid campaign draft: "+id);
 const jobs=new Map(draft.jobs.map(j=>[j.id,j]));
 if(jobs.size!==40)throw Error("Duplicate jobs: "+id);
 const flat=[];
 draft.definition.gates.forEach((gate,i)=>{
  if(!Array.isArray(gate.contracts)||gate.contracts.length!==8)throw Error("Invalid chapter: "+id);
  for(const key of gate.contracts){
   const job=jobs.get(key);
   if(!job||job.regionId!==id||job.chapter!==i+1||!validText(key)||seen.has(key)||!natural(job.reward)||!natural(job.xp))throw Error("Invalid contract: "+key);
   seen.add(key);flat.push({id:key,region:id,gate:i,kind:"contract",requiredClass:job.requiredClass??null,reward:job.reward,xp:job.xp});
  }
  if(!validText(gate.trophy)||seen.has(gate.trophy))throw Error("Invalid trophy: "+gate.trophy);
  seen.add(gate.trophy);flat.push({id:gate.trophy,region:id,gate:i,kind:"trophy"});
 });
 return flat;
}

// Audit all authored milestones in canonical sequence. A trophy profile must also declare explicit permitted model IDs, a nonempty
// subset of both the current class mapping and the canonical runtime class.
// The prefix is an
// equipment-and-economy witness ONLY, not proof of gameplay availability.
// Beyond the first blocker, later rows report a conditional lower-bound
// projection (regular rewards assuming preceding jobs were resolved; missing
// trophies contribute zero). These are diagnostics, never progression grants.
export function auditCampaignEconomy({drafts,catalog,trophyProfiles={},modelsByClass=expansionWeaponModels()}={}){
 if(!Array.isArray(drafts)||drafts.length!==20||!Array.isArray(catalog)||catalog.length!==20)throw Error("Expected all 20 regions");
 const byId=new Map(drafts.map(d=>[d?.definition?.id,d])),byCatalog=new Map(catalog.map(r=>[r?.id,r]));
 if(byId.size!==20||byCatalog.size!==20)throw Error("Duplicate regions");
 const seen=new Set(),steps=campaignEconomyOrder.flatMap(id=>checkedDraft(byId.get(id),id,seen));
 if(steps.length!==900||seen.size!==900)throw Error("Expected 900 distinct assignments");
 let wallet=fresh().freeHunt,reachablePrefix=0,spent=0,earned=0,earnedXP=0,open=true;
 const rows=[];
 for(const step of steps){
  let requirement=step.requiredClass,reward=step.reward,xp=step.xp,profileMissing=false,stepModels=modelsByClass;
  if(step.kind==="trophy"){
   const authored=byCatalog.get(step.region)?.chapters?.[step.gate]?.trophy;
   if(authored?.id!==step.id)throw Error("Mismatched trophy: "+step.id);
   const p=own(trophyProfiles,step.id)?trophyProfiles[step.id]:null;
   // Do not infer a trophy class from the chapter series or invent payout.
   requirement=authored.requiredClass??p?.requiredClass??null;
   const declared=own(modelsByClass,p?.requiredClass)?modelsByClass[p.requiredClass]:null;
   const liveClasses=expansionWeaponModels(),canonical=own(liveClasses,p?.requiredClass)?liveClasses[p.requiredClass]:null;
   const permitted=p?.permittedModels;
   const profileOk=p?.id===step.id&&p.region===regionSlot(step.region)&&validText(p.requiredClass)&&
     (!authored.requiredClass||authored.requiredClass===p.requiredClass)&&natural(p.reward)&&natural(p.xp)&&
     Array.isArray(permitted)&&permitted.length>0&&new Set(permitted).size===permitted.length&&permitted.every(natural)&&
     Array.isArray(declared)&&Array.isArray(canonical)&&permitted.every(id=>declared.includes(id)&&canonical.includes(id));
   profileMissing=!profileOk;
   if(profileOk)stepModels={...modelsByClass,[p.requiredClass]:permitted.slice()};
   reward=profileOk?p.reward:0;xp=profileOk?p.xp:0;
  }
  const before={credits:wallet.credits,xp:wallet.xp};
  const result=auditGearAtContract(wallet,requirement,{region:step.region,completedGates:step.gate,modelsByClass:stepModels});
  const reasons=[...(profileMissing?["unbound-trophy-profile"]:[]),...(!result.ok?[result.reason]:[])];
  const conditional=!open;
  if(reasons.length)open=false;
  if(open)reachablePrefix++;
  if(result.ok&&!profileMissing){wallet=result.account;spent+=result.spent;}
  // Explicitly conditional after the first blocker; no player account changes.
  wallet.credits+=reward;wallet.xp+=xp;earned+=reward;earnedXP+=xp;
  if(!natural(wallet.credits)||!natural(wallet.xp)||!natural(earned)||!natural(earnedXP)||!natural(spent))throw Error("Economy overflow");
  rows.push({...step,requiredClass:requirement,reward,xp,before,after:{credits:wallet.credits,xp:wallet.xp},
   conditional,reasons,model:result.ok&&!profileMissing?result.model:null,spent:result.ok&&!profileMissing?result.spent:0,
   ...(result.shortfall!==undefined?{shortfall:result.shortfall}:{})});
 }
 return {assignments:rows.length,economicallyReachablePrefix:reachablePrefix,ready:reachablePrefix===rows.length,
  blockers:rows.filter(r=>r.reasons.length),rows,projected:{earned,earnedXP,spent,remainingCredits:wallet.credits}};
}

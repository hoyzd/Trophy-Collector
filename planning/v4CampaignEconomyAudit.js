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

export const campaignClassMilestones=()=>clone(schedule);
// Model 13 is the new independently deployed CR lever option. The old
// collectible model 5 remains TC-only. Story acquisition is still the
// existing approved Montana class milestone (never global XP alone).
// Independent Phase6 model 14 is the CR double rifle, with its existing
// Serengeti gate4 class milestone; no invented early unlock.
const reviewedModelSchedule=Object.freeze({13:Object.freeze(["montana",0]),14:Object.freeze(["serengeti",4])});
export const campaignModelMilestones=()=>clone(reviewedModelSchedule);
const stableReleasedModelIds=new Set([0,1,2,3,4,5,6,7,8]);
function milestonePassed(milestone,region,completedGates){
 if(!Array.isArray(milestone)||milestone.length!==2||!natural(milestone[1])||milestone[1]>5||!natural(completedGates)||completedGates>5)return false;
 const [unlock,gate]=milestone,here=regionRank(region),there=regionRank(unlock);
 return here>=0&&there>=0&&(there<here||there===here&&gate<=completedGates);
}
export function classMilestonePassed(requiredClass,region,completedGates,milestones=schedule){
 return milestonePassed(own(milestones,requiredClass)?milestones[requiredClass]:null,region,completedGates);
}

// A conservative, non-mutating wallet witness. Existing legitimate purchases
// remain owned and usable with the actual runtime class/launch restrictions.
// For a new purchase we require BOTH the story class milestone and game XP,
// then use canonical CR pricing and buy. Trophy credits, free grants from the
// 50-region concept and hypothetical unreleased equipment are never credited.
export function auditGearAtContract(account,requiredClass,{region,completedGates,modelsByClass=expansionWeaponModels(),classMilestones=schedule,modelMilestones=campaignModelMilestones()}={}){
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
 if(!classMilestonePassed(requiredClass,region,completedGates,classMilestones))return {ok:false,reason:own(classMilestones,requiredClass)?"late-story-unlock":"missing-class-milestone"};
 // Existing stable game model IDs retain their established XP/CR purchase rules.
 // A later added model needs an explicit reviewed story milestone; class
 // membership alone must not turn a future regional unlock into an early one.
 const reviewed=compatible.filter(id=>stableReleasedModelIds.has(id)||own(modelMilestones,id));
 if(!reviewed.length)return {ok:false,reason:"missing-model-milestone"};
 const modelEligible=reviewed.filter(id=>!own(modelMilestones,id)||milestonePassed(modelMilestones[id],region,completedGates));
 if(!modelEligible.length)return {ok:false,reason:"late-model-unlock"};
 const prices=modelEligible.map(id=>({id,price:cost(account,id)})).filter(m=>natural(m.price));
 if(!prices.length){
  if(compatible.some(id=>!reviewed.includes(id)&&natural(cost(account,id))))return {ok:false,reason:"missing-model-milestone"};
  if(reviewed.some(id=>!modelEligible.includes(id)&&natural(cost(account,id))))return {ok:false,reason:"late-model-unlock"};
  return {ok:false,reason:"no-credit-acquisition"};
 }
 const priced=prices.filter(m=>unlocked(account,m.id)).sort((a,b)=>a.price-b.price||a.id-b.id);
 if(!priced.length)return {ok:false,reason:"xp-locked"};
 const cheapest=priced[0];
 if(account.credits<cheapest.price)return {ok:false,reason:"unaffordable",minimumCredits:cheapest.price,shortfall:cheapest.price-account.credits};
 const simulated=clone(account);
 if(!buy(simulated,cheapest.id)||simulated.credits!==account.credits-cheapest.price||!simulated.gear[cheapest.id])
  return {ok:false,reason:"purchase-rejected"};
 return {ok:true,reason:null,account:simulated,model:cheapest.id,spent:cheapest.price};
}

// A trophy with no authored mandatory class is not a rifle-only or other
// advisory-class assignment. Its reviewed exact model IDs may span classes,
// but every model must be present in both the regional and canonical maps.
function permittedRegionalModel(model,localModels,liveClasses){
 return natural(model)&&localModels&&typeof localModels==="object"&&!Array.isArray(localModels)&&Object.entries(localModels).some(([name,ids])=>Array.isArray(ids)&&ids.includes(model)&&Array.isArray(liveClasses[name])&&liveClasses[name].includes(model));
}
function primaryAcquisitionClass(model,liveClasses){
 const candidates=Object.entries(liveClasses).filter(([,ids])=>Array.isArray(ids)&&ids.includes(model)).map(([name])=>name);
 const specialized=candidates.filter(name=>name!=="rifle");
 return specialized.length===1?specialized[0]:specialized.length>1?null:candidates.length===1?candidates[0]:null;
}
export function auditPermittedTrophyGear(account,permitted,{region,completedGates,modelsByClass=expansionWeaponModels(),classMilestones=schedule,modelMilestones=campaignModelMilestones()}={}){
 if(regionRank(region)<0||!natural(completedGates)||completedGates>5)return {ok:false,reason:"invalid-milestone"};
 if(!account||!natural(account.credits)||!natural(account.xp)||!Array.isArray(account.gear)||!Array.isArray(account.harvests))return {ok:false,reason:"invalid-account"};
 const liveClasses=expansionWeaponModels();
 if(!Array.isArray(permitted)||!permitted.length||new Set(permitted).size!==permitted.length||
    !permitted.every(id=>permittedRegionalModel(id,modelsByClass,liveClasses)))return {ok:false,reason:"unrecognized-permitted-model"};
 const compatible=permitted.filter(id=>typeof rifles[id]==="string"&&archeryAllowed(id,regionSlot(region),true,true)).sort((a,b)=>a-b);
 if(!compatible.length)return {ok:false,reason:"runtime-launch-restricted"};
 const owned=compatible.find(id=>!!account.gear[id]);
 if(owned!==undefined)return {ok:true,reason:null,account:clone(account),model:owned,spent:0};
 const attempts=compatible.map(id=>{
  const primary=primaryAcquisitionClass(id,liveClasses);
  if(!primary)return {ok:false,reason:"ambiguous-acquisition-class"};
  // Acquisition proof only: exact regional compatibility was validated
  // above. Use the model's specialized canonical class story acquisition,
  // not the broader rifle alias, to prevent an accidental early purchase.
  return auditGearAtContract(account,primary,{region,completedGates,modelsByClass:{[primary]:[id]},classMilestones,modelMilestones});
 });
 const valid=attempts.filter(a=>a.ok).sort((a,b)=>a.spent-b.spent||a.model-b.model);
 if(valid.length)return valid[0];
 const affordableFuture=attempts.filter(a=>a.reason==="unaffordable").sort((a,b)=>a.shortfall-b.shortfall);
 if(affordableFuture.length)return affordableFuture[0];
 for(const reason of ["xp-locked","late-model-unlock","late-story-unlock","missing-model-milestone","missing-class-milestone","no-credit-acquisition","ambiguous-acquisition-class","purchase-rejected"]){
  const result=attempts.find(a=>a.reason===reason);if(result)return result;
 }
 return {ok:false,reason:"no-permitted-acquisition"};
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
export function auditCampaignEconomy({drafts,catalog,trophyProfiles={},modelsByClass=expansionWeaponModels(),modelsByRegion=new Map(),classMilestones=schedule,modelMilestones=campaignModelMilestones()}={}){
 if(!Array.isArray(drafts)||drafts.length!==20||!Array.isArray(catalog)||catalog.length!==20)throw Error("Expected all 20 regions");
 if(!(modelsByRegion instanceof Map)||[...modelsByRegion].some(([id,map])=>regionRank(id)<0||!map||typeof map!=="object"||Array.isArray(map)))throw Error("Invalid reviewed regional class map");
 const byId=new Map(drafts.map(d=>[d?.definition?.id,d])),byCatalog=new Map(catalog.map(r=>[r?.id,r]));
 if(byId.size!==20||byCatalog.size!==20)throw Error("Duplicate regions");
 const seen=new Set(),steps=campaignEconomyOrder.flatMap(id=>checkedDraft(byId.get(id),id,seen));
 if(steps.length!==900||seen.size!==900)throw Error("Expected 900 distinct assignments");
 let wallet=fresh().freeHunt,reachablePrefix=0,spent=0,earned=0,earnedXP=0,open=true;
 const rows=[];
 for(const step of steps){
  const localModels=modelsByRegion.get(step.region)??modelsByClass;
  let requirement=step.requiredClass,reward=step.reward,xp=step.xp,profileMissing=false,stepModels=localModels,advisoryTrophyModels=null;
  if(step.kind==="trophy"){
   const authored=byCatalog.get(step.region)?.chapters?.[step.gate]?.trophy;
   if(authored?.id!==step.id)throw Error("Mismatched trophy: "+step.id);
   const p=own(trophyProfiles,step.id)?trophyProfiles[step.id]:null;
   // Exact owner-authored mandatory class or null. A reviewed trophy
   // profile cannot turn an advisory series into a mandatory class.
   requirement=authored.requiredClass??null;
   const declared=own(localModels,requirement)?localModels[requirement]:null;
   const liveClasses=expansionWeaponModels(),canonical=own(liveClasses,requirement)?liveClasses[requirement]:null;
   const permitted=p?.permittedModels;
   const profileOk=p?.id===step.id&&p.region===regionSlot(step.region)&&own(p,"requiredClass")&&p.requiredClass===requirement&&
     (requirement===null||validText(requirement))&&natural(p.reward)&&natural(p.xp)&&
     Array.isArray(permitted)&&permitted.length>0&&new Set(permitted).size===permitted.length&&permitted.every(natural)&&
     (requirement===null?permitted.every(id=>permittedRegionalModel(id,localModels,liveClasses)):
      Array.isArray(declared)&&Array.isArray(canonical)&&permitted.every(id=>declared.includes(id)&&canonical.includes(id)));
   profileMissing=!profileOk;
   if(profileOk){
    if(requirement===null)advisoryTrophyModels=permitted.slice();
    else stepModels={...localModels,[requirement]:permitted.slice()};
   }
   reward=profileOk?p.reward:0;xp=profileOk?p.xp:0;
  }
  const before={credits:wallet.credits,xp:wallet.xp};
  const context={region:step.region,completedGates:step.gate,modelsByClass:stepModels,classMilestones,modelMilestones};
  const result=advisoryTrophyModels?auditPermittedTrophyGear(wallet,advisoryTrophyModels,context):auditGearAtContract(wallet,requirement,context);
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


// Return the narrowest candidate correction for an actual, already registered,
// canonically purchasable required class that unlocks too late. This runs the
// same 900-step audit with a copied milestone schedule; it never publishes a
// new milestone or modifies game gear data. Conditional funds stay conditional.
// Missing classes, TC-only models, unbound trophy profiles and unresolved
// affordability are not "fixed" by this helper.
export function proposeEarlierClassMilestones(inputs={}){
 const starting=clone(inputs.classMilestones??schedule);
 let milestones=clone(starting),current=auditCampaignEconomy({...inputs,classMilestones:milestones});
 const baseline=current,changes=[],attempted=new Set();
 while(true){
  const row=current.blockers.find(r=>r.kind==="contract"&&r.requiredClass&&r.reasons.length===1&&
   r.reasons[0]==="late-story-unlock"&&!attempted.has(r.requiredClass));
  if(!row)break;
  attempted.add(row.requiredClass);
  const nextMilestone=[row.region,row.gate];
  if(!Array.isArray(milestones[row.requiredClass])||!classMilestonePassed(row.requiredClass,row.region,row.gate,{...milestones,[row.requiredClass]:nextMilestone}))continue;
  const proposed={...milestones,[row.requiredClass]:nextMilestone};
  const trial=auditCampaignEconomy({...inputs,classMilestones:proposed});
  const recheck=trial.rows.find(r=>r.id===row.id);
  const previousBlockers=new Set(current.blockers.map(r=>r.id));
  if(!recheck||recheck.reasons.length||recheck.model===null||
     trial.blockers.some(r=>!previousBlockers.has(r.id)))continue;
  changes.push({requiredClass:row.requiredClass,firstRequiredId:row.id,region:row.region,completedGates:row.gate,
   before:milestones[row.requiredClass].slice(),candidate:nextMilestone.slice(),ownedOrPurchasedModel:recheck.model,
   projectedPurchase:recheck.spent,creditsBefore:recheck.before.credits,xpBefore:recheck.before.xp,
   conditional:recheck.conditional,readyForIntegration:false});
  milestones=proposed;current=trial;
 }
 return {changes,originalMilestones:starting,candidateMilestones:milestones,
  before:{blockers:baseline.blockers.length,economicallyReachablePrefix:baseline.economicallyReachablePrefix},
  after:{blockers:current.blockers.length,economicallyReachablePrefix:current.economicallyReachablePrefix},
  audit:current};
}


// Build-review view of the same witness, never a second wallet or separate
// reward calculation. A large projected carry balance does not imply access;
// later rows remain conditional when any earlier dependency is unresolved.
export function summarizeCampaignEconomy(audit){
 if(!Array.isArray(audit?.rows)||audit.rows.length!==900||!natural(audit.economicallyReachablePrefix)||
    audit.economicallyReachablePrefix>900)throw Error("Invalid campaign economy audit");
 return campaignEconomyOrder.map((region,i)=>{
  const rows=audit.rows.slice(i*45,(i+1)*45);
  if(rows.length!==45||rows.some(row=>row.region!==region||!natural(row.reward)||!natural(row.xp)||!natural(row.spent)||
      !natural(row.before?.credits)||!natural(row.after?.credits)||!Array.isArray(row.reasons)))throw Error("Invalid region audit: "+region);
  const localBlockers=rows.filter(r=>r.reasons.length),reasons={};
  for(const row of localBlockers)for(const reason of row.reasons)reasons[reason]=(reasons[reason]??0)+1;
  const sum=key=>rows.reduce((n,row)=>n+row[key],0);
  const purchases=rows.filter(row=>row.spent>0).map(row=>({id:row.id,classId:row.requiredClass,model:row.model,
   cost:row.spent,creditsBefore:row.before.credits,conditional:row.conditional}));
  return {region,assignments:45,readyFromStart:audit.economicallyReachablePrefix>=(i+1)*45,
   priorRegionBlocked:audit.economicallyReachablePrefix<i*45,conditionalProjection:rows.some(r=>r.conditional||r.reasons.length>0),
   economicallyWitnessedSteps:Math.min(45,Math.max(0,audit.economicallyReachablePrefix-i*45)),
   firstLocalBlocker:localBlockers.length?{id:localBlockers[0].id,reasons:localBlockers[0].reasons.slice()}:null,
   localBlockedSteps:localBlockers.length,reasons,rewardTotal:sum("reward"),xpTotal:sum("xp"),purchaseTotal:sum("spent"),
   carryIn:rows[0].before.credits,carryOut:rows.at(-1).after.credits,
   lowestPostPurchaseBalance:Math.min(...rows.map(r=>r.before.credits-r.spent)),purchases};
 });
}

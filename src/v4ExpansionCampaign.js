import {bindExpansionTrophy,createTrophySession} from "./v4ExpansionTrophy.js";
import {expansionCatalog} from "./v4ExpansionCampaignData.js";
import {expansionDrafts,expansionDraft} from "./v4ExpansionDrafts.js";
export {expansionDrafts,expansionDraft};

import {bindReviewedContract} from "./v4ExpansionContractBinding.js";
import {reviewRegionDraft} from "./v4ExpansionRegionReview.js";
import {regionSlot,regionId} from "./v4RegionSlots.js";
import {canonicalExpansionSpecies} from "./v4ExpansionRoster.js";
import {expansionSiteWildlifeWeight} from "./v4ExpansionEcology.js";
import {createExpansionSessionBook} from "./v4ExpansionObjectives.js";
import {expansionSiteForSlot} from "./v4ExpansionTerrain.js";

const all=expansionDrafts();
const copy=x=>JSON.parse(JSON.stringify(x));

// Read-only work inventory using actual runtime species and proof capabilities.
// Candidate aliases are not implied by names; callers must explicitly review them.
export function expansionDependencies(slot,{species=[],proofs=[],weaponClasses=[]}={}){
 const d=expansionDraft(slot);if(!d)return null;
 const roster=expansionCatalog.find(r=>r.id===d.definition.id).species;
 const known=new Set(species.map(s=>typeof s==="string"?s:s?.name));
 const requiredProofs=new Set(d.jobs.flatMap(j=>j.objective.requirements.map(q=>q.kind)));
 const requiredClasses=new Set(d.jobs.map(j=>j.requiredClass).filter(Boolean));
 return {slot,missingSpecies:roster.filter(s=>!known.has(s)),
  missingProofs:[...requiredProofs].filter(k=>!proofs.includes(k)),
  missingWeaponClasses:[...requiredClasses].filter(k=>!weaponClasses.includes(k)),
  sites:Array.from({length:6},(_,i)=>!!expansionSiteForSlot(slot,i)),
  contracts:d.jobs.length,trophies:d.definition.gates.length};
}
// Integrator supplies a verified build registry, not save data or a client
// request. This bridge binds only whole regions proven by the canonical
// engine, then checks progression at the moment of launching. It does not
// manufacture receipts, unlocks, a model roster, or synthetic field events.
export function createExpansionCampaignBridge({engine,registry,canLaunch}={}){
 const ready=new Map(),sessions=createExpansionSessionBook();
 if(typeof canLaunch==="function"&&engine&&registry instanceof Map){
  for(const draft of all){
   const slot=regionSlot(draft.definition.id),source=registry.get(slot);
   if(!source)continue;
   // Bind an immutable-by-ownership snapshot; later registry mutation cannot
   // replace a reviewed species, proof or weapon mapping mid-hunt.
   let runtime;try{runtime=copy(source);}catch{continue;}
   if(!runtime||runtime.region!==slot||runtime.regionId!==draft.definition.id)continue;
   // Map every draft site to a distinct, real expansion field.
   const physical=Array.from({length:6},(_,i)=>runtime.sites?.[i]);
   if(physical.some((site,i)=>site!==i||!expansionSiteForSlot(slot,site)))continue;
   const authored=expansionCatalog.find(r=>r.id===draft.definition.id);
   if(!runtime.species||Object.keys(runtime.species).length!==authored.species.length||
    authored.species.some(label=>runtime.species[label]!==canonicalExpansionSpecies(label))||
    new Set(Object.values(runtime.species)).size!==authored.species.length)continue;
   if(draft.jobs.some(j=>j.objective.requirements.some(r=>expansionSiteWildlifeWeight(slot,r.where.species,j.site)===0)))continue;
   const review=reviewRegionDraft(draft,runtime,engine,bindReviewedContract);
   const trophies=authored.chapters.map(c=>bindExpansionTrophy(c.trophy,runtime));
   if(review.ready&&trophies.every(p=>p&&expansionSiteWildlifeWeight(slot,p.species,p.site)>0)&&new Set(trophies.map(p=>p.genes.seed)).size===5)ready.set(slot,{draft,runtime,trophies});
  }
 }
 function trophyProfile(entry,slot,id,attempt){
  if(attempt===undefined)return entry.trophies.find(p=>p.id===id);
  if(attempt?.kind!=="expansion"||attempt.region!==slot||attempt.id!==id)return null;
  const authored=expansionCatalog.find(r=>r.id===regionId(slot))?.chapters.find(c=>c.trophy.id===id)?.trophy;
  const profile=bindExpansionTrophy(authored,entry.runtime,attempt.encounterVersion);
  return profile&&profile.site===attempt.site&&profile.bodyVersion===attempt.bodyVersion&&profile.genes.seed===attempt.genes?.seed?profile:null;
 }
 function contract(slot,id,equipped,owned){
   const entry=ready.get(slot);if(!entry||canLaunch(slot,"contract",id)!==true)return null;
   const job=entry.draft.jobs.find(j=>j.id===id);if(!job)return null;
   const bound=bindReviewedContract(job,entry.runtime,engine);
   if(!bound||!bound.loadoutAllowed(equipped,owned))return null;
   const site=expansionSiteForSlot(slot,bound.contract.site);
   if(!site)return null;
   return {contract:bound.contract,field:{id:site.id,site:site.site},assess:bound.assess,
     roster:[...new Set(Object.values(entry.runtime.species))]};
 }
 return Object.freeze({
  readySlots:()=>[...ready.keys()],
  briefing(slot,kind,id,attempt){
   const entry=ready.get(slot);if(!entry||canLaunch(slot,kind,id)!==true)return null;
   if(kind==="trophy"){
    const p=trophyProfile(entry,slot,id,attempt);if(!p)return null;
    return {kind,title:p.title,site:p.site,requiredClass:p.requiredClass,models:attempt===undefined?p.models.slice():p.models.filter(g=>g===attempt.gun),reward:p.reward,xp:p.xp};
   }
   const job=entry.draft.jobs.find(j=>j.id===id);if(!job)return null;
   const bound=bindReviewedContract(job,entry.runtime,engine);if(!bound)return null;
   const j=bound.contract;
   return {kind,title:j.title,site:j.site,task:j.task,intro:j.intro,survey:j.survey,requiredClass:j.requiredClass??null,
    models:j.requiredClass?(entry.runtime.modelsByClass[j.requiredClass]??[]).slice():[],reward:j.reward,xp:j.xp};
  },
  contract,
  trophy(slot,id,equipped,owned,speciesId,attempt){
   const entry=ready.get(slot);if(!entry||canLaunch(slot,"trophy",id)!==true||!Array.isArray(owned)||!owned.includes(equipped))return null;
   const profile=trophyProfile(entry,slot,id,attempt);if(!profile||attempt!==undefined&&attempt.gun!==equipped)return null;
   const session=createTrophySession(profile,equipped,speciesId);if(!session)return null;
   const site=expansionSiteForSlot(slot,profile.site);
   return {trophy:copy(profile),equipped,session,field:{id:site.id,site:site.site},roster:[...new Set(Object.values(entry.runtime.species))],
    contract:{id,region:slot,site:site.site,title:profile.title,reward:profile.reward,xp:profile.xp,readiness:"reviewed",survey:false,
      objective:{protect:[],requirements:[{kind:"harvest",count:1,distinctBy:"animalId",where:{species:profile.species,site:site.site}}]}}};
  },
  openSession(slot,id,equipped,owned,sessionId){
   const launch=contract(slot,id,equipped,owned);if(!launch)return null;
   const sites=[launch.field.site];
   const session=sessions.start({id:sessionId,region:slot,sites,assess:launch.assess,objective:launch.contract.objective});
   return session?{contract:launch.contract,field:launch.field,roster:launch.roster,session,equipped}:null;
  }
 });
}

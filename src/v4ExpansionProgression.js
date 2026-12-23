import {matchingRequiredHarvestEvent,validRequiredArchiveUniqueness} from "./v4RequiredFieldEvidence.js";
import {isExpansionPhysicalClue,validExpansionPhysicalClueArchive} from "./v4ExpansionPhysicalClue.js";
// Append-only campaign ordering derives completion from receipt evidence,
// never from editable aggregate counts. This is an offline game; a fully
// forged, internally consistent local profile cannot be cryptographically
// authenticated without a trusted server. No fake receipt is manufactured.
import {expansionDraft} from "./v4ExpansionDrafts.js";
import {expansionCatalog} from "./v4ExpansionCampaignData.js";
import {canonicalExpansionSpecies} from "./v4ExpansionRoster.js";
import {evaluateObjective,validExpansionTrackWitness} from "./v4ExpansionObjectives.js";
import {validRequiredTrophyContacts} from "./v4ExpansionTrophy.js";
import {validGenes} from "./genetics.js";
import {bindSceneEvent} from "./v4ExpansionSceneEvents.js";
import {validEncounterVersion,validTrophyClass,matchingTrophyIdentity,sameArchivedData} from "./v4ExpansionTrophyIdentity.js";

const slots=Object.freeze(Array.from({length:12},(_,i)=>i+8));
const ordered=new Map(slots.map(slot=>{
 const draft=expansionDraft(slot);
 return [slot,draft.definition.gates.flatMap(g=>[
  ...g.contracts.map(id=>({kind:"contract",id,job:draft.jobs.find(j=>j.id===id)})),
  {kind:"trophy",id:g.trophy}
 ])];
}));
const plain=o=>o!==null&&typeof o==="object"&&!Array.isArray(o)&&Object.getPrototypeOf(o)===Object.prototype;
const text=s=>typeof s==="string"&&s.length>0&&s.length<=256;
const nat=n=>Number.isSafeInteger(n)&&n>=0;
const copy=x=>JSON.parse(JSON.stringify(x));
const empty=()=>({version:2,receipts:[],completed:{}});

// Objective evidence is stored exactly as witnessed, not as UI progress or a
// count. Only the known label alias is mapped into the runtime schema.
function contractProof(job,proof){
 if(!plain(proof)||Object.keys(proof).some(k=>!["id","region","events"].includes(k))||!text(proof.id)||proof.region!==job.region||
    !Array.isArray(proof.events)||!proof.events.length||proof.events.length>128||
    proof.events.some(e=>!plain(e)||e.sessionId!==proof.id||e.region!==job.region||e.site!==job.site))return false;
 if(proof.events.some(e=>e.kind==="track"&&!validExpansionTrackWitness(e.trackWitness,e)))return false;
 if(isExpansionPhysicalClue(job)&&proof.events.some(e=>e.kind==="evidence"&&!plain(e.artifact)))return false;
 if(job.dependencies?.includes("scripted-interruption")&&proof.events.some(e=>e.kind==="evidence"&&(e.sceneKind!=="protected-scene"||!validEncounterVersion(e.sceneRevision))))return false;
 const objective={protect:job.objective.protect.map(canonicalExpansionSpecies),
  requirements:job.objective.requirements.map(r=>({...r,where:{...r.where,species:canonicalExpansionSpecies(r.where.species)}}))};
 const result=evaluateObjective(objective,proof);
 return result?.complete===true&&result.failed===false;
}
function trophyProof(slot,id,report){
 return plain(report)&&report.expansionTrophy===id&&validEncounterVersion(report.encounterVersion)&&validTrophyClass(report.requiredClass)&&report.c===slot&&nat(report.site)&&report.site<6&&
  nat(report.id)&&nat(report.gun)&&nat(report.reward)&&nat(report.xp)&&nat(report.date)&&nat(report.distance)&&
  text(report.bodyVersion)&&validGenes(report.genes)&&report.genes.version===2&&
  validRequiredTrophyContacts(report);
}
function receiptValid(receipt,slot,step){
 if(!plain(receipt)||receipt.region!==slot||receipt.id!==step.id||receipt.kind!==step.kind)return false;
 if(Object.keys(receipt).some(k=>!["region","id","kind","proof"].includes(k)))return false;
 return step.kind==="contract"?contractProof(step.job,receipt.proof):trophyProof(slot,step.id,receipt.proof);
}

// Version 1's unreleased draft counter cannot establish completion. Preserve
// old saves with no expansion field; no deployed save ever used its counters.
export function readExpansionProgress(raw){
 if(raw===undefined)return empty();
 if(!plain(raw))return null;
 if(raw.version===1&&plain(raw.completed)&&Object.keys(raw.completed).length===0&&Object.keys(raw).length===2)return empty();
 if(raw.version!==2||!Array.isArray(raw.receipts)||raw.receipts.length>540||
   !plain(raw.completed)||Object.keys(raw).some(k=>!["version","receipts","completed"].includes(k)))return null;
 let receipts;
 try{receipts=copy(raw.receipts);}catch{return null;}
 const completed={},sessions=new Set(),animals=new Set();
 for(let i=0;i<receipts.length;i++){
  const slot=slots[Math.floor(i/45)],step=ordered.get(slot)?.[i%45];
  const receipt=receipts[i];if(!step||!receiptValid(receipt,slot,step))return null;
  if(step.kind==="contract"){
   if(sessions.has(receipt.proof.id))return null;sessions.add(receipt.proof.id);
   for(const event of receipt.proof.events.filter(e=>e.kind==="harvest")){
    if(!text(event.animalId)||animals.has(event.animalId))return null;animals.add(event.animalId);
   }
  }else{const id=receipt.proof.genes.seed;if(!text(id)||animals.has(id))return null;animals.add(id);}
  completed[slot]=(completed[slot]??0)+1;
 }
 if(Object.keys(raw.completed).length!==Object.keys(completed).length||
    Object.keys(completed).some(k=>raw.completed[k]!==completed[k]))return null;
 return {version:2,receipts,completed};
}
export function expansionProgressAt(raw,slot){
 const state=readExpansionProgress(raw),jobs=ordered.get(slot);
 if(!state||!jobs)return null;
 const completed=state.completed[slot]??0,done=jobs.slice(0,completed);
 const next=jobs[completed];
 return {contracts:done.filter(j=>j.kind==="contract").length,trophies:done.filter(j=>j.kind==="trophy").length,
  complete:completed===jobs.length,next:next?{kind:next.kind,id:next.id}:null};
}
export function expansionRegionAccess(raw,slot,{legacyComplete,readySlots,harvests,species,registry}={}){
 const state=readExpansionProgress(raw),index=slots.indexOf(slot);
 if(!state||index<0)return {available:false,reason:"unknown"};
 if(legacyComplete!==true)return {available:false,reason:"legacy"};
 if(state.receipts.some(r=>r.kind==="trophy"||r.proof?.events?.some(e=>e.kind==="harvest")||isExpansionPhysicalClue(ordered.get(r.region)?.find(s=>s.id===r.id)?.job)||ordered.get(r.region)?.find(s=>s.id===r.id)?.job?.dependencies?.includes("scripted-interruption"))&&!validateExpansionArchive(state,harvests,species,registry))return {available:false,reason:"archive"};
 if(!slots.slice(0,index).every(s=>state.completed[s]===45))return {available:false,reason:"previous"};
 if(!Array.isArray(readySlots)||!slots.slice(0,index+1).every(s=>readySlots.includes(s)))return {available:false,reason:"review"};
 return {available:true,reason:null};
}
export function canLaunchExpansion(raw,slot,kind,id,access){
 const state=readExpansionProgress(raw);
 if(!state||!expansionRegionAccess(state,slot,access).available)return false;
 const next=ordered.get(slot)[state.completed[slot]??0];
 return !!next&&next.kind===kind&&next.id===id;
}
// For integration with the canonical saved-harvest validator: trophy proof
// must also correspond to the exact archived recovered animal.
export function validateExpansionArchive(raw,harvests,species,registry){
 const state=readExpansionProgress(raw);
 if(!state||!validRequiredArchiveUniqueness(harvests)||!Array.isArray(species))return false;
 for(const receipt of state.receipts){
  const job=ordered.get(receipt.region)?.find(s=>s.id===receipt.id)?.job;
  const runtime=registry?.get(receipt.region);
  if(job)for(const event of receipt.proof.events.filter(e=>e.kind==="harvest")){
   const matches=harvests.filter(report=>matchingRequiredHarvestEvent(report,job,event,species));
   if(matches.length!==1)return false;
  }
  if(isExpansionPhysicalClue(job)&&receipt.proof.events.some(e=>e.kind==="evidence"&&!validExpansionPhysicalClueArchive(job,e,runtime)))return false;
  if(!job?.dependencies?.includes("scripted-interruption"))continue;
  for(const e of receipt.proof.events.filter(e=>e.kind==="evidence")){
   const where=job.objective.requirements.find(r=>r.kind==="evidence"&&r.where.evidenceId===e.evidenceId)?.where;
   if(!where||!runtime)return false;
   const profile=bindSceneEvent(runtime.sceneEvents?.[e.evidenceId],{...where,species:canonicalExpansionSpecies(where.species)},receipt.region,Object.values(runtime.species??{}));
   if(!profile||profile.revision!==e.sceneRevision)return false;
  }
 }
 const trophies=state.receipts.filter(r=>r.kind==="trophy");
 const archived=harvests.filter(r=>r?.expansionTrophy!==undefined);
 if(archived.length!==trophies.length||new Set(trophies.map(r=>r.proof.genes.seed)).size!==trophies.length)return false;
 return trophies.every(r=>matchingTrophyIdentity(r.proof,species,registry)&&
   archived.filter(a=>a.expansionTrophy===r.id).length===1&&
   sameArchivedData(archived.find(a=>a.expansionTrophy===r.id),r.proof));
}
export function createExpansionProgression({read,access,commit}={}){
 if(typeof read!=="function"||typeof access!=="function"||typeof commit!=="function")return null;
 const canLaunch=(slot,kind,id)=>canLaunchExpansion(read(),slot,kind,id,access());
 return Object.freeze({
  canLaunch,
  begin(slot,kind,id,finishVerified){
   if(typeof finishVerified!=="function"||!canLaunch(slot,kind,id))return null;
   let closed=false;
   return Object.freeze({
    abandon(){if(closed)return false;closed=true;return true;},
    settle(){
     if(closed)return false;
     closed=true;
     const before=readExpansionProgress(read());
     if(!before||!canLaunchExpansion(before,slot,kind,id,access()))return false;
     let result,proof;try{
      result=finishVerified();
      if(result?.complete!==true||result.failed!==false)return false;
      proof=copy(kind==="contract"?result.proof:result.report);
     }catch{return false;}
     const receipt={region:slot,id,kind,proof};
     const step=ordered.get(slot)[before.completed[slot]??0];
     if(!receiptValid(receipt,slot,step))return false;
     const current=readExpansionProgress(read());
     if(!current||JSON.stringify(current)!==JSON.stringify(before)||!canLaunchExpansion(current,slot,kind,id,access()))return false;
     const next={version:2,receipts:[...current.receipts,receipt],completed:{...current.completed,[slot]:(current.completed[slot]??0)+1}};
     return commit(next,current)===true;
    }
   });
  }
 });
}

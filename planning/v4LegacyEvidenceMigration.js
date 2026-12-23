// Phase 7 staged legacy evidence adapter. No save writes, payouts or launch grants.
// Uses the same chronological proof envelope as the appended region engine, and
// delegates all field facts and trophy validation to canonical runtime adapters.
import {legacySlots,legacyCampaignDrafts,legacyArchiveBinding} from "./v4LegacyCampaignData.js";

const plain=x=>x!==null&&typeof x==="object"&&!Array.isArray(x)&&Object.getPrototypeOf(x)===Object.prototype;
const nat=x=>Number.isSafeInteger(x)&&x>=0;
const text=x=>typeof x==="string"&&x.trim().length>0&&x.length<=256;
const keys=(x,list)=>plain(x)&&Object.keys(x).every(k=>list.includes(k));
const clone=x=>JSON.parse(JSON.stringify(x));
function same(a,b){
 if(a===b)return true;
 if(Array.isArray(a)&&Array.isArray(b))return a.length===b.length&&a.every((v,i)=>same(v,b[i]));
 if(!plain(a)||!plain(b))return false;
 const k=Object.keys(a);
 return k.length===Object.keys(b).length&&k.every(x=>Object.hasOwn(b,x)&&same(a[x],b[x]));
}
const stateShape=s=>plain(s)&&s.version===2&&plain(s.freeHunt);
const empty=()=>({version:2,receipts:[],completed:{}});

// Archived board positions are stable identities only after the existing
// story validator accepts the account. No old report is turned into a new
// contract session. Count-only v1 receipts and permissions remain untouched.
export function exactLegacyBoardRecord(state,trophyId,validateLegacyArchive){
 if(!stateShape(state)||typeof validateLegacyArchive!=="function")return null;
 const binding=legacyArchiveBinding(trophyId);
 if(!binding)return null;
 const record=state.freeHunt.story?.[binding.region]?.trophies?.[binding.regionalBoardIndex];
 if(!plain(record))return null;
 try{return validateLegacyArchive(state,binding,record)===true?clone(record):null}catch{return null}
}

export function createLegacyRequiredCampaignVerifier({compileDraft,evaluateObjective,validateLegacyArchive,validateRequiredTrophy,validateContractEvent,weaponClass}={}){
 if(typeof compileDraft!=="function"||typeof evaluateObjective!=="function"||
    typeof validateLegacyArchive!=="function"||typeof validateRequiredTrophy!=="function"||
    typeof validateContractEvent!=="function"||typeof weaponClass!=="function")return null;
 const drafts=legacyCampaignDrafts(compileDraft),slots=drafts.map(d=>legacySlots[d.definition.id]);
 const order=drafts.flatMap((d,i)=>d.definition.gates.flatMap(g=>[
  ...g.contracts.map(id=>({region:slots[i],kind:"contract",id,job:d.jobs.find(j=>j.id===id)})),
  {region:slots[i],kind:"trophy",id:g.trophy}
 ]));
 if(order.length!==360||new Set(order.map(s=>s.id)).size!==360||order.some(s=>s.kind==="contract"&&!s.job))return null;
 function contractProof(state,step,proof,seenSessions,seenAnimals){
  if(!keys(proof,["id","region","events"])||!text(proof.id)||proof.region!==step.region||
     seenSessions.has(proof.id)||!Array.isArray(proof.events)||!proof.events.length||proof.events.length>128)return false;
  const eventIds=new Set(),harvestIds=new Set();
  for(const event of proof.events){
   if(!plain(event)||!text(event.id)||eventIds.has(event.id)||event.sessionId!==proof.id||
      event.region!==step.region||!nat(event.site)||event.site>=6||!text(event.species)||
      !["harvest","sighting","shed","track","evidence"].includes(event.kind))return false;
   eventIds.add(event.id);
   if(event.kind==="evidence"? !text(event.evidenceId):!text(event.animalId))return false;
   if(validateContractEvent(state,step.job,event)!==true)return false;
   if(event.kind==="harvest"){
    if(event.protected===true||event.recovered!==true||!nat(event.weapon)||!nat(event.hits)||!event.hits||
       harvestIds.has(event.animalId)||seenAnimals.has(event.animalId)||
       !step.job.objective.requirements.some(r=>r.kind==="harvest"&&r.where.species===event.species)||
       (step.job.requiredClass&&weaponClass(state,event.weapon)!==step.job.requiredClass))return false;
    harvestIds.add(event.animalId);
   }
  }
  // Do not weaken exact original Ohio and Reserve semantics (any, age bounds,
  // antler points, camera-site counts, exact hits, distinct sites, etc.).
  const result=evaluateObjective(step.job.objective,proof);
  if(result?.complete!==true||result.failed!==false)return false;
  seenSessions.add(proof.id);for(const id of harvestIds)seenAnimals.add(id);
  return true;
 }
 function trophyProof(state,step,proof,seenAnimals){
  if(!keys(proof,["archive","record"])||!plain(proof.record))return false;
  const record=proof.record;
  if(proof.archive==="legacy-board"){
   const archived=exactLegacyBoardRecord(state,step.id,validateLegacyArchive);
   if(!archived||!same(record,archived))return false;
   const id=record.genes?.seed;
   if(id!==undefined){if(!text(id)||seenAnimals.has(id))return false;seenAnimals.add(id)}
   return true;
  }
  if(proof.archive!=="required-trophy"||record.requiredLegacyTrophy!==step.id||record.c!==step.region||
      !text(record.genes?.seed)||seenAnimals.has(record.genes.seed)||
      !Array.isArray(state.freeHunt.harvests)||validateRequiredTrophy(state,step,record)!==true)return false;
  const matches=state.freeHunt.harvests.filter(x=>x?.requiredLegacyTrophy===step.id);
  if(matches.length!==1||!same(record,matches[0]))return false;
  seenAnimals.add(record.genes.seed);return true;
 }
 function inspect(state){
  if(!stateShape(state))return null;
  const raw=state.v4RequiredLegacy;
  // Old files have no evidence-carrying receipts. Keep the old ledgers and
  // entitlements, but never infer canonical completion from them.
  if(raw===undefined)return empty();
  if(!keys(raw,["version","receipts","completed"])||raw.version!==2||
     !Array.isArray(raw.receipts)||raw.receipts.length>360||!plain(raw.completed))return null;
  let receipts;try{receipts=clone(raw.receipts)}catch{return null}
  const completed={},sessions=new Set(),animals=new Set();
  try{
   for(const [i,r] of receipts.entries()){
    const step=order[i];
    if(!keys(r,["region","id","kind","proof"])||r.region!==step.region||r.id!==step.id||r.kind!==step.kind)return null;
    if(!(step.kind==="contract"?contractProof(state,step,r.proof,sessions,animals):trophyProof(state,step,r.proof,animals)))return null;
    completed[step.region]=(completed[step.region]??0)+1;
   }
  }catch{return null}
  if(!same(completed,raw.completed))return null;
  return {version:2,receipts,completed};
 }
 // For the shared launch gate; verifying the whole prefix prevents a later
 // region from being credited without all prior chapter gates.
 const verify=(state,slot)=>slots.includes(slot)&&inspect(state)?.completed[slot]===45;
 const next=state=>{const checked=inspect(state);if(!checked)return null;
  const step=order[checked.receipts.length];return step?{region:step.region,kind:step.kind,id:step.id}:null;};
 const proposeArchivedTrophy=state=>{
  const step=next(state);
  if(step?.kind!=="trophy")return null;
  const record=exactLegacyBoardRecord(state,step.id,validateLegacyArchive);
  if(!record)return null;
  const checked=inspect(state);
  // Return a candidate proof only; the runtime must persist its own accepted
  // receipt atomically. No reward or historical entitlement is modified.
  return {region:step.region,id:step.id,kind:"trophy",proof:{archive:"legacy-board",record},
   priorReceiptCount:checked.receipts.length};
 };
 return Object.freeze({verifyRequiredLegacyCampaign:verify,inspect,next,proposeArchivedTrophy});
}

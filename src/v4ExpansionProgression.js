// Candidate progression for appended regions. Independent of legacy save slots.
// The caller must supply verified legacy completion, reviewed runtime readiness,
// and a trusted persistence transaction. No routes are enabled by this module.
import {expansionDraft} from "./v4ExpansionCampaign.js";
const slots=Object.freeze(Array.from({length:12},(_,i)=>i+8));
const ordered=new Map(slots.map(slot=>[slot,expansionDraft(slot).definition.gates.flatMap(g=>[
 ...g.contracts.map(id=>Object.freeze({kind:"contract",id})),Object.freeze({kind:"trophy",id:g.trophy})
])]));
const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
const plain=o=>o!==null&&typeof o==="object"&&!Array.isArray(o)&&Object.getPrototypeOf(o)===Object.prototype;
const validCount=n=>Number.isSafeInteger(n)&&n>=0&&n<=45;

// Missing data is a legacy save, not a completed expansion. Only a
// contiguous prefix of regions and jobs can be represented.
export function readExpansionProgress(raw){
 if(raw===undefined)return {version:1,completed:{}};
 if(!plain(raw)||raw.version!==1||!plain(raw.completed)||
    Object.keys(raw).some(k=>k!=="version"&&k!=="completed"))return null;
 const completed={};
 if(Object.keys(raw.completed).some(k=>!slots.some(s=>String(s)===k)))return null;
 let previous=true;
 for(const slot of slots){
  const n=own(raw.completed,slot)?raw.completed[slot]:0;
  if(!validCount(n)||(!previous&&n!==0))return null;
  if(n)completed[slot]=n;
  previous=previous&&n===45;
 }
 return {version:1,completed};
}
export function expansionProgressAt(raw,slot){
 const state=readExpansionProgress(raw),jobs=ordered.get(slot);
 if(!state||!jobs)return null;
 const completed=state.completed[slot]??0;
 const done=jobs.slice(0,completed);
 return {contracts:done.filter(j=>j.kind==="contract").length,
  trophies:done.filter(j=>j.kind==="trophy").length,complete:completed===jobs.length,
  next:jobs[completed]?{...jobs[completed]}:null};
}
export function expansionRegionAccess(raw,slot,{legacyComplete,readySlots}={}){
 const state=readExpansionProgress(raw),index=slots.indexOf(slot);
 if(!state||index<0)return {available:false,reason:"unknown"};
 if(legacyComplete!==true)return {available:false,reason:"legacy"};
 if(!slots.slice(0,index).every(s=>state.completed[s]===45))return {available:false,reason:"previous"};
 if(!Array.isArray(readySlots)||!slots.slice(0,index+1).every(s=>readySlots.includes(s)))return {available:false,reason:"review"};
 return {available:true,reason:null};
}
// Strictly ordered; all prior regions must remain reviewed and complete.
// A readiness flag alone, or completing all contracts without the trophies,
// is never enough to unlock another region.
export function canLaunchExpansion(raw,slot,kind,id,{legacyComplete,readySlots}={}){
 const state=readExpansionProgress(raw),index=slots.indexOf(slot);
 if(!state||!expansionRegionAccess(state,slot,{legacyComplete,readySlots}).available)return false;
 const next=ordered.get(slot)[state.completed[slot]??0];
 return !!next&&next.kind===kind&&next.id===id;
}

// Only called by the canonical field/trophy settlement adapter, never from
// UI callbacks or save import. One-shot settlement is bound to a launch;
// reread state and readiness to avoid replay or stale unlocks. The supplied
// commit function must atomically persist the next state and return true
// only on success; reward integration remains the caller's responsibility.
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
     const result=finishVerified();
     if(result?.complete!==true||result.failed!==false)return false;
     // A callback may mutate state; do not overwrite newer progress.
     const current=readExpansionProgress(read());
     if(!current||JSON.stringify(current)!==JSON.stringify(before)||
        !canLaunchExpansion(current,slot,kind,id,access()))return false;
     const next={version:1,completed:{...current.completed,[slot]:(current.completed[slot]??0)+1}};
     return commit(next,current)===true;
    }
   });
  }
 });
}

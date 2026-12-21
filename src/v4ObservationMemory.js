// Retain only previously observed field information, not a live animal
// reference. Time is the active hunt clock; no offline or wall-clock updates.
export function observationMemory(holdSeconds=8){
 if(holdSeconds!==null&&(!Number.isFinite(holdSeconds)||holdSeconds<0))throw RangeError("Invalid hold duration");
 let last=null,pinned=false;
 const copy=p=>JSON.parse(JSON.stringify(p));
 const validTime=t=>Number.isFinite(t)&&t>=0;
 function current(now){
  if(!last||!validTime(now)||now<last.at)return null;
  if(!pinned&&holdSeconds!==null&&now-last.at>holdSeconds){last=null;return null}
  return {identity:last.identity,profile:copy(last.profile),observedAt:last.at,pinned,live:false};
 }
 return {
  // Call only with a completed, visible scan. Partial identification,
  // lost line of sight or hidden traits must not refresh the timer.
  observe(identity,profile,now){
   if(!validTime(now)||typeof identity!=="string"||!identity||!profile||typeof profile!=="object")return null;
   if(last&&now<last.at)return null;
   if(pinned&&last?.identity!==identity)return current(now);
   last={identity,profile:copy(profile),at:now};
   return {...current(now),live:true};
  },
  recall:current,
  pin(now){
   if(!current(now))return false;
   pinned=true;return true;
  },
  unpin(now){
   pinned=false;return current(now);
  },
  clear(){last=null;pinned=false}
 };
}

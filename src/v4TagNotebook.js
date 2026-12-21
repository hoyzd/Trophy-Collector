import {huntingYear,tagPreview} from "./v4HuntingTags.js";

// Reuse existing resident studies rather than creating a second saved history.
const nat=n=>Number.isSafeInteger(n)&&n>=0;
const id=s=>typeof s==="string"&&/^[a-f0-9]{32}$/.test(s);
const pair=v=>Array.isArray(v)&&v.length===2&&v.every(n=>Number.isSafeInteger(n)&&n>=0)&&v[0]<=v[1];
const quarter=t=>Math.floor((t+1)/3);
const band=v=>({low:v[0],high:v[1]});
const stages=["Hard","Velvet","Polishing","Shed","None"];
export function notebookTagHistory(resident,tick){
 if(!nat(tick)||!id(resident?.seed)||resident.sex!=="Male"||!nat(resident.born)||resident.born>tick)return [];
 const log=resident.studies;
 if(!Array.isArray(log)||log.length>12)return [];
 const years=new Map();
 let last=-1;
 for(const v of log){
  if(!nat(v?.tick)||v.tick<resident.born||v.tick>tick||quarter(v.tick)<=last||
     !pair(v.age)||v.age[1]>40||!stages.includes(v.stage)||
     (v.rack!==undefined&&!pair(v.rack)))return [];
  last=quarter(v.tick);
  if(v.stage!=="Hard"||!v.rack)continue;
  const season=huntingYear(v.tick);
  // Latest complete hard-rack observation wins; never cherry-pick a low estimate.
  years.set(season,{identity:resident.seed,species:"Whitetail",sex:"Male",
   season,stage:"Hard",observed:true,ageYears:band(v.age),rackInches:band(v.rack)});
 }
 return [...years.values()];
}
export function residentTagPreview(observation,resident,harvests,tick){
 const history=resident&&observation&&resident.seed===observation.identity&&resident.sex===observation.sex?
  notebookTagHistory(resident,tick):[];
 return tagPreview(observation,history,harvests,tick);
}

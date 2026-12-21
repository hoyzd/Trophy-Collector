import {validStudies} from "./v4HerdManagement.js";
import {huntingYear,tagPreview} from "./v4HuntingTags.js";

// Reuse existing resident studies rather than creating a second saved history.
const nat=n=>Number.isSafeInteger(n)&&n>=0;
const id=s=>typeof s==="string"&&/^[a-f0-9]{32}$/.test(s);
const band=v=>({low:v[0],high:v[1]});
export function notebookTagHistory(resident,tick){
 // Founders predate the simulation epoch. Birth dates may be negative,
 // but field studies must have taken place on the actual game clock.
 if(!nat(tick)||!id(resident?.seed)||resident.sex!=="Male"||
    !Number.isSafeInteger(resident.born)||resident.born>tick||
    !resident.studies||!validStudies(resident,tick))return [];
 const years=new Map();
 for(const v of resident.studies){
  if(!nat(v.tick))return [];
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

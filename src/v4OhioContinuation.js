import {ohioChapters} from "./v4OhioCampaign.js";
import {ohioContinuationBriefings} from "./v4OhioBriefings.js";
import {missionCapability} from "./v4MissionCapability.js";
// Keep the opening IDs already used by Codex. Do not rewrite earned receipts
// to the older foundation draft's differently named opening objectives.
export const canonicalOhioOpeningIds=Object.freeze([
 "ohio.margin","ohio.creek","ohio.table","ohio.tally","ohio.orchard","ohio.skyline","ohio.spurs","ohio.last-row"
]);
const text=x=>typeof x==="string"&&x.length>0;
const natural=x=>Number.isSafeInteger(x)&&x>=0;
export function assembleOhioContinuation(opening){
 if(!Array.isArray(opening)||opening.length!==8||!Array.from(opening).every((job,i)=>
   job?.id===canonicalOhioOpeningIds[i]&&job.regionId==="ohio"&&job.region===7&&
   natural(job.reward)&&natural(job.xp)&&Array.isArray(job.objective?.requirements)&&job.objective.requirements.length))return null;
 const chapters=[{title:"Ruth's field book",trophyId:"ohio.copper-king",contracts:[...opening]}];
 for(const chapter of ohioChapters.slice(1)){
  const contracts=chapter.contracts.map(job=>{
   const b=ohioContinuationBriefings[job.id];
   if(!b||!text(job.description)||!text(job.title))return null;
   return {...job,...b,guide:job.guide==="Mara Bell"?1:0,task:job.description,regionId:"ohio",region:7,
    survey:!job.objective.requirements.some(r=>r.kind==="harvest")};
  });
  if(contracts.some(x=>!x))return null;
  chapters.push({...chapter,contracts});
 }
 const catalog=chapters.flatMap(c=>c.contracts);
 if(catalog.length!==40||new Set(catalog.map(j=>j.id)).size!==40)return null;
 const definition={id:"ohio",gates:chapters.map(c=>({contracts:c.contracts.map(j=>j.id),trophy:c.trophyId}))};
 return {chapters,catalog,definition};
}
// A verified prefix is the only catalog eligible for exposure. The complete
// authored definition remains available to integration tests, not the live atlas.
// The production staged-gate engine must still enforce player progression.
export function readyOhioPrefix(assembled,capabilities,verifiedTrophies){
 if(!assembled||!Array.isArray(assembled.chapters)||assembled.chapters.length!==5||
    !capabilities||!verifiedTrophies)return null;
 const chapters=assembled.chapters.map(chapter=>{
  const contracts=chapter.contracts.map(job=>({id:job.id,...missionCapability(job,capabilities)}));
  return {trophyId:chapter.trophyId,contracts,ready:verifiedTrophies[chapter.trophyId]===true&&contracts.every(c=>c.ready===true)};
 });
 let prefix=0;
 while(prefix<chapters.length&&chapters[prefix].ready)prefix++;
 const gates=assembled.definition.gates.slice(0,prefix);
 return {chapters,verifiedChapters:prefix,definition:prefix?{id:"ohio",...(prefix<5?{staged:true}:{}),gates}:null,
  catalog:assembled.chapters.slice(0,prefix).flatMap(c=>c.contracts)};
}

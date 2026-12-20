// A catalog can be authored before its event hooks exist. Never advertise
// an objective until a real controller emits the required verified fields.
const fieldFor={minAge:"age",maxAge:"age",minPoints:"points",minScore:"score",minWeightKg:"weightKg",
 minDistanceM:"distanceM",maxDistanceM:"distanceM",minCameraSites:"cameraSites",maxHits:"hits",hits:"hits",
 minHour:"hour",maxHour:"hour",sites:"site"};
export function missionCapability(mission,capabilities){
 if(!mission?.objective||!Array.isArray(mission.objective.requirements)||!mission.objective.requirements.length||
    !capabilities||typeof capabilities!=="object")return null;
 const missing=[];
 const checks=mission.objective.requirements.map((r,i)=>{
  const support=capabilities[r.kind];
  const need=new Set(Object.keys(r.where??{}).map(k=>fieldFor[k]??k));
  if(r.distinctBy)need.add(r.distinctBy);
  const fields=Array.isArray(support?.fields)?support.fields:[];
  const absent=[...need].filter(f=>!fields.includes(f));
  if(support?.verified!==true)absent.unshift("event-hook");
  if(absent.length)missing.push({index:i,kind:r.kind,fields:absent});
  return !absent.length;
 });
 const protection=!(mission.objective.protect?.length)||capabilities.protectedSurvey===true;
 return {ready:protection&&(mission.objective.any===true?checks.some(Boolean):checks.every(Boolean)),
  alternativesReady:checks.every(Boolean),protection,missing};
}

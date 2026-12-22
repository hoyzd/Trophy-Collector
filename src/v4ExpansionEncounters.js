// Select actual eligible residents without changing age, sex, DNA or score.
export function remainingEncounterRules(requirements,progress){
 if(!Array.isArray(requirements))return [];
 return requirements.filter((r,i)=>["sighting","harvest","track"].includes(r.kind)&&
   (progress?.progress?.[i]?.count??0)<r.count);
}
export function qualifiesResident(record,tick,where){
 if(!record||!Number.isSafeInteger(tick)||!where)return false;
 if(where.sex!==undefined&&record.sex!==where.sex)return false;
 if(where.minAge!==undefined&&(!Number.isSafeInteger(record.born)||(tick-record.born)/12<where.minAge))return false;
 return true;
}
export function entryRangeAllowed(x,z,observer,where){
 const range=Math.hypot(x-observer.x,z-observer.z);
 // Leave room for natural travel and the difference between body center
 // and the contact surface. Final proof still uses the actual ray range.
 return (where.minDistanceM===undefined||range>=where.minDistanceM+2)&&
  (where.maxDistanceM===undefined||range<=Math.max(0,where.maxDistanceM-2));
}
export function selectOutstandingRule(requirements,progress,attempt){
 const pending=remainingEncounterRules(requirements,progress);
 return pending.length?pending[Math.max(0,attempt)%pending.length]:null;
}

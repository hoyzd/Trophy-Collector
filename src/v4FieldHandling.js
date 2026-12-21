import {alder,bastion} from "./specialists.js";

// Fictional weapon categories for the current game catalog. Timber Repeater
// and Marsh 12 keep their existing follow-up aiming behavior.
export function boltActionScopeExit(gun){
  return Number.isSafeInteger(gun)&&((gun>=0&&gun<=4)||gun===alder||gun===bastion);
}
export function scopeBlocked(gun,{reload=0,cool=0}={}){
  return reload>0||(cool>0&&boltActionScopeExit(gun));
}
// Prefer the simulation's integer age in months when available. Otherwise
// expose the precise stored age without inventing extra decimal precision.
export function exactAgeLabel(ageYears,ageMonths){
  if(Number.isSafeInteger(ageMonths)&&ageMonths>=0){
    const years=Math.floor(ageMonths/12),months=ageMonths%12;
    if(!years)return months+" mo";
    return years+" yr"+(months?" "+months+" mo":"");
  }
  return typeof ageYears==="number"&&Number.isFinite(ageYears)&&ageYears>=0?ageYears+" yr":"";
}

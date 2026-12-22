import {regionId} from "./v4RegionSlots.js";
// Keep the saved global clock untouched. The shifted biological month
// drives local seasonal expression rather than changing any resident age.
const southern=new Set(["australian-outback","new-zealand"]);
export const seasonalOffset=slot=>southern.has(regionId(slot))?6:0;
export function localCalendar(tick,slot){
 if(!Number.isSafeInteger(tick)||tick<0)return null;
 const local=tick+seasonalOffset(slot);
 return {tick,localTick:local,month:local%12,year:Math.floor(local/12),rackYear:Math.floor((local-3)/12)};
}
export function localMonth(month,slot){return ((month+seasonalOffset(slot))%12+12)%12;}

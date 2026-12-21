// Append-only region slots; planned expansion slots do not confer access.
// Legacy save slots 0–7 never move. Keep this independent of the campaign order.
export const regionIds=Object.freeze(["serengeti","rift-valley","okavango","kalahari","west-congo","east-congo","reserve","ohio","colorado","florida","brazil","canada","texas","alaska","australian-outback","montana","siberia","louisiana","new-zealand","himalayas"]);
export const regionSlot=id=>regionIds.indexOf(id);
export const regionId=slot=>Number.isSafeInteger(slot)&&slot>=0?regionIds[slot]??null:null;
export const isRegionSlot=slot=>regionId(slot)!==null;
export const isVisitorSlot=slot=>isRegionSlot(slot)&&slot!==7;
export function regionKey(key){
 if(typeof key!=="string"||!/^(0|[1-9][0-9]*)$/.test(key))return null;
 const slot=Number(key);
 return isRegionSlot(slot)?slot:null;
}

import {matches,fieldSupplies,scopeFits,selectedScope} from "./supplies.js";
import {expansionSiteForSlot} from "./v4ExpansionTerrain.js";
// Regional field fitment uses actual staged habitat configuration. Weapon
// compatibility stays owned by the existing Phase 6 catalog, never inferred
// from real-world equipment or substituted with another class.
export function expansionGearMatches(item,region,site,spec){
 const field=expansionSiteForSlot(region,site);
 if(!field||!item||!spec)return false;
 const wooded=field.treeCount>=20&&field.treeHeight>=4;
 switch(item.base){
  case "stand":return wooded;
  case "brush":return field.brushDensity>=.35||field.treeCount<20;
  case "forest":return wooded;
  case "scope":case "tripod":case "range":return true;
  default:return matches(item,region,spec);
 }
}
export function expansionGearOptions(account,region,site,gun,roster){
 if(!account?.gear?.[gun]||!Array.isArray(roster)||!roster.length)return [];
 const items=fieldSupplies.filter(i=>account.stock?.[i.id]&&roster.some(s=>expansionGearMatches(i,region,site,s))&&
   (i.slot!=="scope"||scopeFits(gun,i.id)));
 const selected=selectedScope(account,gun);
 return [...new Set(items.map(i=>i.slot))].map(slot=>({slot,items:items.filter(i=>i.slot===slot),
  selected:slot==="scope"&&items.some(i=>i.id===selected)?selected:""}));
}

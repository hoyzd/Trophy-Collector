import {expansionSiteForSlot} from "./v4ExpansionTerrain.js";
import {isRegionSlot} from "./v4RegionSlots.js";
export function validHarvestRegion(report,rosters,species){
 const c=report?.c;
 if(!isRegionSlot(c)||!species[report.id])return false;
 if(c<8)return true;
 return !!expansionSiteForSlot(c,report.site)&&rosters[c]?.includes(species[report.id])===true;
}
export function expansionHarvestSite(h){
 return h?.c>=8&&h.expansionField&&expansionSiteForSlot(h.c,h.expansionField.site)?.id===h.expansionField.id?{site:h.expansionField.site}:{};
}

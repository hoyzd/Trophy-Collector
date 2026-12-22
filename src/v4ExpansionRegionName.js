import {expansionCatalog} from "./v4ExpansionCampaignData.js";
import {regionId} from "./v4RegionSlots.js";
export function expansionRegionName(slot){return expansionCatalog.find(r=>r.id===regionId(slot))?.name??null;}
export function fieldRegionName(slot,legacy=[]){return legacy[slot]??expansionRegionName(slot)??"Unknown region";}

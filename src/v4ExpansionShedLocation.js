import {expansionPreferredSites,expansionResidentAvailable,expansionSiteWildlifeWeight} from "./v4ExpansionEcology.js";
import {expansionSiteForSlot,expansionWater} from "./v4ExpansionTerrain.js";
import {randomStream} from "./dna.js";
// Natural sheds belong to the individual, region, site and shedding year.
// This deterministic placement does not generate antlers or change genetics.
export function expansionShedLocation(region,spec,resident,season,side){
 if(!Number.isSafeInteger(region)||region<8||!resident||!Number.isSafeInteger(season)||season<0||
 ![-1,1].includes(side)||typeof resident.seed!=="string")return null;
 const rng=randomStream(resident.seed+"/shed-site/"+season);
 const allowed=expansionPreferredSites(region,spec).filter(site=>expansionResidentAvailable(region,spec,resident,site));
 if(!allowed.length)return null;
 const site=allowed[Math.floor(rng()*allowed.length)],field=expansionSiteForSlot(region,site);
 if(!field)return null;
 const x0=(rng()-.5)*Math.min(field.half,20),z0=-9-rng()*12;
 for(let n=0;n<8;n++){
  const x=x0+side*(1+n*1.1),z=z0+n*1.8;
  if(z<=-5&&!expansionWater(field,x,z))return {c:region,site,x,z};
 }
 return {c:region,site,x:x0+side,z:-8};
}
export function acceptsRegionalShed(item,region,site){
 return !!item&&item.c===region&&item.site===site&&region>=8&&!!expansionSiteForSlot(region,site)&&expansionSiteWildlifeWeight(region,item.species,site)>0;
}

// Retain the established 32-item legacy limit and give each expansion
// region its own bounded natural shed cache instead of evicting other maps.
export function retainGroundSheds(items){
 const buckets=new Map();
 for(const item of items){const key=item.c>=8?item.c:"legacy";if(!buckets.has(key))buckets.set(key,[]);buckets.get(key).push(item);}
 const kept=new Set([...buckets.values()].flatMap(rows=>rows.slice(-32)));
 return items.filter(item=>kept.has(item));
}
export function validGroundShedCapacity(items){
 if(!Array.isArray(items)||items.length>32*13||items.some(x=>!x||typeof x!=="object"||Array.isArray(x)))return false;
 return retainGroundSheds(items).length===items.length;
}

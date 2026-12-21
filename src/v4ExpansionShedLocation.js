import {expansionSiteForSlot,expansionWater} from "./v4ExpansionTerrain.js";
import {randomStream} from "./dna.js";
// Natural sheds belong to the individual, region, site and shedding year.
// This deterministic placement does not generate antlers or change genetics.
export function expansionShedLocation(region,resident,season,side){
 if(!Number.isSafeInteger(region)||region<8||!resident||!Number.isSafeInteger(season)||season<0||
 ![-1,1].includes(side)||typeof resident.seed!=="string")return null;
 const rng=randomStream(resident.seed+"/shed-site/"+season);
 const site=Math.floor(rng()*6),field=expansionSiteForSlot(region,site);
 if(!field)return null;
 const x0=(rng()-.5)*Math.min(field.half,20),z0=-9-rng()*12;
 for(let n=0;n<8;n++){
  const x=x0+side*(1+n*1.1),z=z0+n*1.8;
  if(z<=-5&&!expansionWater(field,x,z))return {c:region,site,x,z};
 }
 return {c:region,site,x:x0+side,z:-8};
}
export function acceptsRegionalShed(item,region,site){
 return !!item&&item.c===region&&item.site===site&&region>=8&&!!expansionSiteForSlot(region,site);
}

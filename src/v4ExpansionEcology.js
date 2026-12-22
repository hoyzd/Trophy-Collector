import {regionId} from "./v4RegionSlots.js";
// Habitat eligibility is configuration only: the existing visitor and
// population systems handle real residents, pressure, behavior and growth.
// These fictional game-site groups are broad geographic compositions,
// not real-world hunting guidance. Site IDs match the staged region catalog.
// First two sites per species have higher encounter preference.
const siteRanges={
 colorado:{"Elk":[2,3,0,1],"Mule deer":[0,3,2,4],"Bighorn sheep":[1,4,5],"Mountain lion":[3,4,0,1],"Black bear":[3,0,2,4],"Pronghorn":[2,4],"Mountain goat":[5,1],"Coyote":[4,3,2,0],"Dusky grouse":[3,0],"Snowshoe hare":[5,3,0],"Marmot":[1,2,5]},
 florida:{"Green iguana":[0,5,4],"Burmese python":[2,5,1,4],"American alligator":[4,0,1,2,5],"Feral hog":[2,3,1],"Whitetail":[3,2,1],"Osceola turkey":[3,1],"Bobcat":[1,3,2],"Raccoon":[4,1,3,5],"Coyote":[1,3,2],"Mottled duck":[5,0,2,4],"Nine-banded armadillo":[3,1]},
 brazil:{"Jaguar":[0,5,1,3],"Green anaconda":[1,3,2],"Capybara":[2,3,1,4],"Lowland tapir":[0,5,1],"Caiman":[2,3,1],"Brocket deer":[0,1,5],"Collared peccary":[0,4,5],"Agouti":[4,0],"Paca":[4,0,1],"Giant anteater":[4,2,5],"Capuchin monkey":[0,1,5]},
 canada:{"Grizzly":[3,4,0,5],"Caribou":[2,4,0,1,3,5],"Gray wolf":[3,4,5,1],"Moose":[0,2,1,3],"Black bear":[0,1,5],"Canada lynx":[1,5,2],"Snowshoe hare":[1,2,5],"Ruffed grouse":[0,1,5],"Beaver":[0,2,3],"Red fox":[3,5,2,4],"Wolverine":[4,1,5]},
 texas:{"Feral hog":[1,4,0,2,5],"Axis deer":[0,3,5,2],"Whitetail":[3,2,4,5,0],"Collared peccary":[0,4,5],"Rio Grande turkey":[3,2,0],"Coyote":[4,5,0,1],"Mourning dove":[1,2,0],"Bobwhite":[0,1,5],"Black-tailed jackrabbit":[0,4,5],"Raccoon":[2,3,4],"Bobcat":[3,4,5]},
 // Sites 0 and 5 represent the Kodiak archipelago; the four others mainland.
 alaska:{"Kodiak bear":[0,5],"Moose":[1,4,2],"Dall sheep":[3,2],"Caribou":[2,3],"Gray wolf":[2,3,1,4],"Red fox":[5,0,2,1,4],"Wolverine":[3,4,1,2],"Willow ptarmigan":[1,2,3,5],"Snowshoe hare":[1,4,0,5],"Black bear":[4,1]},
 "australian-outback":{"Red kangaroo":[4,1,0,2],"Feral camel":[0,1,4,5],"Dingo":[5,0,2,3],"Feral goat":[3,2,4],"Emu":[0,4,1,2],"Feral pig":[5,1],"European rabbit":[0,1,2,5],"Red fox":[1,2,5],"Feral cat":[2,5,3],"Corella":[1,2,5]},
 montana:{"Grizzly":[3,5,0],"Elk":[1,2,3,5,0],"Mule deer":[0,5,1,3],"Gray wolf":[0,3,2,5],"Mountain goat":[4,2],"Bighorn sheep":[4,2,3],"Pronghorn":[1,2,5],"Black bear":[0,3,5],"Coyote":[5,1,2,3],"Dusky grouse":[0,3],"Snowshoe hare":[0,3,4]},
 siberia:{"Brown bear":[3,2,0],"Sable":[0,5,1],"Moose":[1,2,0,5],"Eurasian lynx":[3,5,0],"Siberian musk deer":[0,1,5],"Wild boar":[3,4,0],"Gray wolf":[0,2,4,5],"Wolverine":[5,0,2],"Capercaillie":[0,3,5],"Mountain hare":[0,1,4,5]},
 louisiana:{"American alligator":[0,3,1,4],"Nutria":[2,5,0,3,4],"Feral hog":[2,4,5],"Bobcat":[4,2,5],"Wood duck":[0,1,4],"Mallard":[1,5,3],"Blue-winged teal":[1,3,5],"Raccoon":[3,4,0,2],"Whitetail":[4,5,2],"Swamp rabbit":[3,4,0],"Mottled duck":[3,1,5]},
 // Beech gully and fern saddle represent North Island ranges. Tahr/chamois
 // use South Island viewpoints. Shared species retain stable island residency.
 "new-zealand":{"Red deer":[0,1,4,5],"Himalayan tahr":[2,3,0],"Chamois":[2,3,4],"Fallow deer":[0,1,5,4],"Feral goat":[0,3,5],"Feral pig":[1,5,4],"Sika deer":[1,5],"European rabbit":[4,0,5],"Brushtail possum":[1,4,5,0],"Canada goose":[2,4,0]},
 himalayas:{"Snow leopard":[2,5,1],"Blue sheep":[2,3,1,5],"Wild yak":[1,5],"Himalayan ibex":[1,2,5,3],"Musk deer":[0],"Himalayan tahr":[2,3,5,0],"Tibetan wolf":[1,5,3],"Himalayan marmot":[3,4,2],"Himalayan monal":[0,4],"Pika":[4,1,3]}
};
for(const rows of Object.values(siteRanges)){for(const sites of Object.values(rows))Object.freeze(sites);Object.freeze(rows)}Object.freeze(siteRanges);
const groups=Object.freeze({
 alaska:Object.freeze([Object.freeze([0,5]),Object.freeze([1,2,3,4])]),
 "new-zealand":Object.freeze([Object.freeze([1,5]),Object.freeze([0,2,3,4])])
});
const stableId=region=>typeof region==="number"?regionId(region):region;
const stableName=spec=>{const name=typeof spec==="string"?spec:spec?.name;return name==="Mule"?"Mule deer":name;};
function sitesFor(region,spec){const rows=siteRanges[stableId(region)],name=stableName(spec);return rows&&Object.hasOwn(rows,name)?rows[name]:null;}
export function expansionSiteWildlifeWeight(region,spec,site){
 const sites=sitesFor(region,spec);
 if(!sites||!Number.isSafeInteger(site))return 0;
 const rank=sites.indexOf(site);return rank<0?0:rank<2?3:1;
}
export function expansionPreferredSites(region,spec){return [...(sitesFor(region,spec)??[])];}
// home persists in the shared population record and is inherited through
// the mother. Never reroll identities merely because the viewpoint changes.
export function expansionResidentPartition(region,spec,resident){
 const id=stableId(region),sites=sitesFor(region,spec),partitions=groups[id];
 if(!sites?.length)return null;
 if(!partitions)return 0;
 const choices=partitions.map((set,index)=>set.some(s=>sites.includes(s))?index:-1).filter(i=>i>=0);
 if(!choices.length||!Number.isFinite(resident?.home))return null;
 return choices[Math.abs(Math.floor(resident.home))%choices.length];
}
export function expansionResidentAvailable(region,spec,resident,site){
 if(!expansionSiteWildlifeWeight(region,spec,site))return false;
 const partition=expansionResidentPartition(region,spec,resident),partitions=groups[stableId(region)];
 return partition!==null&&(!partitions||partitions[partition].includes(site));
}
// Weighted ordering without creating or cloning a resident; callers keep
// their actual registered species objects and use visitor() for selection.
export function expansionEncounterOrder(region,site,registered,random=Math.random){
 const choices=registered.map(spec=>({spec,weight:expansionSiteWildlifeWeight(region,spec,site)})).filter(row=>row.weight>0);
 const ordered=[];
 while(choices.length){
  let roll=Math.max(0,Math.min(.999999999,random()))*choices.reduce((n,row)=>n+row.weight,0);
  let i=choices.findIndex(row=>(roll-=row.weight)<0);
  if(i<0)i=choices.length-1;
  ordered.push(choices.splice(i,1)[0].spec);
 }
 return ordered;
}

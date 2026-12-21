import {expansionCatalog} from "./v4ExpansionCampaignData.js";
import {regionSlot} from "./v4RegionSlots.js";
// Stable labels may differ from the canonical species spelling, but no
// different animal is ever accepted as a substitute.
export const canonicalExpansionSpecies=label=>label==="Mule deer"?"Mule":label;
export function expansionRegionRosters(species,traits){
 const index=new Map();
 for(const spec of species){if(index.has(spec.name))index.set(spec.name,null);else index.set(spec.name,spec);}
 const rosters=[];
 for(const region of expansionCatalog){
  const members=region.species.map(label=>index.get(canonicalExpansionSpecies(label)));
  // Unfinished regions have no registered population. Preserve their slot
  // instead of inserting partial rosters that would invalidate future saves.
  rosters[regionSlot(region.id)]=members.every(s=>s&&Object.hasOwn(traits,s.name))&&new Set(members).size===members.length?members:[];
 }
 return rosters;
}

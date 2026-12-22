import {expansionCatalog} from "./v4ExpansionCampaignData.js";
import {regionSlot} from "./v4RegionSlots.js";
import {expansionDraft} from "./v4ExpansionDrafts.js";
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

// The canonical runtime roster is append-only and is never populated from
// player save fields, partial drafts, or unreviewed candidate model rows.
export function registeredExpansionRosters(registry,species,traits){
 const candidates=expansionRegionRosters(species,traits),registered=[];
 if(!(registry instanceof Map))return registered;
 for(const r of expansionCatalog){
  const slot=regionSlot(r.id),runtime=registry.get(slot),roster=candidates[slot],draft=expansionDraft(slot);
  const tested=(records,id)=>records?.[id]?.buildId===runtime?.buildId&&records[id].passed===true&&typeof records[id].testRef==="string"&&records[id].testRef.length>0;
  if(!runtime||runtime.region!==slot||runtime.regionId!==r.id||typeof runtime.buildId!=="string"||!runtime.buildId||
    !roster?.length||Array.from({length:6},(_,i)=>runtime.sites?.[i]).some((site,i)=>site!==i)||roster.length!==r.species.length||
    r.species.some(label=>runtime.species?.[label]!==canonicalExpansionSpecies(label)||!tested(runtime.speciesEvidence,canonicalExpansionSpecies(label)))||
    !Array.isArray(runtime.verifiedContracts)||new Set(runtime.verifiedContracts).size!==40||draft.jobs.some(j=>!runtime.verifiedContracts.includes(j.id)||!tested(runtime.contractEvidence,j.id))||
    !Array.isArray(runtime.verifiedTrophies)||new Set(runtime.verifiedTrophies).size!==5||draft.definition.gates.some(g=>!runtime.verifiedTrophies.includes(g.trophy)||!tested(runtime.trophyEvidence,g.trophy))||
    !["save-compatibility","touch-layout","offline-reload","all-route-locks","starter-gear-path","unseeded-campaign","site-navigation","wildlife-persistence","genetics-scoring","animation-review","harvest-replay","population-performance"].every(k=>tested(runtime.regionEvidence,k)))break;
  registered.push(roster);
 }
 return registered;
}

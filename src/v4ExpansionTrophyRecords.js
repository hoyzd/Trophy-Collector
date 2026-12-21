import {canonicalExpansionSpecies} from "./v4ExpansionRoster.js";
import {expansionCatalog} from "./v4ExpansionCampaignData.js";
import {regionId,regionSlot} from "./v4RegionSlots.js";
import {expansionSiteForSlot} from "./v4ExpansionTerrain.js";
export function validExpansionTrophyRecords(account,species){
 const rows=account.harvests.filter(r=>r.expansionTrophy!==undefined),ids=new Set(),seeds=new Set();
 for(const r of rows){
  const region=expansionCatalog.find(x=>x.id===regionId(r.c));
  const index=region?.chapters.findIndex(ch=>ch.trophy.id===r.expansionTrophy)??-1;
  if(index<0||r.c<8||ids.has(r.expansionTrophy)||seeds.has(r.genes?.seed)||
   !expansionSiteForSlot(r.c,r.site)||!r.bodyVersion||!r.impacts?.length||r.legend!==undefined||
   (account.expansionProgress?.completed?.[r.c]??0)<(index+1)*9)return false;
  const label=region.chapters[index].trophy.species;
  if(species[r.id]?.name!==canonicalExpansionSpecies(label))return false;
  ids.add(r.expansionTrophy);seeds.add(r.genes.seed);
 }
 // Every crossed trophy gate must retain its actual receipt, not just a count.
 for(const region of expansionCatalog){
  const slot=regionSlot(region.id),count=account.expansionProgress?.completed?.[slot]??0;
  if(region.chapters.some((ch,i)=>count>=(i+1)*9&&!ids.has(ch.trophy.id)))return false;
 }
 return true;
}

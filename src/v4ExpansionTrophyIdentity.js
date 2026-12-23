import {expansionCatalog} from "./v4ExpansionCampaignData.js";
import {canonicalExpansionSpecies} from "./v4ExpansionRoster.js";
import {expansionSiteForSlot} from "./v4ExpansionTerrain.js";
import {expansionSiteWildlifeWeight} from "./v4ExpansionEcology.js";
import {validGenes} from "./genetics.js";
const nat=n=>Number.isSafeInteger(n)&&n>=0;
export const validEncounterVersion=v=>typeof v==="string"&&/^[a-z0-9-]{1,48}$/.test(v);
export const validTrophyClass=v=>v===null||validEquipmentClass(v);
export const validEquipmentClass=v=>typeof v==="string"&&/^[a-z0-9-]{1,48}$/.test(v);
function canonical(v){
 if(Array.isArray(v))return v.map(canonical);
 if(v&&typeof v==="object")return Object.fromEntries(Object.keys(v).sort().map(k=>[k,canonical(v[k])]));
 return v;
}
export function sameArchivedData(a,b){
 try{return JSON.stringify(canonical(a))===JSON.stringify(canonical(b));}catch{return false;}
}
// The immutable authored encounter revision is the exact proof authority.
// A replacement model or expanded current weapon catalog does not rewrite an
// older paid trophy. Historical profile revisions are retained in build data.
export function validTrophyIdentity(profile,authored,region){
 return !!profile&&!!authored&&profile.id===authored.id&&profile.region===region&&region>=8&&
  profile.species===canonicalExpansionSpecies(authored.species)&&!!expansionSiteForSlot(region,profile.site)&&
  expansionSiteWildlifeWeight(region,profile.species,profile.site)>0&&
  validEncounterVersion(profile.revision)&&validTrophyClass(profile.requiredClass)&&profile.requiredClass===(authored.requiredClass??null)&&
  Array.isArray(profile.permittedModels)&&profile.permittedModels.length>0&&new Set(profile.permittedModels).size===profile.permittedModels.length&&profile.permittedModels.every(nat)&&
  typeof profile.bodyVersion==="string"&&profile.bodyVersion.length>0&&validGenes(profile.genes)&&profile.genes.version===2&&nat(profile.reward)&&nat(profile.xp);
}
export function matchingExpansionTrophyRevision(runtime,region,id,revision){
 if(!runtime||runtime.region!==region||!validEncounterVersion(revision))return null;
 const current=runtime.trophyProfiles?.[id],historic=runtime.trophyHistory?.[id];
 const candidates=[...(current?[current]:[]),...(Array.isArray(historic)?historic:[])].filter(p=>p?.revision===revision);
 return candidates.length===1?candidates[0]:null;
}
export function matchingTrophyIdentity(report,species,registry){
 if(!(registry instanceof Map)||!Array.isArray(species)||!report)return null;
 const runtime=registry.get(report.c),authored=expansionCatalog[report.c-8]?.chapters.find(ch=>ch.trophy.id===report.expansionTrophy)?.trophy;
 if(!runtime||!authored||runtime.region!==report.c||runtime.regionId!==expansionCatalog[report.c-8].id||
   !validEncounterVersion(report.encounterVersion))return null;
 const profile=matchingExpansionTrophyRevision(runtime,report.c,report.expansionTrophy,report.encounterVersion);
 if(!validTrophyIdentity(profile,authored,report.c)||profile.site!==report.site||
   species[report.id]?.name!==profile.species||profile.requiredClass!==report.requiredClass||
   !profile.permittedModels.includes(report.gun)||profile.bodyVersion!==report.bodyVersion||
   profile.reward!==report.reward||profile.xp!==report.xp||!sameArchivedData(profile.genes,report.genes))return null;
 return profile;
}

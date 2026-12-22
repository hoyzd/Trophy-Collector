import {expansionSiteForSlot,expansionWater} from "./v4ExpansionTerrain.js";
// Authored photographic/field-record artifacts only. Scripted interruptions
// have a separate proof path and must never be replaced with a static card.
export function bindEvidenceArtifact(raw,where,region){
 if(!raw||raw.kind!=="field-record"||raw.id!==where?.evidenceId||raw.species!==where?.species||
 raw.region!==region||raw.site!==where?.site||
 typeof raw.asset!=="string"||!/^src\/expansion\/evidence\/[a-z0-9-]+\.(webp|png|jpg)$/.test(raw.asset)||
 ![raw.x,raw.z,raw.width,raw.height].every(Number.isFinite)||raw.width<.2||raw.width>3||raw.height<.2||raw.height>3)return null;
 const site=expansionSiteForSlot(region,raw.site);
 if(!site||Math.abs(raw.x)>site.half-2||raw.z> -5||raw.z< -site.far||expansionWater(site,raw.x,raw.z))return null;
 return {kind:raw.kind,id:raw.id,species:raw.species,region,site:raw.site,asset:raw.asset,x:raw.x,z:raw.z,width:raw.width,height:raw.height};
}

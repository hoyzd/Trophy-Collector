// Explicit authored-site compatibility audit. Numeric mission sites are not
// the index of the independent Free Hunt viewpoint catalog. No launch grants.
import {legacyViewpoint,legacyViewpoints} from "./v4LegacyViewpoints.js";

const reserveRows=[
 ["Fallen timber","reserve.woodland-reserve","deadfall"],
 ["Hairpin cut","reserve.distant-timber-opening","hairpin"],
 ["Echo bowl","reserve.meadow-shoulder","bowl"],
 ["Willow thicket","reserve.woodland-crossing","willow"],
 ["High pass","reserve.pond-side-lane","pass"],
 ["Meadow spring","reserve.timber-edge","spring"]
];
const reserveSites=Object.freeze(reserveRows.map(([label,viewpointId,feature],site)=>Object.freeze({
 region:6,regionId:"reserve",site,label,viewpointId,feature,revision:"reserve-authored-landmark-1"
})));
export function reserveAuthoredSite(site,label){
 const value=Number.isInteger(site)&&site>=0&&site<reserveSites.length?reserveSites[site]:null;
 return value&&value.label===label?value:null;
}
// Explicit authored scenes by exact canonical label. Other terrain features
// require authored geometry or a specific exact generic candidate, never index.
const serengetiRows=[
 ["Dry wash","serengeti.grassland-shoulder","dry-wash"],
 ["Termite flats","serengeti.deep-plain-lookout","termite-flats"],
 ["Herd crossing","serengeti.western-grove-lane","herd-crossing"],
 ["River bank","serengeti.acacia-margin","river-bank"],
 ["Acacia ridge","serengeti.eastern-pan-bank","acacia-ridge"],
 ["Open savanna","serengeti.open-savanna","original-open"]
];
const serengetiSites=Object.freeze(serengetiRows.map(([label,viewpointId,feature],site)=>Object.freeze({
 region:0,regionId:"serengeti",site,label,viewpointId,feature,revision:"serengeti-authored-landmark-1"
})));
export function serengetiAuthoredSite(site,label){
 const value=Number.isInteger(site)&&site>=0&&site<serengetiSites.length?serengetiSites[site]:null;
 return value&&value.label===label?value:null;
}
const riftRows=[
 ["Dry pass","rift-valley.rocky-valley","dry-pass"],
 ["Thorn trees","rift-valley.talus-edge","thorn-trees"],
 ["Salt truck bend","rift-valley.rocky-shoulder","salt-truck-bend"],
 ["Lookout grove","rift-valley.western-valley-flank","lookout-grove"],
 ["Bus road","rift-valley.eastern-gully-view","bus-road"],
 ["Escarpment","rift-valley.upper-escarpment-lane","escarpment"]
];
const riftSites=Object.freeze(riftRows.map(([label,viewpointId,feature],site)=>Object.freeze({
 region:1,regionId:"rift-valley",site,label,viewpointId,feature,revision:"rift-authored-landmark-1"
})));
export function riftAuthoredSite(site,label){
 const value=Number.isInteger(site)&&site>=0&&site<riftSites.length?riftSites[site]:null;
 return value?.label===label?value:null;
}
const okavangoRows=[
 ["Ferry landing","okavango.outer-reed-edge","ferry-landing"],
 ["Reed island","okavango.floodplain-shoulder","reed-island"],
 ["Floodplain","okavango.floodplain","original-floodplain"],
 ["Papyrus channel","okavango.western-bank-lane","papyrus-channel"],
 ["Termite island","okavango.eastern-water-approach","termite-island"],
 ["Elephant path","okavango.back-floodplain","elephant-path"]
];
const okavangoSites=Object.freeze(okavangoRows.map(([label,viewpointId,feature],site)=>Object.freeze({
 region:2,regionId:"okavango",site,label,viewpointId,feature,revision:"okavango-authored-landmark-1"
})));
export function okavangoAuthoredSite(site,label){
 const value=Number.isInteger(site)&&site>=0&&site<okavangoSites.length?okavangoSites[site]:null;
 return value?.label===label?value:null;
}
const kalahariRows=[
 ["Salt pan","kalahari.dry-scrub","salt-pan"],
 ["Dune crest","kalahari.sand-shoulder","dune-crest"],
 ["Thorn fence","kalahari.thorn-margin","thorn-fence"],
 ["Dry wash","kalahari.dry-pan-edge","dry-wash"],
 ["Waterhole","kalahari.scrub-saddle","waterhole"],
 ["Rock outcrop","kalahari.horizon-rise","rock-outcrop"]
];
const kalahariSites=Object.freeze(kalahariRows.map(([label,viewpointId,feature],site)=>Object.freeze({
 region:3,regionId:"kalahari",site,label,viewpointId,feature,revision:"kalahari-authored-landmark-1"
})));
export function kalahariAuthoredSite(site,label){
 const value=Number.isInteger(site)&&site>=0&&site<kalahariSites.length?kalahariSites[site]:null;
 return value?.label===label?value:null;
}
const congoRows=[
 [4,"west-congo",[
 ["Fruit trail","forest-edge","fruit-trail"],
 ["Salt lick","pool-fringe","salt-lick"],
 ["Logging fork","western-woodland-lane","logging-fork"],
 ["Cassava edge","hardwood-fringe","cassava-edge"],
 ["Canopy crossing","mixed-forest-lane","canopy-crossing"],
 ["Swamp trail","far-forest-opening","swamp-trail"]]],
 [5,"east-congo",[
 ["Reed crossing","forest-interior","reed-crossing"],
 ["Cassava patch","understory-edge","cassava-patch"],
 ["Vine thicket","eastern-canopy-break","vine-thicket"],
 ["Bridge approach","western-grove-gap","bridge-approach"],
 ["Forest terrace","closed-canopy-lane","forest-terrace"],
 ["Clinic trail","deep-forest-lane","clinic-trail"]]]
];
const congoSites=Object.freeze(congoRows.map(([region,regionId,rows])=>Object.freeze(rows.map(([label,key,feature],site)=>Object.freeze({
 region,regionId,site,label,viewpointId:regionId+"."+key,feature,revision:regionId+"-authored-landmark-1"
})))));
export function congoAuthoredSite(region,site,label){
 const list=congoSites[region-4],value=Number.isInteger(site)&&site>=0&&site<6?list?.[site]:null;
 return value?.label===label?value:null;
}
// Exact authored geometry identity for a persisted field recovery. Labels
// remain in the authored catalog; no alternate generic viewpoint index.
export function legacyAuthoredSiteIdentity(region,site){
 if(!Number.isSafeInteger(site)||site<0||site>=6)return null;
 const rows=[serengetiSites,riftSites,okavangoSites,kalahariSites,congoSites[0],congoSites[1],reserveSites];
 const row=rows[region]?.[site];return row&&legacyViewpoint(region,row.viewpointId)?row:null;
}
export function legacyAuthoredSiteCandidate(region,site,label){
 const row=region===6?reserveAuthoredSite(site,label):region===0?serengetiAuthoredSite(site,label):region===1?riftAuthoredSite(site,label):region===2?okavangoAuthoredSite(site,label):region===3?kalahariAuthoredSite(site,label):region===4||region===5?congoAuthoredSite(region,site,label):null;
 return row&&legacyViewpoint(region,row.viewpointId)?row:null;
}
export function auditLegacyAuthoredSites(authoredCatalog){
 // Exposes blockers to integration tooling; cannot mark any site reviewed.
 const list=Array.isArray(authoredCatalog)?authoredCatalog:[];
 const audit=[];
 for(let region=0;region<7;region++){
  const regionId=legacyViewpoints(region)[0].regionId;
  const matches=list.filter(r=>r?.id===regionId);
  const authored=matches.length===1&&Array.isArray(matches[0].sites)&&matches[0].sites.length===6&&
    matches[0].sites.every(s=>typeof s==="string"&&s.length>0)&&new Set(matches[0].sites).size===6?matches[0]:null;
  for(let site=0;site<6;site++){
   const label=authored?.sites[site]??null,candidate=legacyAuthoredSiteCandidate(region,site,label);
   audit.push({region,regionId,site,label,viewpointId:candidate?.viewpointId??null,feature:candidate?.feature??null,
    reviewed:false,available:false,blocker:!authored?"missing-canonical-site-catalog":!candidate?"missing-authored-site-geometry":
    "requires-rendered-feature-route-and-evidence-validation"});
  }
 }
 return audit;
}

import {legacyAuthoredSiteIdentity} from "./v4LegacyAuthoredSites.js";
import {randomStream} from "./dna.js";
// Candidate authored Reserve dry ground patches, not generic Free Hunt
// indices. Selected against the shared terrain, source obstacle geometry
// and actual composed default-view scene dry/ray review. Other cover routes
// and a full campaign still need review. Never retroactively relabel older sheds.
const patches=Object.freeze([
 [[0,-8],[-2,-8],[2,-8],[4,-8],[-6,-8]],
 [[.22,-65.68],[-1.75,-65.99],[-3.73,-66.3],[-5.71,-66.61],[.84,-69.63]],
 [[24.21,-26.65],[22.78,-28.05],[21.36,-29.45],[24.15,-32.31],[19.9,-33.68]],
 [[-38.59,-48.72],[-37.46,-47.07],[-36.34,-45.41],[-41.96,-53.68],[-38.06,-51.5]],
 [[29.98,-46.95],[29.66,-49.76],[28.09,-51]],
 [[-22.64,-12.26],[-32.15,-15.34],[-20.12,-13.54],[-27.11,-17.91],[-18.89,-17.35]]
].map(rows=>Object.freeze(rows.map(x=>Object.freeze(x)))));
const deer=new Set(["Whitetail","Mule","Elk","Moose"]),nat=n=>Number.isSafeInteger(n)&&n>=0;
const seed=x=>typeof x==="string"&&/^[a-f0-9]{32}$/.test(x);
const round=x=>Number(x.toFixed(2));
// Opt-in staged migration: existing saves do not acquire new provenance on
// install, old shed reports remain valid, no manufactured replacement item.
export function validLegacyShedSettings(w){
 const x=w?.legacyShedSites;
 return x===undefined||!!x&&Object.getPrototypeOf(x)===Object.prototype&&Object.keys(x).length===1&&x[6]===1&&!!w.regions?.[6];
}
export function enableLegacyReserveSheds(w){
 if(!w?.regions?.[6]||!validLegacyShedSettings(w)||w.legacyShedSites)return false;
 w.legacyShedSites={6:1};return true;
}
export function legacyReserveShedLocation(spec,resident,season,side){
 if(!deer.has(spec?.name)||!seed(resident?.seed)||!nat(season)||![-1,1].includes(side))return null;
 // One natural pair at the same stable habitat patch, seeded by individual
 // and shedding year. This is not a fabricated old visit or harvest record.
 const rng=randomStream(resident.seed+"/reserve-authored-shed/"+season),site=Math.floor(rng()*patches.length),points=patches[site],anchor=points[Math.floor(rng()*points.length)];
 const view=legacyAuthoredSiteIdentity(6,site);if(!view)return null;
 // Once published, this provenance revision must be retained when new
 // candidate patches are added. Existing archived reports never reroll.
 return {c:6,site,viewpointId:view.viewpointId,siteRevision:view.revision,shedRevision:1,x:round(anchor[0]+side*.35),z:anchor[1]};
}
export function acceptsLegacyReserveShed(item,site){
 if(item?.c!==6||item.site!==site||!nat(site)||site>=6||!item.genes||!deer.has(item.species))return false;
 const expected=legacyReserveShedLocation({name:item.species},{seed:item.genes.seed},item.season,item.side);
 return !!expected&&Object.entries(expected).every(([k,v])=>item[k]===v);
}
// Checked against the actual composed field before constructing the shed
// mesh. A stale, wet or obstructed candidate never becomes invisible proof.
export function legacyReserveShedCandidatePoints(site){
 return patches[site]?.flatMap(([x,z],index)=>[-1,1].map(side=>({site,index,side,x:round(x+side*.35),z})))??[];
}
export function legacyReserveShedPointDry(item,site,world){
 if(!Number.isFinite(item?.x)||!Number.isFinite(item?.z)||world?.habitat?.site!==site||typeof world.water!=="function"||typeof world.height!=="function"||!Array.isArray(world.obstacles))return false;
 return Number.isFinite(world.height(item.x,item.z))&&[-.45,0,.45].every(dx=>[-.45,0,.45].every(dz=>!world.water(item.x+dx,item.z+dz)&&!world.obstacles.some(o=>Math.hypot(item.x+dx-o.x,item.z+dz-o.z)<o.r+.12)));
}
export function legacyReserveShedDry(item,site,world){return acceptsLegacyReserveShed(item,site)&&legacyReserveShedPointDry(item,site,world);}

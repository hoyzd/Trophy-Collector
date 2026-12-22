import {validContact} from "./impact.js";
import {regionId} from "./v4RegionSlots.js";
// Exact field facts captured from the recovered resident before retirement.
// Historic ordinary harvests need no extension and are not retroactively
// converted into campaign receipts. The offline client is not a cryptographic
// authority; these checks bind real runtime/restore identity and facts.
const nat=n=>Number.isSafeInteger(n)&&n>=0;
const seed=s=>typeof s==="string"&&/^[a-f0-9]{32}$/.test(s);
const plain=o=>o!==null&&typeof o==="object"&&!Array.isArray(o)&&Object.getPrototypeOf(o)===Object.prototype;
const jobKey=(id,region)=>typeof id==="string"&&id.length<=128&&id.startsWith(regionId(region)+".")&&/^[a-z0-9.-]+$/.test(id);
export function requiredFieldEvidence(actor,{region,site,jobId,distanceM,observedAtTick}={}){
 const r=actor?.record,g=actor?.genes;
 if(!r||!g||actor.mode!=="down"||actor.settled!==true||actor.paid||actor.naturalLoss||!seed(r.seed)||g.seed!==r.seed||
  !Number.isSafeInteger(r.born)||!nat(observedAtTick)||r.born>observedAtTick||
  typeof regionId(region)!=="string"||!nat(site)||site>5||!jobKey(jobId,region)||
  !Number.isFinite(distanceM)||distanceM<=0||distanceM>900)return null;
 return Object.freeze({version:1,region,site,animalId:r.seed,born:r.born,ageMonths:observedAtTick-r.born,distanceM,observedAtTick,jobId});
}
export function validRequiredFieldEvidence(report,jobId){
 const e=report?.requiredFieldEvidence;
 return plain(e)&&Object.keys(e).length===9&&Object.keys(e).every(k=>["version","region","site","animalId","born","ageMonths","distanceM","observedAtTick","jobId"].includes(k))&&
  e.version===1&&typeof regionId(e.region)==="string"&&nat(e.site)&&e.site<6&&e.region===report.c&&e.site===report.site&&seed(e.animalId)&&e.animalId===report.genes?.seed&&
  Number.isSafeInteger(e.born)&&nat(e.observedAtTick)&&e.born<=e.observedAtTick&&nat(e.ageMonths)&&e.ageMonths===e.observedAtTick-e.born&&
  Number.isFinite(e.distanceM)&&e.distanceM>0&&e.distanceM<=900&&nat(report.distance)&&Math.round(e.distanceM)===report.distance&&
  jobKey(e.jobId,e.region)&&(jobId===undefined||jobId===e.jobId);
}
// Weather and time are separate from the legacy version-1 exact field
// schema; not inferred from the current calendar after a resumed recovery.
export function validRequiredFieldConditions(value){
 return plain(value)&&Object.keys(value).length===2&&Object.keys(value).every(k=>["hour","weather"].includes(k))&&
  Number.isFinite(value.hour)&&value.hour>=0&&value.hour<24&&typeof value.weather==="string"&&value.weather.length>0&&value.weather.length<=32;
}
export function matchingRequiredHarvestEvent(report,job,event,species){
 const e=report?.requiredFieldEvidence,c=report?.requiredFieldConditions;
 return validRequiredFieldEvidence(report,job?.id)&&validRequiredFieldConditions(c)&&report.c===job.region&&report.site===job.site&&
  event?.kind==="harvest"&&event.region===report.c&&event.site===report.site&&event.animalId===e.animalId&&
  species[report.id]?.name===event.species&&event.sex===report.genes?.sex&&event.age===e.ageMonths/12&&event.distanceM===e.distanceM&&
  event.weapon===report.gun&&Array.isArray(report.impacts)&&report.impacts.length>0&&report.impacts.length<=32&&Array.isArray(report.zones)&&report.zones.length===report.impacts.length&&
  report.impacts.every((hit,i)=>validContact(hit)&&hit.zone===report.zones[i])&&event.hits===report.impacts.length&&event.recovered===true&&
  event.hour===c.hour&&event.weather===c.weather;
}

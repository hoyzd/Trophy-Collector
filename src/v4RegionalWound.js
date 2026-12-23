import {captureSettledPose,validSettledPose,equivalentSettledPose} from "./v4SettledPose.js";
import {habitats} from "./landscape.js";
import {legacyAuthoredSiteIdentity} from "./v4LegacyAuthoredSites.js";
import {visitorHabitat} from "./v4Habitat.js";
import {expansionSiteForSlot} from "./v4ExpansionTerrain.js";
import {validGenes} from "./genetics.js";
import {validContact,condition,collapseDelay,recoverySeconds} from "./impact.js";
import {validShell} from "./shells.js";
import {regionId} from "./v4RegionSlots.js";
// Fictional simulation state. A persistent wound is not a trophy or reward.
export const regionalRecoveryWindow=240;
const nat=n=>Number.isSafeInteger(n)&&n>=0;
const finite=n=>Number.isFinite(n);
const bound=(n,a,b)=>finite(n)&&n>=a&&n<=b;
const plain=o=>o!==null&&typeof o==="object"&&!Array.isArray(o)&&Object.getPrototypeOf(o)===Object.prototype;
const copy=x=>JSON.parse(JSON.stringify(x));
const zones=new Set(["Body","Head","Neck","Lungs","Heart","Horns","Abdomen"]);
const keys=new Set(["version","region","site","seed","born","ageMonths","at","firstAt","downAt","originJob","position","bodyVersion","genes","hp","maxHP","bleed","limp","distance","gun","shell","hour","weather","impacts","siteRevision","viewpointId","settledPose"]);
export function validRegionalWound(x,record,region,now,tick){
 const ohio=region===7,legacy=nat(region)&&region<7,authored=legacy?legacyAuthoredSiteIdentity(region,x?.site):null;
 const field=ohio&&nat(x?.site)&&x.site<6?habitats[x.site]:authored?visitorHabitat(region):expansionSiteForSlot(region,x?.site);
 if(!plain(x)||Object.keys(x).some(k=>!keys.has(k))||x.version!==1||!record||!nat(region)||
   (ohio&&record.trip?.site!==x.site)||
   (region<8&&(typeof x.originJob!=="string"||x.gun===undefined||x.hour===undefined||x.weather===undefined))||
   (legacy?(!authored||x.siteRevision!==authored.revision||x.viewpointId!==authored.viewpointId):(x.siteRevision!==undefined||x.viewpointId!==undefined))||
   x.region!==region||!field||x.seed!==record.seed||x.born!==record.born||!nat(x.ageMonths)||
   (tick!==undefined&&(!Number.isSafeInteger(tick)||x.ageMonths>tick-record.born))||
   !bound(x.firstAt,0,now)||!bound(x.at,x.firstAt,now)||!bound(x.maxHP,1,500)||!bound(x.hp,0,x.maxHP)||
   !bound(x.bleed,0,16)||!bound(x.limp,0,.58)||!bound(x.distance,.01,900)||
   !nat(x.gun)||x.gun>64||x.shell!==undefined&&!validShell(x.shell)||
   x.hour!==undefined&&!bound(x.hour,0,23.999999)||x.weather!==undefined&&(typeof x.weather!=="string"||!x.weather||x.weather.length>32)||
   typeof x.bodyVersion!=="string"||!/^[a-z0-9-]{2,64}$/.test(x.bodyVersion)||
   !validGenes(x.genes)||x.genes.version!==2||x.genes.seed!==record.seed||x.genes.dna!==record.dna||x.genes.sex!==record.sex||Math.abs(x.genes.age-x.ageMonths/12)>.11||
   (x.originJob!==null&&(typeof x.originJob!=="string"||!x.originJob.startsWith(regionId(region)+".")||x.originJob.length>128||!/^[a-z0-9.-]+$/.test(x.originJob)))||
   !plain(x.position)||!bound(x.position.x,-field.half-60,field.half+60)||!bound(x.position.z,-field.far-60,20)||!bound(x.position.yaw,-100,100)||
   !Array.isArray(x.impacts)||!x.impacts.length||x.impacts.length>32||!x.impacts.every(hit=>validContact(hit)&&zones.has(hit.zone)))return false;
 if(x.settledPose!==undefined&&(x.hp!==0||!validSettledPose(x.settledPose,x.bodyVersion,x.position)))return false;
 if(x.hp===0){if(!bound(x.downAt,x.firstAt,x.at))return false;}
 else if(x.downAt!==undefined)return false;
 return true;
}
export function regionalWoundState(wound,now){
 if(!wound||!finite(now)||now<wound.at)return null;
 const dt=now-wound.at;
 if(wound.hp===0)return {status:now-wound.downAt>=regionalRecoveryWindow?"expired":"down",hp:0,bleed:0,limp:wound.limp,downAt:wound.downAt};
 const state=condition(wound,now,wound.maxHP);
 if(state.hp<=0){
  const downAt=wound.at+(collapseDelay(wound.hp,wound.bleed)??dt);
  return {...state,hp:0,status:now-downAt>=regionalRecoveryWindow?"expired":"down",downAt};
 }
 return {...state,status:dt>=recoverySeconds?"healed":"wounded"};
}
// Only the actual resident and its current rendered actor, geometry version,
// and captured impacts can create or update this record. No report is paid.
export function storeRegionalWound(actor,{region,site,now,ageMonths,gun,shell,hour,weather,originJob=null,siteRevision,viewpointId}={}){
 const record=actor?.record,prior=record?.regionalWound,p=actor?.root?.position;
 if(!record||!p||!actor.root.rotation||actor.naturalLoss||actor.paid||
   !finite(actor.hp)||!finite(actor.maxHP)||!Array.isArray(actor.impacts)||!actor.impacts.length)return false;
 let wound;
 try{
  wound={version:1,region,site,seed:record.seed,born:record.born,ageMonths:prior?.ageMonths??ageMonths,at:now,
   firstAt:prior?.firstAt??now,originJob:prior?prior.originJob:originJob,
   ...(siteRevision===undefined?{}:{siteRevision}),...(viewpointId===undefined?{}:{viewpointId}),position:{x:p.x,z:p.z,yaw:Math.atan2(Math.sin(actor.root.rotation.y),Math.cos(actor.root.rotation.y))},
   bodyVersion:actor.bodyVersion,genes:copy(actor.genes),hp:Math.max(0,actor.hp),maxHP:actor.maxHP,
   bleed:actor.bleed,limp:actor.limp,distance:actor.lastDistance,gun,
   ...(shell===undefined?{}:{shell}),...(hour===undefined?{}:{hour}),...(weather===undefined?{}:{weather}),impacts:copy(actor.impacts.slice(-32)),
   ...(actor.hp<=0?{downAt:prior?.downAt??now}:{})};
 }catch{return false;}
 if(prior&&(prior.region!==region||prior.site!==site||prior.siteRevision!==siteRevision||prior.viewpointId!==viewpointId))return false;
 const settledPose=captureSettledPose(actor);
 if(settledPose)wound.settledPose=settledPose;
 if(prior?.settledPose){
  if(!equivalentSettledPose(prior.settledPose,wound.settledPose)||prior.position.x!==wound.position.x||prior.position.z!==wound.position.z)return false;
  wound.settledPose=prior.settledPose;
 }
 if(!validRegionalWound(wound,record,region,now))return false;
 record.regionalWound=wound;return true;
}

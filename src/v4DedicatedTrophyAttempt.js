import {legacyAuthoredSiteIdentity} from "./v4LegacyAuthoredSites.js";
import {visitorHabitat} from "./v4Habitat.js";
import {habitats} from "./landscape.js";
import {expansionSiteForSlot} from "./v4ExpansionTerrain.js";
import {validGenes} from "./genetics.js";
import {validRequiredTrophyContacts} from "./v4ExpansionTrophy.js";
import {sameArchivedData,validEncounterVersion,validTrophyClass} from "./v4ExpansionTrophyIdentity.js";
import {validShell} from "./shells.js";
import {captureSettledPose,validSettledPose,equivalentSettledPose} from "./v4SettledPose.js";
import {marsh} from "./specialists.js";
// A dedicated named encounter is suspended between deployments, preserving
// its exact hit/wound state. Ordinary resident biology and recovery clocks
// remain unchanged. This is simulation state, never a completed receipt.
const nat=n=>Number.isSafeInteger(n)&&n>=0;
const bound=(n,a,b)=>Number.isFinite(n)&&n>=a&&n<=b;
const plain=o=>o!==null&&typeof o==="object"&&!Array.isArray(o)&&Object.getPrototypeOf(o)===Object.prototype;
const text=s=>typeof s==="string"&&s.length>0&&s.length<=128;
const copy=x=>JSON.parse(JSON.stringify(x));
const keys=new Set(["version","kind","id","region","site","encounterVersion","requiredClass","bodyVersion","genes","gun","shell","position","at","firstAt","downAt","hp","maxHP","bleed","limp","distance","zones","impacts","viewpointId","siteRevision","viewRevision","poseRevision","settledPose"]);
export const dedicatedTrophyMarker=kind=>kind==="legacy"?"requiredLegacyTrophy":kind==="expansion"?"expansionTrophy":null;
function physicalField(kind,region,site){
 if(!nat(region)||!nat(site)||site>=6)return null;
 if(kind==="legacy")return region===7?habitats[site]:region<7&&legacyAuthoredSiteIdentity(region,site)?visitorHabitat(region):null;
 if(kind==="expansion"&&region>=8)return expansionSiteForSlot(region,site);
 return null;
}
export function validDedicatedTrophyAttempt(x,profile,{kind=x?.kind,now,gun,view}={}){
 const marker=dedicatedTrophyMarker(kind),field=physicalField(kind,x?.region,x?.site),authored=kind==="legacy"&&x?.region<7?legacyAuthoredSiteIdentity(x.region,x.site):null;
 const models=profile?.permittedModels??profile?.models;
 if(!marker||!field||!plain(x)||Object.keys(x).some(k=>!keys.has(k))||x.version!==1||x.kind!==kind||!profile||
  !text(x.id)||x.id!==profile.id||x.region!==profile.region||x.site!==profile.site||!validEncounterVersion(x.encounterVersion)||x.encounterVersion!==profile.revision||
  !validTrophyClass(x.requiredClass)||x.requiredClass!==profile.requiredClass||!text(x.bodyVersion)||x.bodyVersion!==profile.bodyVersion||
  !validGenes(x.genes)||x.genes.version!==2||!sameArchivedData(x.genes,profile.genes)||!nat(x.gun)||!Array.isArray(models)||!models.includes(x.gun)||(gun!==undefined&&gun!==x.gun)||
  (x.gun===marsh?!validShell(x.shell):x.shell!==undefined)||!bound(x.firstAt,0,now)||!bound(x.at,x.firstAt,now)||
  !bound(x.maxHP,1,500)||x.maxHP!==profile.hp||!bound(x.hp,0,x.maxHP)||!bound(x.bleed,0,16)||!bound(x.limp,0,.58)||!bound(x.distance,.01,900)||
  !plain(x.position)||Object.keys(x.position).some(k=>!["x","z","yaw"].includes(k))||!bound(x.position.x,-field.half-60,field.half+60)||!bound(x.position.z,-field.far-60,20)||!bound(x.position.yaw,-Math.PI,Math.PI)||
  !validRequiredTrophyContacts(x))return false;
 if(x.settledPose!==undefined&&(x.hp!==0||!validSettledPose(x.settledPose,x.bodyVersion,x.position)))return false;
 if(authored){
  if(x.viewpointId!==authored.viewpointId||x.siteRevision!==authored.revision||!text(x.viewRevision)||!text(x.poseRevision)||
   (view&&(view.viewpointId!==x.viewpointId||view.siteRevision!==x.siteRevision||view.revision!==x.viewRevision||view.poseRevision!==x.poseRevision)))return false;
 }else if(["viewpointId","siteRevision","viewRevision","poseRevision"].some(k=>x[k]!==undefined))return false;
 return x.hp===0?bound(x.downAt,x.firstAt,x.at)&&x.bleed===0:x.downAt===undefined;
}
// Only real rendered named actor contacts can stage the same immutable attempt.
export function storeDedicatedTrophyAttempt(account,actor,profile,{kind,gun,now,view,shell}={}){
 const marker=dedicatedTrophyMarker(kind),prior=account?.requiredTrophyAttempt,p=actor?.root?.position;
 if(!account||!marker||!p||!actor.root.rotation||actor[marker]!==profile?.id||actor.record||actor.naturalLoss||actor.paid||
  !Number.isFinite(actor.hp)||!validRequiredTrophyContacts(actor)||prior!==undefined&&!validDedicatedTrophyAttempt(prior,profile,{kind,now,gun,view}))return false;
 let x;
 try{x={version:1,kind,id:profile.id,region:profile.region,site:profile.site,encounterVersion:profile.revision,requiredClass:profile.requiredClass,bodyVersion:actor.bodyVersion,genes:copy(actor.genes),gun,
  ...(shell===undefined?{}:{shell}),position:{x:p.x,z:p.z,yaw:Math.atan2(Math.sin(actor.root.rotation.y),Math.cos(actor.root.rotation.y))},
  at:now,firstAt:prior?.firstAt??now,hp:Math.max(0,actor.hp),maxHP:actor.maxHP,bleed:actor.hp<=0?0:actor.bleed,limp:actor.limp,distance:actor.lastDistance,
  zones:copy(actor.zones),impacts:copy(actor.impacts),...(actor.hp<=0?{downAt:prior?.downAt??now}:{}),
  ...(kind==="legacy"&&profile.region<7?{viewpointId:view?.viewpointId,siteRevision:view?.siteRevision,viewRevision:view?.revision,poseRevision:view?.poseRevision}:{})};}catch{return false;}
 const settledPose=captureSettledPose(actor);
 if(settledPose)x.settledPose=settledPose;
 if(prior?.settledPose){
  if(!equivalentSettledPose(prior.settledPose,x.settledPose)||prior.position.x!==x.position.x||prior.position.z!==x.position.z)return false;
  x.settledPose=prior.settledPose;
 }
 if(!validDedicatedTrophyAttempt(x,profile,{kind,now,gun,view}))return false;
 // Previously captured contacts are immutable and cannot be swapped or lost.
 if(prior&&(x.impacts.length<prior.impacts.length||!sameArchivedData(x.impacts.slice(0,prior.impacts.length),prior.impacts)||prior.hp===0&&x.hp!==0))return false;
 account.requiredTrophyAttempt=x;return true;
}
export function matchesDedicatedTrophyReport(x,report,kind){
 const marker=dedicatedTrophyMarker(kind);
 return !!marker&&x?.kind===kind&&x.hp===0&&report?.[marker]===x.id&&report.c===x.region&&report.site===x.site&&report.encounterVersion===x.encounterVersion&&report.requiredClass===x.requiredClass&&
  report.bodyVersion===x.bodyVersion&&report.gun===x.gun&&report.shell===x.shell&&report.distance===Math.round(x.distance)&&sameArchivedData(report.genes,x.genes)&&sameArchivedData(report.impacts,x.impacts)&&sameArchivedData(report.zones,x.zones);
}

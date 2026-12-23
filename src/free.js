import {archeryAllowed} from "./v4Archery.js";
import {expansionHarvestSite,validHarvestRegion} from "./v4ExpansionHarvestRegion.js";
import {validContact} from "./impact.js";
import {validGenes} from "./genetics.js";
import {currentBodyVersion,knownBodyVersion} from "./wildlife.js";
import {expansionGearMatches} from "./v4ExpansionGear.js";
import {requiredFieldEvidence,validRequiredFieldConditions,validRequiredArchiveUniqueness} from "./v4RequiredFieldEvidence.js";
import {validRegionalWound} from "./v4RegionalWound.js";
import {legacyAuthoredSiteIdentity} from "./v4LegacyAuthoredSites.js";
import {enableLegacyReserveSheds,validLegacyShedSettings} from "./v4LegacyShedLocation.js";
import {recordQuality} from "./v4PropertyManagement.js";
import {annualHunt,settleTag} from "./ohioTags.js";
import {archiveRecoveredCrown} from "./v4PhenotypeArchive.js";
import {marsh} from "./specialists.js";
import {lastPage,file} from "./story.js";
import {ghostSeed,ghostReport,surveyMask} from "./series.js";
import {ohio,cameraTrail} from "./farm.js";
import {reserve} from "./reserve.js";
import {stewardship} from "./v4HerdManagement.js";
import {calendar,retire} from "./population.js";
import { regions, species, ratings, trophyXP } from "./game.js";
import { access } from "./progression.js";
import { value,trophyBonus } from "./genetics.js";
import { fieldSupplies, matches, scopeFits } from "./supplies.js";

export const tuning = {
  wait: 14, jitter: 10, maxHerd: 5,
  fieldStrength:.55, attraction:4, cameraSeconds:2,
  weight: { cover:1, camo:1, caller:1, bait:1, control:1, scent:1 },
  base: 125, mass: 42, dangerous: 32, xp: 90, quality: [1, 1.18, 1.52, 2.05, 3.4],
};
export const localSpecies = c => regions[c]??[];
export function fieldValue(spec, genes) {
  const base = tuning.base + tuning.mass * spec.size + (spec.hostile ? tuning.dangerous : 0);
  return Math.round(base * tuning.quality[genes?.tier ?? 0]);
}
export function effectiveness(kit,c,spec,site) {
  const total = Object.values(tuning.weight).reduce((a,b)=>a+b,0);
  return kit.reduce((sum,item)=>sum+((c>=8?expansionGearMatches(item,c,site,spec):matches(item,c,spec))?
    (tuning.weight[item.slot]||0)*(item.tier===2?1:tuning.fieldStrength):0),0)/total;
}
export function plan(state,destination,ids,gun) {
  // The reserve is outside the numbered African campaign chapters.
  if(destination!=="ohio"&&destination!=="reserve"&&(!Number.isInteger(destination)||destination<0||destination>=reserve))return;
  const c=destination==="ohio"?ohio:destination==="reserve"?reserve:destination;
  const account=state.freeHunt, species=localSpecies(c);
  if (!species.length || !access(state.next,0).free || !Number.isInteger(gun) || !account.gear[gun] || !archeryAllowed(gun,c,true)) return;
  const kit=ids.map(id=>fieldSupplies.find(item=>item.id===id));
  if (kit.some(item=>!item || !account.stock[item.id] || !species.some(s=>matches(item,c,s)))) return;
  if (kit.some(i=>i.slot==="scope"&&!scopeFits(gun,i.id)))return;
  if (new Set(kit.map(i=>i.slot)).size!==kit.length) return;
  return {free:true,c,ohio:c===ohio,kit,species,gun,...(gun===marsh?{shell:account.shell??"slug"}:{}),i:Math.floor(Math.random()*10),time:Infinity,minimum:0};
}
export function deploy(account,h) {
  if (h.started || !h.free || "next" in account || h.kit.some(i=>!account.stock[i.id]||(i.slot==="scope"&&!scopeFits(h.gun,i.id)))) return false;
  for(const item of h.kit) if (!item.permanent) account.stock[item.id]--;
  account.gun=h.gun;
  h.started=true;
  return true;
}
// Reserve a consumable only when the whole reviewed setup persists.
export function deployVerified(account,h,persist){
 if(typeof persist!=="function"||!account||!h||!Array.isArray(h.kit)||!account.gear?.[h.gun])return false;
 const previousGun=account.gun,had=Object.hasOwn(h,"started"),started=h.started;
 const stock=new Map(h.kit.filter(i=>!i.permanent).map(i=>[i.id,account.stock[i.id]]));
 if(!deploy(account,h))return false;
 let ok=false;try{ok=persist()===true;}catch{}
 if(ok)return true;
 account.gun=previousGun;for(const [id,count] of stock)account.stock[id]=count;
 if(had)h.started=started;else delete h.started;
 return false;
}
// The exact authored legacy launch adapter has already bound the actual
// campaign job/view before play() calls this. Initial Reserve campaign field
// deployment opts into new natural sheds atomically with owned kit debit.
// Ordinary Free Hunt, old archive content and failed saves are unchanged.
export function deployLegacyFieldVerified(account,h,persist){
 if(!h?.legacyRequired||h.legacyRequired.region!==h.c||typeof persist!=="function")return false;
 if(h.c!==6)return deployVerified(account,h,persist);
 const w=account?.wildlife,route=h.legacyRequired,site=legacyAuthoredSiteIdentity(6,route.site);
 if(route.routeKind!=="legacy-authored"||!site||route.label!==site.label||route.viewpointId!==site.viewpointId||route.siteRevision!==site.revision||
  typeof route.id!=="string"||!/^reserve\.[a-z0-9.-]+$/.test(route.id)||typeof route.viewRevision!=="string"||!route.viewRevision||!w?.regions?.[6]||!validLegacyShedSettings(w))return false;
 return deployVerified(account,h,()=>{
  const changed=enableLegacyReserveSheds(w);let ok=false;
  try{ok=persist()===true;return ok;}
  finally{if(changed&&!ok)delete w.legacyShedSites;}
 });
}
export function encounter(h,random=Math.random) {
  const weights=h.species.map(s=>1+effectiveness(h.kit,h.c,s)*tuning.attraction);
  let roll=random()*weights.reduce((a,b)=>a+b,0);
  return h.species.find((s,i)=>(roll-=weights[i])<0) || h.species[0];
}
export function visitorWindow(kit){
  const camera=kit.find(i=>i.slot==="camera"),tier=Math.max(0,Math.min(4,camera?.tier||0));
  const min=tuning.wait-tier*tuning.cameraSeconds;
  return {min,max:min+tuning.jitter};
}
export function waitTime(h,random=Math.random) {
  const {min,max}=visitorWindow(h.kit);
  return min+random()*(max-min);
}
// Read-only briefing based on the exact selected in-game inventory.
export function loadoutBrief(account,c,ids){
  const species=localSpecies(c),slots=new Set(),items=[];
  for(const id of ids){
    const item=fieldSupplies.find(i=>i.id===id);
    if(!item||!account.stock[item.id]||slots.has(item.slot)||!species.some(sp=>matches(item,c,sp)))continue;
    slots.add(item.slot);items.push(item);
  }
  return {count:items.length,consumables:items.filter(i=>!i.permanent).map(i=>({name:i.name,remaining:account.stock[i.id]-1})),
    permanent:items.filter(i=>i.permanent).length,visitor:c===ohio?null:visitorWindow(items)};
}
export function harvest(account,h,a,distance){
 // Appended regions must use the verified atomic recovery path only.
 if(h?.c>=8||h?.legacyRequired||h?.requiredLegacyJob)return;
 return settleHarvest(account,h,a,distance);
}
function settleHarvest(account,h,a,distance) {
  if ("next" in account || !h.started || !h.species.includes(a.spec) || a.paid) return;
  if(h.ghost && (!lastPage(account) || !account.field?.white || (surveyMask(account)&10)!==10 || !h.identified ||
    !a.target || a.genes.seed!==ghostSeed || ghostReport(account)))return;
  const annual=annualHunt(h);
  if(a.record?.injury?.pendingTag && !annual)return;
  const tag=annual?settleTag(account,a):null;
  if(tag===false)return;
  const trail=h.ohio && !h.ghost && account.wildlife.farm.watch===a.record.seed
    ? cameraTrail(account.wildlife).map(v=>v.site).reverse() : [];
  if(a.record&&!retire(h.ghost??account.wildlife,h.c,a.spec,a.record.seed))return;
  a.paid=true;
  const order=h.ohio&&!h.ghost&&a.record?.seed===a.genes.seed&&stewardship(a.record,calendar(account.wildlife).tick);
  const bonus=order?.accepted?order.bonus:0;
  const premium=trophyBonus({g:a.genes,spec:a.spec,boss:!!h.ghost,mode:"Free Hunt"});
  const reward=h.ghost?2000:bonus+Math.round(value(fieldValue(a.spec,a.genes),a.genes)*ratings[a.zones.at(-1)]/100*premium.credits);
  account.credits+=reward;
  const xp=h.ghost?300:Math.round((tuning.xp+trophyXP(a.genes))*premium.xp);
  account.xp+=xp;
  const gun=(h.c>=8||h.requiredLegacyJob)&&a.record.regionalWound?a.record.regionalWound.gun:tag && a.record.injury?.pendingTag ? a.record.injury.gun??account.gun : account.gun;
  const report={...expansionHarvestSite(h),...(h.ohio?{site:a.record.trip.site}:h.requiredLegacyJob?{site:h.legacyRequired.site}:{}),id:species.indexOf(a.spec),c:h.c,genes:a.genes,zones:a.zones,
    ...(a.impacts?{impacts:a.impacts}:{}),distance:Math.round(distance),gun,date:Date.now(),reward,xp};
  if(h.ohio&&!h.ghost&&account.wildlife.farm.names?.[a.genes.seed])report.nickname=account.wildlife.farm.names[a.genes.seed];
  if(tag)report.tag=tag;
  if(bonus)report.stewardship=bonus;
  if(report.gun===marsh)report.shell=a.impacts?.at(-1)?.shell??a.record?.regionalWound?.shell??h.shell??"slug";
  if(a.bodyVersion)report.bodyVersion=a.bodyVersion;
  if(trail.length)report.cameraSites=trail;
  if(h.ghost){
    report.legend="white";
    report.nickname="White Ghost";
    account.field.frost=true;
    file(account,ohio).stage=0;
  }
  // No model regeneration on settlement. Keep older reports and non-Ohio
  // families on their established path until their renderers are verified.
  const saved=h.ohio && !h.ghost ? archiveRecoveredCrown(report,a,account.harvests):report;
  account.harvests.push(saved);
  if(annual)recordQuality(account.wildlife,saved,calendar(account.wildlife).tick);
  return saved;
}

// Atomic expansion recovery, using the live resident and captured impacts.
// A failed or rejected save restores exact resident membership and wallets.
export function harvestExpansionVerified(account,h,a,distance,persist){
 const w=account?.wildlife,group=w?.regions?.[h?.c]?.[a?.spec?.name],site=expansionHarvestSite(h).site;
 if(!account||!h||h.c<8||site===undefined||!h.free||h.ohio||h.ghost||typeof persist!=="function"||
    !Array.isArray(group)||!group.includes(a?.record)||!Array.isArray(account.harvests)||
    !Array.isArray(h.species)||!h.species.includes(a.spec)||!h.started||account.gun!==h.gun||!account.gear?.[h.gun]||
    a.mode!=="down"||a.settled!==true||a.naturalLoss||a.paid||a.record.seed!==a.genes?.seed||!validGenes(a.genes)||
    !currentBodyVersion(a.spec)||!Number.isFinite(distance)||distance<=0||
    !Array.isArray(a.impacts)||!a.impacts.length||a.impacts.length>32||!Array.isArray(a.zones)||
    a.zones.length!==a.impacts.length||!a.impacts.every((hit,i)=>validContact(hit)&&hit.zone===a.zones[i]&&Object.hasOwn(ratings,hit.zone)))return null;
 const wound=a.record.regionalWound;
 if(wound&&(!validRegionalWound(wound,a.record,h.c,w.seconds,calendar(w).tick)||!account.gear?.[wound.gun]||wound.bodyVersion!==a.bodyVersion||JSON.stringify(wound.genes)!==JSON.stringify(a.genes)||JSON.stringify(wound.impacts)!==JSON.stringify(a.impacts)||wound.distance!==distance))return null;
 if(!wound&&a.bodyVersion!==currentBodyVersion(a.spec))return null;
 let evidence=null,conditions=null;
 if(h.requiredExpansionJob&&wound?.originJob===h.requiredExpansionJob){
  evidence=requiredFieldEvidence(a,{region:h.c,site,jobId:h.requiredExpansionJob,distanceM:distance,observedAtTick:a.record.born+wound.ageMonths});
  conditions={hour:wound.hour,weather:wound.weather};
  if(!evidence||!validRequiredFieldConditions(conditions))return null;
 }
 const id=species.indexOf(a.spec);
 // An exact registered roster is mandatory. Empty or incomplete slots fail
 // closed; subsequent region registration supplies only reviewed species.
 if(id<0||!validHarvestRegion({id,c:h.c,site},regions,species))return null;
 const members=group.slice(),credits=account.credits,xp=account.xp,length=account.harvests.length;
 const hadLineage=Object.hasOwn(w,"lineage"),lineage=w.lineage,lineageEntries=lineage&&Object.entries(lineage);
 const hadPaid=Object.hasOwn(a,"paid"),paid=a.paid;
 let report=null,ok=false;
 try{
  const result=settleHarvest(account,h,a,distance);
  if(result){
   report=JSON.parse(JSON.stringify(evidence?{...result,requiredFieldEvidence:evidence,requiredFieldConditions:conditions}:result));
   account.harvests[length]=report;
   ok=validRequiredArchiveUniqueness(account.harvests)&&persist(report)===true;
  }
 }catch{}
 if(ok)return report;
 group.splice(0,group.length,...members);account.credits=credits;account.xp=xp;account.harvests.splice(length);
 if(hadLineage){
  if(lineage&&lineageEntries){for(const key of Object.keys(lineage))delete lineage[key];for(const [key,entry] of lineageEntries)lineage[key]=entry;}
  w.lineage=lineage;
 }else delete w.lineage;
 if(hadPaid)a.paid=paid;else delete a.paid;
 return null;
}

// Staged required legacy assignment recovery: same retirement, wallet and
// captured phenotype path as normal gameplay. Failed persistence restores
// exact resident membership, lineage, farm pedigree/report and watch state.
// Ordinary Free Hunt and historical archive entries need no new evidence.
export function harvestLegacyVerified(account,h,a,distance,persist){
 const region=h?.c,w=account?.wildlife,group=w?.regions?.[region]?.[a?.spec?.name],site=h?.legacyRequired?.site,ohio=region===7;
 const view=ohio?null:legacyAuthoredSiteIdentity(region,site);
 if(!account||!h||!Number.isSafeInteger(region)||region<0||region>=8||!h.free||h.ohio!==ohio||!h.contract||h.ghost||typeof persist!=="function"||
    h.legacyRequired?.region!==region||h.requiredLegacyJob!==h.legacyRequired.id||
    (ohio?(h.legacyRequired.routeKind!=="ohio-property"||site!==w?.farm?.site||site!==a?.record?.trip?.site):
      (!view||h.legacyRequired.routeKind!=="legacy-authored"||h.legacyRequired.viewpointId!==view.viewpointId||h.legacyRequired.siteRevision!==view.revision))||
    !regions[region]?.includes(a?.spec)||!Array.isArray(group)||!group.includes(a?.record)||
    !Array.isArray(account.harvests)||!Array.isArray(h.species)||!h.species.includes(a.spec)||!h.started||account.gun!==h.gun||!account.gear?.[h.gun]||
    a.mode!=="down"||a.settled!==true||a.naturalLoss||a.paid||a.record.injury!==undefined||a.record.seed!==a.genes?.seed||!validGenes(a.genes)||
    !knownBodyVersion(a.spec,a.bodyVersion)||!Number.isFinite(distance)||distance<=0||
    !Array.isArray(a.impacts)||!a.impacts.length||a.impacts.length>32||!Array.isArray(a.zones)||
    a.zones.length!==a.impacts.length||!a.impacts.every((hit,i)=>validContact(hit)&&hit.zone===a.zones[i]&&Object.hasOwn(ratings,hit.zone)))return null;
 const wound=a.record.regionalWound;
 if(!wound||wound.originJob!==h.requiredLegacyJob||wound.gun!==h.gun||wound.site!==site||
    !validRegionalWound(wound,a.record,region,w.seconds,calendar(w).tick)||wound.bodyVersion!==a.bodyVersion||
    JSON.stringify(wound.genes)!==JSON.stringify(a.genes)||JSON.stringify(wound.impacts)!==JSON.stringify(a.impacts)||wound.distance!==distance||wound.hp!==0)return null;
 const evidence=requiredFieldEvidence(a,{region,site,jobId:h.requiredLegacyJob,distanceM:distance,observedAtTick:a.record.born+wound.ageMonths});
 const conditions={hour:wound.hour,weather:wound.weather};
 if(!evidence||!validRequiredFieldConditions(conditions))return null;
 const members=group.slice(),credits=account.credits,xp=account.xp,length=account.harvests.length;
 const snapshots=["lineage","farmPedigree","farmReports"].map(k=>[k,Object.hasOwn(w,k),JSON.parse(JSON.stringify(w[k]??null))]);
 const watch=ohio?["watch","trail"].map(k=>[k,Object.hasOwn(w.farm,k),w.farm[k]]):[];
 const hadPaid=Object.hasOwn(a,"paid"),paid=a.paid;
 let report=null,ok=false;
 try{
  const result=settleHarvest(account,h,a,distance);
  if(result){
   report=JSON.parse(JSON.stringify({...result,requiredFieldEvidence:evidence,requiredFieldConditions:conditions}));
   account.harvests[length]=report;
   ok=validRequiredArchiveUniqueness(account.harvests)&&persist(report)===true;
  }
 }catch{}
 if(ok)return report;
 group.splice(0,group.length,...members);account.credits=credits;account.xp=xp;account.harvests.splice(length);
 for(const [k,had,old] of snapshots){if(had)w[k]=old;else delete w[k];}
 for(const [k,had,old] of watch){if(had)w.farm[k]=old;else delete w.farm[k];}
 if(hadPaid)a.paid=paid;else delete a.paid;
 return null;
}

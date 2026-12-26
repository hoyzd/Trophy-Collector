import {archeryAllowed} from "./v4Archery.js";
import {recordQuality} from "./v4PropertyManagement.js";
import {annualHunt,settleTag} from "./ohioTags.js";
import {archiveRecoveredCrown} from "./v4PhenotypeArchive.js";
import {marsh} from "./specialists.js";
import {lastPage,file} from "./story.js";
import {ghostSeed,ghostReport,surveyMask} from "./series.js";
import {ohio} from "./farm.js";
import {recoveredCameraSites} from "./v4CameraProof.js";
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
export function effectiveness(kit,c,spec) {
  const total = Object.values(tuning.weight).reduce((a,b)=>a+b,0);
  return kit.reduce((sum,item)=>sum+(matches(item,c,spec)?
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
export function harvest(account,h,a,distance) {
  if ("next" in account || !h.started || !h.species.includes(a.spec) || a.paid) return;
  if(h.ghost && (!lastPage(account) || !account.field?.white || (surveyMask(account)&10)!==10 || !h.identified ||
    !a.target || a.genes.seed!==ghostSeed || ghostReport(account)))return;
  const annual=annualHunt(h);
  if(a.record?.injury?.pendingTag && !annual)return;
  const tag=annual?settleTag(account,a):null;
  if(tag===false)return;
  const trail=h.ohio && !h.ghost && a.record?.seed===a.genes.seed
    ? recoveredCameraSites(account.wildlife,a.record.seed,h.c) : [];
  const passive=trail.length&&account.wildlife.farm.watch!==a.record.seed;
  if(a.record&&!retire(h.ghost??account.wildlife,h.c,a.spec,a.record.seed))return;
  a.paid=true;
  const order=h.ohio&&!h.ghost&&a.record?.seed===a.genes.seed&&stewardship(a.record,calendar(account.wildlife).tick);
  const bonus=order?.accepted?order.bonus:0;
  const premium=trophyBonus({g:a.genes,spec:a.spec,boss:!!h.ghost,mode:"Free Hunt"});
  const reward=h.ghost?2000:bonus+Math.round(value(fieldValue(a.spec,a.genes),a.genes)*ratings[a.zones.at(-1)]/100*premium.credits);
  account.credits+=reward;
  const xp=h.ghost?300:Math.round((tuning.xp+trophyXP(a.genes))*premium.xp);
  account.xp+=xp;
  const gun=tag && a.record.injury?.pendingTag ? a.record.injury.gun??account.gun : account.gun;
  const report={...(h.ohio?{site:a.record.trip.site}:{}),id:species.indexOf(a.spec),c:h.c,genes:a.genes,zones:a.zones,
    ...(a.impacts?{impacts:a.impacts}:{}),distance:Math.round(distance),gun,date:Date.now(),reward,xp};
  if(h.ohio&&!h.ghost&&account.wildlife.farm.names?.[a.genes.seed])report.nickname=account.wildlife.farm.names[a.genes.seed];
  if(tag)report.tag=tag;
  if(bonus)report.stewardship=bonus;
  if(report.gun===marsh)report.shell=a.impacts?.at(-1)?.shell??h.shell??"slug";
  if(a.bodyVersion)report.bodyVersion=a.bodyVersion;
  if(trail.length)report.cameraSites=trail;
  if(passive)report.passiveCamera=true;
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

// The harvest register is the ledger. A fatal flight holds its place only
// until recovery. A survivable wound, miss or observation never spends a tag.
import {calendar} from "./population.js";
import {tagBalance,tagLabels,tagPreview,prepareTagReceipt,validTagReceipt} from "./v4HuntingTags.js";
import {notebookTagHistory} from "./v4TagNotebook.js";
import {collapseDelay} from "./impact.js";

export const annualHunt=h=>!!(h.free&&h.ohio&&h.c===7&&!h.ghost&&!h.regional&&!h.trial&&!h.contract&&!h.survey&&!h.hide);
const usage=(record,tag)=>({c:7,genes:{seed:record.seed,sex:record.sex},tag});
const residents=account=>account.wildlife?.regions[7]?.Whitetail??[];

function ledger(account,except){
  const reports=account.harvests.slice();
  for(const r of residents(account)){
    if(r!==except && r.injury?.pendingTag)reports.push(usage(r,r.injury.pendingTag));
  }
  return reports;
}
export function availableTags(account){
  return tagBalance(ledger(account),calendar(account.wildlife).tick);
}
export function validFieldTags(account){
  const tagged=account.harvests.filter(r=>Object.hasOwn(r,"tag"));
  const herd=residents(account);
  const pending=herd.filter(r=>r.injury&&Object.hasOwn(r.injury,"pendingTag"));
  if(!tagged.length&&!pending.length)return true;
  if(!account.wildlife?.farm)return false;
  const living=new Set(herd.map(r=>r.seed));
  for(const r of tagged)if(!validTagReceipt(r)||living.has(r.tag.identity)||!(r.genes.age>=1))return false;
  for(const r of pending){
    const wound=r.injury;
    const end=collapseDelay(wound.hp,wound.bleed);
    if(!validTagReceipt(usage(r,wound.pendingTag))||!(wound.genes?.age>=1)||wound.genes.sex!==r.sex||
       (wound.gun!==undefined && (!Number.isSafeInteger(wound.gun)||!account.gear[wound.gun]))||
       end===undefined || !Number.isFinite(r.trip?.fade) || Math.abs(r.trip.fade-end)>1e-8)return false;
  }
  return !!availableTags(account);
}

function observation(r,tick){
  const v=r?.studies?.at(-1);
  if(!v||Math.floor((v.tick+1)/3)!==Math.floor((tick+1)/3))return null;
  return {species:"Whitetail",identity:r.seed,sex:r.sex,ageYears:{low:v.age[0],high:v.age[1]}};
}
function explain(p){
  if(p.status==="unconfirmed")return p.reason==="Study age"?"Adult unconfirmed · Keep scouting":"Glass this deer to confirm age";
  if(p.status==="exhausted")return tagLabels[p.kind]+" tags used · Renew in September";
  return p.reason??"Tag unavailable";
}
export function inspectionTicket(account,r){
  if(r.injury?.pendingTag)return "Recovery pending";
  const {tick}=calendar(account.wildlife);
  const p=tagPreview(observation(r,tick),notebookTagHistory(r,tick),ledger(account),tick);
  return p.kind?tagLabels[p.kind]+" · "+p.remaining+" left":p.reason==="Study age"?"Adult unconfirmed":p.reason;
}

// Compute the entire volley before ammo, alarms or contact. Use a local
// provisional list so two animals cannot both use the same final ticket.
export function preflightTags(account,actors){
  const {tick}=calendar(account.wildlife);
  const reports=ledger(account),tickets=new Map();
  for(const a of actors){
    const r=a.record;
    if(!a.target || !r || r.seed!==a.genes.seed || r.sex!==a.genes.sex || !residents(account).includes(r))
      return {error:"Protected wildlife"};
    if(r.injury?.pendingTag){
      tickets.set(a,r.injury.pendingTag);
      continue;
    }
    const facts=observation(r,tick),history=notebookTagHistory(r,tick);
    const tag=prepareTagReceipt(facts,history,reports,tick);
    if(!tag)return {error:explain(tagPreview(facts,history,reports,tick))};
    if(!(a.genes.age>=1))return {error:"Young deer protected"};
    reports.push(usage(r,tag));
    tickets.set(a,tag);
  }
  return {tickets};
}

// Null represents a legacy terminal injury from before the tag release.
// False refuses settlement before money or the population is touched.
export function settleTag(account,a){
  const r=a.record,tag=r?.injury?.pendingTag??a.ticket;
  if(!r||a.mode!=="down"||r.seed!==a.genes.seed||r.sex!==a.genes.sex||!residents(account).includes(r))
    return false;
  if(!tag){
    const old=r.injury;
    const end=old&&collapseDelay(old.hp,old.bleed);
    return end!==undefined && account.wildlife.seconds>=old.at+end ? null:false;
  }
  const reports=ledger(account,r);
  if(!(a.genes.age>=1)||!validTagReceipt(usage(r,tag))||reports.some(h=>h.genes?.seed===r.seed))return false;
  if(!r.injury?.pendingTag){
    const fresh=preflightTags(account,[a]).tickets?.get(a);
    if(!fresh||fresh.year!==tag.year||fresh.kind!==tag.kind)return false;
  }
  reports.push(usage(r,tag));
  return tagBalance(reports,calendar(account.wildlife).tick)?tag:false;
}

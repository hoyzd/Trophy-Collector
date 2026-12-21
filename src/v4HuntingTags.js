import {whitetailManagement,observedManagement} from "./v4HerdManagement.js";

// Fictional Ohio Free Hunt policy. Campaign and permit hunts are separate.
// A receipt is embedded in the existing harvest report; never maintain an
// independent mutable counter which could diverge from saved harvests.
export const TAG_VERSION=1;
export const OHIO_TAG_REGION=7;
export const ohioTagAllowance=Object.freeze({trophy:2,management:4,antlerless:5});
export const tagLabels=Object.freeze({trophy:"Trophy buck",management:"Management buck",antlerless:"Antlerless"});
const nat=n=>Number.isSafeInteger(n)&&n>=0;
const seedId=s=>typeof s==="string"&&/^[a-f0-9]{32}$/.test(s);
const kindOK=k=>typeof k==="string"&&Object.hasOwn(ohioTagAllowance,k);
// September begins the fictional property hunting year. Winter and spring
// do not grant a second set. Pass the biological calendar tick, NOT Date.now.
export function huntingYear(tick){
 if(!nat(tick))return null;
 return Math.floor((tick+4)/12);
}
export function validTagReceipt(report){
 const r=report?.tag;
 if(!r||r.version!==TAG_VERSION||report.c!==OHIO_TAG_REGION||report.legend||
    !nat(r.year)||!kindOK(r.kind)||!seedId(r.identity)||r.identity!==report.genes?.seed)return false;
 if(r.kind==="antlerless")return report.genes.sex==="Female";
 return report.genes.sex==="Male";
}
// Legacy harvests are grandfathered; a malformed tagged report fails closed.
// Receipts across years must not duplicate an animal identity. A future
// receipt is inconsistent with the supplied biological clock.
export function tagBalance(harvests,tick){
 const year=huntingYear(tick);
 if(year===null||!Array.isArray(harvests))return null;
 const seen=new Set(),counts={trophy:0,management:0,antlerless:0},byYear=new Map();
 for(const report of harvests){
  if(!report||!Object.hasOwn(report,"tag"))continue;
  if(!validTagReceipt(report))return null;
  const r=report.tag;
  if(r.year>year||seen.has(r.identity))return null;
  seen.add(r.identity);
  const used=byYear.get(r.year)??{trophy:0,management:0,antlerless:0};
  if(++used[r.kind]>ohioTagAllowance[r.kind])return null;
  byYear.set(r.year,used);
  if(r.year===year)counts[r.kind]++;
 }
 return {version:TAG_VERSION,year,remaining:Object.fromEntries(
  Object.entries(ohioTagAllowance).map(([kind,limit])=>[kind,limit-counts[kind]]))};
}
// Only visible, identified facts may be supplied to this preview. Age is
// an observed band, not hidden exact genetics; ambiguous age is unresolved.
// A management exception requires trusted repeated mature observations.
// A shed or velvet buck is still a buck, never an antlerless shortcut.
export function tagPreview(observation,history,harvests,tick){
 const balance=tagBalance(harvests,tick);
 const id=observation?.identity;
 if(!balance)return {status:"unavailable",reason:"Tag record unavailable"};
 if(!seedId(id)||observation.species!=="Whitetail"||
    !["Male","Female"].includes(observation.sex))return {status:"unconfirmed",reason:"Identify animal"};
 const a=observation.ageYears;
 if(!a||!Number.isFinite(a.low)||!Number.isFinite(a.high)||a.low<0||a.high<a.low)
  return {status:"unconfirmed",reason:"Study age"};
 if(a.high<1)return {status:"restricted",reason:"Young deer protected"};
 if(a.low<1)return {status:"unconfirmed",reason:"Study age"};
 if(harvests.some(r=>r?.genes?.seed===id))return {status:"restricted",reason:"Already harvested"};
 // Exact measurements must end in the current hunting year, just like field estimates.
 const management=Array.isArray(history)&&history.at(-1)?.season===balance.year?
   whitetailManagement(history):null;
 const repeated=observedManagement(history,id,balance.year);
 const kind=observation.sex==="Female"?"antlerless":
   a.low>=4.5&&(repeated||management?.identity===id&&management.kind==="management-review")?"management":"trophy";
 const remaining=balance.remaining[kind];
 return {status:remaining?"eligible":"exhausted",kind,label:tagLabels[kind],
   remaining,year:balance.year,identity:id};
}
// Preflight is read-only. A caller must attach this receipt ONLY after a
// successful eligible recovery; it must recheck the current report list
// and clock at settlement. No reward/animal mutation happens here.
export function prepareTagReceipt(observation,history,harvests,tick){
 const p=tagPreview(observation,history,harvests,tick);
 if(p.status!=="eligible")return null;
 return {version:TAG_VERSION,year:p.year,kind:p.kind,identity:p.identity};
}

// Integration boundary for a proposed recovery report BEFORE any credit,
// XP, retirement or report insertion. Returns a new report or null; callers
// must persist the tagged report and the existing harvest transaction together.
export function taggedOhioRecovery(hunt,actor,report,observation,history,harvests,tick){
 if(hunt?.free!==true||hunt.ohio!==true||hunt.c!==OHIO_TAG_REGION||
    hunt.ghost||hunt.regional||hunt.trial||hunt.survey||hunt.started!==true||
    actor?.mode!=="down"||actor.paid||actor.spec?.name!=="Whitetail"||
    actor.record?.seed!==actor.genes?.seed||!seedId(actor.genes?.seed)||
    report?.c!==OHIO_TAG_REGION||report.legend||Object.hasOwn(report,"tag")||
    report.genes?.seed!==actor.genes.seed||report.genes.sex!==actor.genes.sex||
    observation?.identity!==actor.genes.seed||observation.sex!==actor.genes.sex||
    !Number.isFinite(actor.genes.age)||actor.genes.age<1)return null;
 const tag=prepareTagReceipt(observation,history,harvests,tick);
 if(!tag)return null;
 const candidate={...report,tag};
 return validTagReceipt(candidate)?candidate:null;
}

// Staged fictional regional Free Hunt management. No production launch,
// save mutation, permit purchase, currency award or campaign progression.
import {calendar} from "../src/population.js";
import {localCalendar} from "../src/v4RegionalCalendar.js";
import {huntingYear,tagLabels} from "../src/v4HuntingTags.js";
import {observedManagement,validStudies} from "../src/v4HerdManagement.js";
import {regionId,regionSlot} from "../src/v4RegionSlots.js";
import {expansionSiteForSlot} from "../src/v4ExpansionTerrain.js";
import {validRegionalWound,regionalWoundState} from "../src/v4RegionalWound.js";
import {collapseDelay,validContact} from "../src/impact.js";
import {validGenes} from "../src/genetics.js";
const nat=n=>Number.isSafeInteger(n)&&n>=0;
const seed=s=>typeof s==="string"&&/^[a-f0-9]{32}$/.test(s);
const text=s=>typeof s==="string"&&s.length>0;
const sex=s=>["Male","Female"].includes(s);
const band=v=>v&&Number.isFinite(v.low)&&Number.isFinite(v.high)&&v.low>=0&&v.high>=v.low;
const own=(o,k)=>Object.prototype.hasOwnProperty.call(o??{},k);
const plain=o=>!!o&&typeof o==="object"&&!Array.isArray(o)&&Object.getPrototypeOf(o)===Object.prototype;
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const kinds=["trophy","management","antlerless"];
// Exact biological deer-family labels only; no antlerless label for bears,
// birds, horned antelope or other animals. Add separately reviewed methods
// only after species-specific policy approval/calibration.
const cervids=new Set(["Whitetail","Mule","Elk","Moose","Caribou","Reindeer","Red stag","Red deer","Fallow deer","Sika deer","Wapiti","Brocket deer"]);
export const REGIONAL_TAG_VERSION=1;
export const regionalTagPolicyKey=(slot,name,revision)=>regionId(slot)+"/"+name+"/v"+revision;
export const regionalHuntingYear=(tick,slot)=>{
 if(slot===7||!regionId(slot))return null;
 const local=localCalendar(tick,slot);return local?huntingYear(local.localTick):null;
};
// Policy data is build-owned, not saved counters or player grants. No numeric
// default applies to all species/regions. Explicit reviewed policy enrollment
// is required later; archived revisions remain readable under identical IDs.
export function buildRegionalTagPolicyBook(entries=[]){
 if(!Array.isArray(entries))return null;
 const records=new Map(),active=new Map();
 for(const p of entries){
  if(!plain(p)||p.region===7||!regionId(p.region)||!cervids.has(p.species)||!nat(p.revision)||p.revision<1||
    p.id!==regionalTagPolicyKey(p.region,p.species,p.revision)||!nat(p.minimumAgeMonths)||p.minimumAgeMonths<12||
    p.minimumAgeMonths>120||!plain(p.allowance)||Object.keys(p.allowance).some(k=>!kinds.includes(k))||
    !nat(p.allowance.trophy)||!nat(p.allowance.antlerless)||p.allowance.trophy<1||p.allowance.antlerless<1||
    Object.values(p.allowance).some(n=>!nat(n)||n>200)||own(p.allowance,"management")&&p.species!=="Whitetail"||
    typeof p.active!=="boolean"||records.has(p.id)||p.adultFloor!==undefined&&(!plain(p.adultFloor)||Object.keys(p.adultFloor).some(k=>!sex(k))||!nat(p.adultFloor.Male)||!nat(p.adultFloor.Female)||p.adultFloor.Male>5||p.adultFloor.Female>5))return null;
  const key=p.region+"/"+p.species;
  if(p.active&&active.has(key))return null;
  const frozen=Object.freeze({...p,allowance:Object.freeze({...p.allowance}),...(p.adultFloor?{adultFloor:Object.freeze({...p.adultFloor})}:{})});
  records.set(p.id,frozen);if(p.active)active.set(key,frozen);
 }
 return Object.freeze({get:id=>records.get(id)??null,active:(slot,name)=>active.get(slot+"/"+name)??null});
}
function verifyAccess(verify,h){try{return typeof verify==="function"&&verify(h)===true;}catch{return false;}}
function ordinaryHunt(h){
 return h?.free===true&&h.started===true&&h.c!==7&&!!regionId(h.c)&&!h.ohio&&!h.ghost&&!h.regional&&!h.trial&&!h.survey&&!h.contract&&!h.hide&&!h.boss&&!h.expansionTrophy&&!h.requiredLegacyTrophy&&
  (h.c>=8?h.expansionFree===true:!h.expansionFree);
}
// Legacy visitor landscapes currently have no stable report site. Do not
// mistake the random encounter h.i for a physical site. Expansion site is
// exact; later verified legacy viewpoints require their own binding revision.
function siteForHunt(h){
 if(h.c<8)return null;
 const site=h.expansionField?.site,field=expansionSiteForSlot(h.c,site);
 return field&&field.id===h.expansionField.id?site:undefined;
}
function validSite(slot,site){return slot<8?site===null:!!expansionSiteForSlot(slot,site);}
const excludedReport=r=>!!r?.legend||r?.expansionTrophy!==undefined||r?.requiredLegacyTrophy!==undefined||r?.tag!==undefined||r?.trial!==undefined;
function ageExact(ageMonths){return Math.floor(ageMonths/12*10)/10;}
function localManagementHistory(resident,tick,slot){
 if(!validStudies(resident,tick))return [];
 const years=new Map();
 for(const v of resident.studies??[]){
  if(v.stage!=="Hard"||!v.rack)continue;
  const season=regionalHuntingYear(v.tick,slot);
  years.set(season,{identity:resident.seed,species:"Whitetail",sex:"Male",stage:"Hard",observed:true,season,
   ageYears:{low:v.age[0],high:v.age[1]},rackInches:{low:v.rack[0],high:v.rack[1]}});
 }
 return [...years.values()];
}
function receiptShape(r,policy){
 const slot=regionSlot(r?.regionId);
 if(!plain(r)||!policy||r.version!==REGIONAL_TAG_VERSION||r.policyId!==policy.id||slot!==policy.region||
    r.species!==policy.species||!seed(r.identity)||!sex(r.sex)||!nat(r.issueTick)||!Number.isSafeInteger(r.born)||
    !nat(r.ageMonths)||r.ageMonths!==r.issueTick-r.born||r.ageMonths<policy.minimumAgeMonths||
    !nat(r.year)||r.year!==regionalHuntingYear(r.issueTick,slot)||!validSite(slot,r.site)||
    !own(policy.allowance,r.kind)||policy.allowance[r.kind]===0||
    !band(r.observedAge)||r.observedAge.low<policy.minimumAgeMonths/12||
    (r.sex==="Female"?r.kind!=="antlerless":r.kind==="antlerless")||
    Object.keys(r).some(k=>!["version","policyId","regionId","site","species","identity","sex","issueTick","born","ageMonths","year","kind","observedAge","managementEvidence"].includes(k)))return false;
 if(r.kind==="management")return policy.species==="Whitetail"&&Array.isArray(r.managementEvidence)&&r.managementEvidence.length===2&&observedManagement(r.managementEvidence,r.identity,r.year);
 return !own(r,"managementEvidence");
}
export function verifyRegionalTagReport(report,book,speciesTable){
 const r=report?.regionalTag,policy=book?.get(r?.policyId);
 if(!receiptShape(r,policy)||excludedReport(report)||!Array.isArray(speciesTable)||
    report.c!==policy.region||!nat(report.id)||speciesTable[report.id]?.name!==r.species||
    (r.site===null?report.site!==undefined&&report.site!==null:report.site!==r.site)||
    !validGenes(report.genes)||report.genes.seed!==r.identity||report.genes.sex!==r.sex||
    Math.abs(report.genes.age-ageExact(r.ageMonths))>1e-8||report.genes.age<r.observedAge.low||report.genes.age>r.observedAge.high||!text(report.bodyVersion)||
    !Array.isArray(report.impacts)||!report.impacts.length||!Array.isArray(report.zones)||report.zones.length!==report.impacts.length||
    !report.impacts.every((hit,i)=>validContact(hit)&&hit.zone===report.zones[i]))return false;
 return true;
}
// A fatal pre-recovery flight can reserve its original year's ticket, like
// Ohio. The canonical regional wound schema does NOT yet persist this
// additional field. This pure validator explicitly strips only the proposed
// tag field and checks the existing wound/state; it grants no save migration.
function pendingReceipt(w,slot,name,record,book){
 const wound=record?.regionalWound;if(!own(wound,"regionalTag"))return null;
 const {regionalTag:r,...canonical}=wound,policy=book?.get(r?.policyId),{tick}=calendar(w);
 if(!receiptShape(r,policy)||policy.region!==slot||r.species!==name||r.identity!==record.seed||r.sex!==record.sex||
    r.born!==record.born||r.ageMonths!==canonical.ageMonths||r.site!==canonical.site||r.issueTick!==record.born+canonical.ageMonths||
    canonical.originJob!==null||!validRegionalWound(canonical,record,slot,w.seconds,tick))return false;
 const condition=regionalWoundState(canonical,w.seconds);
 if(!condition||condition.status!=="down"&&!(condition.status==="wounded"&&collapseDelay(canonical.hp,canonical.bleed)!==undefined))return false;
 return r;
}
function getTick(account){
 if(!account?.wildlife||!Number.isFinite(account.wildlife.seconds)||account.wildlife.seconds<0||
    account.wildlife.bioSeconds!==undefined&&(!Number.isFinite(account.wildlife.bioSeconds)||account.wildlife.bioSeconds<0))return null;
 const t=calendar(account.wildlife).tick;return nat(t)?t:null;
}
// Count existing immutable receipts, including fatal held flights, without
// saving a counter. Policy revision changes cannot reset annual usage.
function ledger(account,book,speciesTable,except=null){
 const tick=getTick(account);if(tick===null||!Array.isArray(account.harvests)||!book||!Array.isArray(speciesTable))return null;
 const seen=new Set(),counts=new Map(),harvestCounts=new Map(),entries=[];
 for(const report of account.harvests)if(seed(report?.genes?.seed))harvestCounts.set(report.genes.seed,(harvestCounts.get(report.genes.seed)??0)+1);
 function add(r,policy,archived){
  if(r.issueTick>tick||seen.has(r.identity)||archived&&harvestCounts.get(r.identity)!==1||!archived&&harvestCounts.has(r.identity))return false;
  seen.add(r.identity);
  entries.push({r,policy});return true;
 }
 for(const report of account.harvests)if(own(report,"regionalTag")){
  if(!verifyRegionalTagReport(report,book,speciesTable)||!add(report.regionalTag,book.get(report.regionalTag.policyId),true))return null;
 }
 for(const [raw,region] of Object.entries(account.wildlife.regions??{})){
  const slot=Number(raw);
  for(const [name,group] of Object.entries(region??{}))if(Array.isArray(group))for(const record of group){
   if(record===except)continue;
   // A retired, harvested resident must not persist with the same ID.
   if(seen.has(record.seed))return null;
   const r=pendingReceipt(account.wildlife,slot,name,record,book);
   if(r===false||r&&!add(r,book.get(r.policyId),false))return null;
  }
 }
 // Validate in issuance order, not recovery order: a late-recovered held
 // tag can predate recently recovered animals. A policy decrease cannot
 // invalidate formerly legitimate usage, but limits every new issuance.
 for(const {r,policy} of entries.sort((a,b)=>a.r.issueTick-b.r.issueTick||a.policy.revision-b.policy.revision||a.r.identity.localeCompare(b.r.identity))){
  const key=r.regionId+"/"+r.species+"/"+r.year,row=counts.get(key)??{trophy:0,management:0,antlerless:0};
  if(++row[r.kind]>policy.allowance[r.kind])return null;
  counts.set(key,row);
 }
 return {tick,seen,counts,harvestCounts};
}
export function regionalTagBalance(account,book,speciesTable,slot,name){
 const policy=book?.active(slot,name),l=ledger(account,book,speciesTable);
 if(!policy||!l)return null;
 const year=regionalHuntingYear(l.tick,slot),row=l.counts.get(regionId(slot)+"/"+name+"/"+year);
 const remaining=Object.fromEntries(Object.entries(policy.allowance).map(([k,limit])=>[k,Math.max(0,limit-(row?.[k]??0))]));
 return {year,remaining,policyId:policy.id};
}
function actorBinding(account,h,actor,speciesTable){
 const slot=h?.c,name=actor?.spec?.name,g=actor?.genes,r=actor?.record,group=account?.wildlife?.regions?.[slot]?.[name];
 if(!ordinaryHunt(h)||actor?.target!==true||!Array.isArray(h.species)||!h.species.includes(actor?.spec)||!Array.isArray(speciesTable)||!speciesTable.includes(actor?.spec)||
    !Array.isArray(group)||!group.includes(r)||!seed(r?.seed)||r.seed!==g?.seed||r.dna!==g.dna||r.sex!==g.sex||
    !validGenes(g)||!Number.isSafeInteger(r.born)||actor.paid||actor.naturalLoss)return null;
 const site=siteForHunt(h);if(site===undefined)return null;
 return {slot,name,g,r,site};
}
// Fictional low-density adult pool safeguard for explicitly reviewed sparse
// species policies. Count only actual present, healthy eligible adult
// residents of that sex, never a hidden guessed herd or real-world law.
export function regionalAdultFloorAllows(policy,tick,record,group,additionalReserved=0){
 if(!policy?.adultFloor)return true;
 if(!nat(tick)||!Array.isArray(group)||!group.includes(record)||!sex(record?.sex)||!nat(additionalReserved))return false;
 const count=group.filter(r=>r!==record&&r.sex===record.sex&&Number.isSafeInteger(r.born)&&tick-r.born>=policy.minimumAgeMonths&&
   r.health>.65&&!r.regionalWound&&!r.injury).length;
 return count-additionalReserved>=policy.adultFloor[record.sex];
}
function eligibility({account,h,actor,observation,book,speciesTable,verifyFreeHunt},except=null){
 const policy=book?.active(h?.c,actor?.spec?.name);
 if(!policy)return {status:"not-applicable",reason:"No approved regional tag policy"};
 if(!verifyAccess(verifyFreeHunt,h))return {status:"unavailable",reason:"Verified completed-region Free Hunt required"};
 const bound=actorBinding(account,h,actor,speciesTable);
 const l=ledger(account,book,speciesTable,except);
 if(!bound||!l)return {status:"unavailable",reason:"Regional tag record unavailable"};
 const held=pendingReceipt(account.wildlife,bound.slot,bound.name,bound.r,book);
 if(held===false)return {status:"unavailable",reason:"Invalid pending recovery"};
 if(held&&!except)return {status:"restricted",reason:"Recovery pending"};
 if(l.harvestCounts.has(bound.r.seed)||l.seen.has(bound.r.seed))return {status:"restricted",reason:"Already harvested or reserved"};
 const ageMonths=l.tick-bound.r.born;
 if(ageMonths<policy.minimumAgeMonths)return {status:"restricted",reason:"Young wildlife protected"};
 if(Math.abs(bound.g.age-ageExact(ageMonths))>1e-8)return {status:"unconfirmed",reason:"Re-identify animal"};
 if(!observation||observation.live!==true||observation.tick!==l.tick||observation.identity!==bound.r.seed||
    observation.species!==bound.name||observation.sex!==bound.r.sex||!Number.isFinite(observation.seconds)||observation.seconds<1.5)
  return {status:"unconfirmed",reason:"Identify animal"};
 if(!band(observation.ageYears)||observation.ageYears.low<policy.minimumAgeMonths/12||bound.g.age<observation.ageYears.low||bound.g.age>observation.ageYears.high)return {status:"unconfirmed",reason:"Study age"};
 if(!regionalAdultFloorAllows(policy,l.tick,bound.r,account.wildlife.regions[bound.slot][bound.name]))return {status:"restricted",reason:"Herd recovery · Protect remaining adults"};
 // A tag preflight never reveals hidden age, score or genetics.
 const year=regionalHuntingYear(l.tick,bound.slot),history=localManagementHistory(bound.r,l.tick,bound.slot);
 const manage=policy.species==="Whitetail"&&policy.allowance.management>0&&bound.r.sex==="Male"&&
   observedManagement(history,bound.r.seed,year);
 const kind=bound.r.sex==="Female"?"antlerless":manage?"management":"trophy";
 const row=l.counts.get(regionId(bound.slot)+"/"+bound.name+"/"+year);
 const remaining=Math.max(0,(policy.allowance[kind]??0)-(row?.[kind]??0));
 const status=remaining?"eligible":"exhausted";
 const plan={version:REGIONAL_TAG_VERSION,policyId:policy.id,regionId:regionId(bound.slot),site:bound.site,species:bound.name,
  identity:bound.r.seed,sex:bound.r.sex,issueTick:l.tick,born:bound.r.born,ageMonths,year,kind,
  observedAge:{low:observation.ageYears.low,high:observation.ageYears.high},
  ...(manage?{managementEvidence:history.filter(x=>x.season===year||x.season===year-1)}:{})};
 return {status,kind,remaining,year,label:bound.name==="Whitetail"?tagLabels[kind]:kind==="antlerless"?tagLabels.antlerless:"Trophy",...(status==="eligible"?{ticket:Object.freeze(plan)}:{})};
}
export function preflightRegionalTag(args){return eligibility(args);}
export function regionalTagInspection(args){
 const p=eligibility(args);
 return p.kind?{status:p.status,label:p.label+" tag",detail:p.remaining+" left",kind:p.kind,remaining:p.remaining}:{status:p.status,label:"Tag",detail:p.reason};
}
// Protect the final tag from a multi-target volley: provisional tickets are
// checked together before any ammo, contact or money. No writes.
export function preflightRegionalVolley(args,actors){
 if(!Array.isArray(actors)||!actors.length)return null;
 const tickets=[],reserved=new Set(),used=new Map(),reservedSex=new Map();
 for(const entry of actors){
  const p=eligibility({...args,actor:entry.actor,observation:entry.observation});
  if(p.status!=="eligible"||reserved.has(p.ticket.identity))return {error:p.reason??"Regional tags unavailable"};
  const key=p.ticket.regionId+"/"+p.ticket.species+"/"+p.kind,n=(used.get(key)??0)+1;
  if(n>p.remaining)return {error:"Regional tags exhausted"};
  const sexKey=p.ticket.regionId+"/"+p.ticket.species+"/"+p.ticket.sex,already=reservedSex.get(sexKey)??0;
  const policy=args.book?.active(args.h.c,p.ticket.species),group=args.account.wildlife?.regions?.[args.h.c]?.[p.ticket.species];
  if(!regionalAdultFloorAllows(policy,p.ticket.issueTick,entry.actor.record,group,already))return {error:"Herd recovery · Protect remaining adults"};
  reservedSex.set(sexKey,already+1);used.set(key,n);reserved.add(p.ticket.identity);tickets.push(p.ticket);
 }
 return {tickets:Object.freeze(tickets)};
}
// Prepare a candidate fatal-flight hold without touching the resident. This
// requires a live valid wound and same exact preflight; future integration
// must update the canonical wound/save schema before ever persisting it.
export function prepareRegionalTagHold(args,ticket){
 const {account,h,actor,book,speciesTable}=args??{},b=actorBinding(account,h,actor,speciesTable);
 if(!b||b.slot<8||!b.r.regionalWound||own(b.r.regionalWound,"regionalTag"))return null;
 const fresh=eligibility(args);
 if(fresh.status!=="eligible"||!same(ticket,fresh.ticket))return null;
 const wound={...b.r.regionalWound,regionalTag:JSON.parse(JSON.stringify(ticket))};
 const candidate={...b.r,regionalWound:wound};
 return pendingReceipt(account.wildlife,b.slot,b.name,candidate,book)?wound:null;
}
// Called BEFORE the existing atomic harvest retires the actor or credits XP.
// Returns detached candidate report + exact original ledger length. Caller
// must insert/persist alongside existing wallet/lineage transaction or roll
// back. A second invocation against the appended archive necessarily fails.
export function prepareRegionalTagRecoveryWitness({account,h,actor,ticket,observation,book,speciesTable,verifyFreeHunt}={}){
 const b=actorBinding(account,h,actor,speciesTable);
 if(!b||!verifyAccess(verifyFreeHunt,h)||actor.mode!=="down"||actor.settled!==true)return null;
 const held=pendingReceipt(account.wildlife,b.slot,b.name,b.r,book);
 if(held===false)return null;
 let t=ticket;
 if(held){
  if(t&&!same(t,held))return null;t=held;
  const {regionalTag,...wound}=b.r.regionalWound;
  if(regionalWoundState(wound,account.wildlife.seconds)?.status!=="down")return null;
 }else{
  const fresh=eligibility({account,h,actor,observation,book,speciesTable,verifyFreeHunt});
  if(fresh.status!=="eligible"||!same(t,fresh.ticket))return null;
 }
 const policy=book?.get(t?.policyId),l=ledger(account,book,speciesTable,b.r);
 if(!receiptShape(t,policy)||!l||l.harvestCounts.has(t.identity)||l.seen.has(t.identity)||t.identity!==b.r.seed||
    t.site!==b.site||t.regionId!==regionId(b.slot)||t.species!==b.name||t.sex!==b.r.sex||t.born!==b.r.born)return null;
 const key=t.regionId+"/"+t.species+"/"+t.year,row=l.counts.get(key);
 if((row?.[t.kind]??0)>=(policy.allowance[t.kind]??0))return null;
 // Frozen private snapshot, taken while the actual resident still exists.
 const priorHarvestCount=account.harvests.length,id=speciesTable.indexOf(actor.spec),identity=b.r.seed,region=b.slot;
 const captured=JSON.parse(JSON.stringify({genes:b.g,bodyVersion:actor.bodyVersion,impacts:actor.impacts,zones:actor.zones,tag:t}));
 const bindReport=report=>{
  if(!verifyAccess(verifyFreeHunt,h)||excludedReport(report)||own(report,"regionalTag")||report?.c!==region||report.id!==id||
   !same(report.genes,captured.genes)||report.bodyVersion!==captured.bodyVersion||!same(report.impacts,captured.impacts)||!same(report.zones,captured.zones))return null;
  const tagged={...report,regionalTag:JSON.parse(JSON.stringify(captured.tag))};
  if(!verifyRegionalTagReport(tagged,book,speciesTable))return null;
  return {report:tagged,receipt:tagged.regionalTag,priorHarvestCount};
 };
 return Object.freeze({priorHarvestCount,identity,region,species:b.name,bindReport});
}
export function settleRegionalTag(args={}){
 const witness=prepareRegionalTagRecoveryWitness(args);
 return witness?.bindReport(args.report)??null;
}
// Save validator for additive tagged schema. No tag field in older formats
// means no retroactive charges. Current production saves do not call this.
export function validRegionalTagArchive(account,book,speciesTable){
 if(!Array.isArray(account?.harvests))return false;
 const has=account.harvests.some(r=>own(r,"regionalTag"))||Object.values(account.wildlife?.regions??{}).some(region=>Object.values(region??{}).some(group=>Array.isArray(group)&&group.some(r=>own(r?.regionalWound,"regionalTag"))));
 return !has||!!ledger(account,book,speciesTable);
}

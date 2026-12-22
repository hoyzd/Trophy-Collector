import {validRequiredFieldEvidence,validRequiredFieldConditions} from "./v4RequiredFieldEvidence.js";
import {consumeTrackEvidence} from "./tracks.js";
import {matches as objectiveFactsMatch} from "./v4Objectives.js";
// Pure objective evaluator for the expansion bridge. Events must be emitted
// by trusted field gameplay, not read from editable saves or UI requests.
const kinds=new Set(["sighting","harvest","track","evidence","shed"]);
const natural=n=>Number.isSafeInteger(n)&&n>=0;
const text=s=>typeof s==="string"&&s.trim().length>0;
const plain=o=>o!==null&&typeof o==="object"&&!Array.isArray(o);
const common=["species","site","sites"];
const facts={sighting:["mode","sex","minAge","minDistanceM","maxDistanceM","minHour","maxHour","weather"],harvest:["sex","minAge","maxHits","minDistanceM","maxDistanceM","minHour","maxHour","weather"],track:["minHour","maxHour","weather"],shed:[],evidence:["evidenceId"]};
function validRequirement(r){
 if(!plain(r)||!kinds.has(r.kind)||!natural(r.count)||r.count<1||r.count>5||!plain(r.where))return false;
 if(r.distinctBy!==(r.kind==="evidence"?"evidenceId":"animalId"))return false;
 const w=r.where;
 if(!text(w.species)||(!natural(w.site)&&!(Array.isArray(w.sites)&&w.sites.length&&w.sites.every(natural))))return false;
 if(w.site!==undefined&&!natural(w.site)||w.sites!==undefined&&(!Array.isArray(w.sites)||!w.sites.length||!w.sites.every(natural)))return false;
 if(r.kind==="evidence"&&(!text(w.evidenceId)||r.count!==1))return false;
 for(const [k,v] of Object.entries(w)){
  if(!common.includes(k)&&!facts[r.kind].includes(k))return false;
  if(common.includes(k))continue;
  if(["mode","sex","weather","evidenceId"].includes(k)?!text(v):typeof v!=="number"||!Number.isFinite(v)||v<0)return false;
  if(k==="maxHits"&&(!natural(v)||v<1))return false;
  if(k==="minHour"&&v>=24||k==="maxHour"&&v>24)return false;
 }
 for(const [a,b] of [["minDistanceM","maxDistanceM"],["minHour","maxHour"]])if(w[a]!==undefined&&w[b]!==undefined&&w[a]>w[b])return false;
 return true;
}
export function validObjective(o){
 return plain(o)&&Array.isArray(o.protect)&&o.protect.every(text)&&Array.isArray(o.requirements)&&o.requirements.length>0&&o.requirements.every(validRequirement)&&
 !o.requirements.some(r=>r.kind==="harvest"&&o.protect.includes(r.where.species));
}
export function validateRegion(d){
 if(!plain(d)||!text(d.id)||!Array.isArray(d.gates)||d.gates.length!==5)return false;
 const ids=new Set();
 for(const g of d.gates){
  if(!plain(g)||!Array.isArray(g.contracts)||g.contracts.length!==8||!text(g.trophy))return false;
  for(const id of [...g.contracts,g.trophy]){
   if(!text(id)||!id.startsWith(d.id+".")||ids.has(id))return false;
   ids.add(id);
  }
 }
 return true;
}
function validEvent(e,session){
 if(!plain(e)||e.sessionId!==session.id||e.region!==session.region||!kinds.has(e.kind)||!natural(e.site)||!text(e.species))return false;
 if(e.kind==="evidence")return text(e.evidenceId);
 if(!text(e.animalId))return false;
 if(e.kind==="harvest")return natural(e.weapon)&&natural(e.hits)&&e.hits>0&&e.recovered===true;
 return true;
}
function matches(r,e){return e.kind===r.kind&&objectiveFactsMatch(e,r.where);}

export function evaluateObjective(objective,session){
 if(!validObjective(objective)||!plain(session)||!text(session.id)||!natural(session.region)||!Array.isArray(session.events))return null;
 // Invalid or foreign events do not count. An invalid same-session harvest
 // blocks success rather than hiding a potentially forbidden impact.
 const relevant=session.events.filter(e=>e?.sessionId===session.id&&e.region===session.region);
 const events=relevant.filter(e=>validEvent(e,session));
 const failed=relevant.some(e=>e.kind==="harvest"&&(!validEvent(e,session)||e.protected===true||objective.protect.includes(e.species)||!objective.requirements.some(r=>r.kind==="harvest"&&r.where.species===e.species)));
 const progress=objective.requirements.map(r=>{
  const distinct=new Set(events.filter(e=>matches(r,e)).map(e=>e[r.distinctBy]));
  return {kind:r.kind,count:Math.min(r.count,distinct.size),required:r.count};
 });
 return {failed,complete:!failed&&progress.every(r=>r.count>=r.required),progress};
}
export const expansionObjectiveEngine=Object.freeze({validObjective,validateRegion,evaluateObjective});

// Runtime-owned, single-use field sessions. Only canonical field callbacks
// may record observations; this is not an API for UI or save data.
export function createExpansionSessionBook(){
 const used=new Set();
 return Object.freeze({
  start({id,region,sites,assess,objective}={}){
   if(!text(id)||used.has(id)||!natural(region)||!Array.isArray(sites)||
      !sites.length||!sites.every(natural)||typeof assess!=="function")return null;
   used.add(id);
   if(objective!==undefined&&!validObjective(objective))return null;
   const rules=objective?JSON.parse(JSON.stringify(objective.requirements)):null;
   const counted=rules?.map(()=>new Set());
   const allowedSites=new Set(sites),events=[],harvested=new Set();
   let closed=false,invalidHarvest=false,finalResult=null;
   const progress=()=>{
    if(closed)return null;
    const result=assess({id,region,events:events.map(e=>({...e}))});
    if(!result)return null;
    return invalidHarvest?{...result,failed:true,complete:false}:result;
   };
   const copyResult=result=>result===null?null:JSON.parse(JSON.stringify(result));
   const finish=()=>{if(closed)return null;try{
    finalResult=copyResult(progress());
    if(finalResult?.complete===true&&finalResult.failed===false)
      finalResult.proof={id,region,events:events.map(e=>({...e}))};
    return copyResult(finalResult);
   }finally{closed=true;}};
   return Object.freeze({
    progress,
    completedResult:()=>closed?copyResult(finalResult):null,
    record(payload){
     if(closed||!plain(payload)||!kinds.has(payload.kind))return false;
     // Session identity comes from the launch, not from a mutable payload.
     const e={sessionId:id,region,kind:payload.kind};
     for(const key of ["site","species","animalId","evidenceId","mode","sex","age",
       "distanceM","hour","weather","hits","weapon","recovered","protected","sceneKind","sceneRevision"]){
      const value=payload[key];
      if(["string","number","boolean"].includes(typeof value))e[key]=value;
     }
     if(payload.kind==="track"&&plain(payload.trackWitness)){try{e.trackWitness=JSON.parse(JSON.stringify(payload.trackWitness));}catch{return false;}}
     if(payload.kind==="evidence"&&plain(payload.artifact)){try{const raw=JSON.stringify(payload.artifact);if(raw.length>4096)return false;e.artifact=JSON.parse(raw);}catch{return false;}}
     if((payload.sessionId!==undefined&&payload.sessionId!==id)||
        (payload.region!==undefined&&payload.region!==region)||
        !allowedSites.has(e.site)||!validEvent(e,{id,region})){
      if(e.kind==="harvest")invalidHarvest=true;
      return false;
     }
     if(e.kind==="harvest"){
      // The first recovered harvest is authoritative; a replay cannot
      // alter the weapon, number of hits or other objective facts.
      if(harvested.has(e.animalId))return false;
      harvested.add(e.animalId);
     }
     if(rules&&e.kind!=="harvest"){
       let novel=false;
       rules.forEach((r,i)=>{if(matches(r,e)&&counted[i].size<r.count&&!counted[i].has(e[r.distinctBy])){counted[i].add(e[r.distinctBy]);novel=true;}});
       if(!novel)return false;
     }
     events.push(e);
     return true;
    },
    finish,
    abandon(){if(closed)return false;closed=true;events.length=0;return true;}
   });
  }
 });
}

// Accept only a real, living resident identified by the field engine.
// A caller supplies the actual unobstructed binocular hit, never a UI estimate.
export function recordExpansionSighting(session,actor,{site,distanceM,ageMonths,weather,hour}={}){
 if(!session||typeof session.record!=="function"||!actor||actor.mode==="down"||
    !text(actor.record?.seed)||!text(actor.spec?.name)||!natural(site)||
    !Number.isFinite(distanceM)||distanceM<0)return false;
 const e={kind:"sighting",animalId:actor.record.seed,species:actor.spec.name,site,distanceM};
 if(text(actor.mode))e.mode=["graze","feed"].includes(actor.mode)?"feeding":actor.mode;
 if(text(actor.record.sex))e.sex=actor.record.sex;
 if(Number.isFinite(ageMonths)&&ageMonths>=0)e.age=ageMonths/12;
 if(text(weather))e.weather=weather;
 if(Number.isFinite(hour)&&hour>=0&&hour<24)e.hour=hour;
 return session.record(e);
}

// Called only after the canonical harvest path has retired the resident,
// marked it paid and returned its actual saved trophy record.
export function recordExpansionHarvest(session,actor,report,{site,region,speciesId,weapon,distanceM,ageMonths,weather,hour,jobId}={}){
 if(!session||typeof session.record!=="function"||!actor||actor.mode!=="down"||
    actor.paid!==true||!text(actor.record?.seed)||!text(actor.spec?.name)||
    !report||report.genes?.seed!==actor.genes?.seed||report.c!==region||
    !natural(speciesId)||report.id!==speciesId||!natural(weapon)||report.gun!==weapon||
    !natural(site)||report.site!==site||!Number.isFinite(distanceM)||distanceM<0||
    report.distance!==Math.round(distanceM)||!Array.isArray(report.impacts)||
    !report.impacts.length||!Array.isArray(report.zones)||
    report.zones.length!==report.impacts.length||report.impacts.some((hit,i)=>!hit||hit.zone!==report.zones[i]))return false;
 if(jobId!==undefined&&(!validRequiredFieldEvidence(report,jobId)||!validRequiredFieldConditions(report.requiredFieldConditions)||
  report.requiredFieldEvidence.born!==actor.record.born||report.requiredFieldEvidence.distanceM!==distanceM||report.requiredFieldEvidence.ageMonths!==ageMonths||
  report.requiredFieldConditions.hour!==hour||report.requiredFieldConditions.weather!==weather))return false;
 const e={kind:"harvest",animalId:actor.record.seed,species:actor.spec.name,
   site,weapon,distanceM,hits:report.impacts.length,recovered:true};
 if(text(actor.record.sex))e.sex=actor.record.sex;
 if(Number.isFinite(ageMonths)&&ageMonths>=0)e.age=ageMonths/12;
 if(text(weather))e.weather=weather;
 if(Number.isFinite(hour)&&hour>=0&&hour<24)e.hour=hour;
 return session.record(e);
}

export function validExpansionTrackWitness(w,e){
 return plain(w)&&plain(e)&&Object.keys(w).every(k=>["version","animalId","species","site","x","z","laidAt","drawnAt","readAt","distanceM","clear"].includes(k))&&w.version===1&&w.clear===true&&text(w.animalId)&&text(w.species)&&w.animalId===e.animalId&&w.species===e.species&&w.site===e.site&&natural(w.site)&&w.site<6&&
  [w.x,w.z,w.laidAt,w.drawnAt,w.readAt,w.distanceM].every(Number.isFinite)&&w.laidAt>=0&&w.drawnAt>=w.laidAt&&w.readAt>=w.drawnAt&&w.readAt-w.laidAt<10&&w.distanceM>0;
}
export function recordExpansionTrack(session,mark,{site,hour,weather}={}){
 if(!session||typeof session.record!=="function"||!text(mark?.animalId)||!text(mark?.species)||!natural(site)||!Number.isFinite(mark.ageSeconds)||mark.ageSeconds<0||mark.ageSeconds>=10)return false;
 const e={kind:"track",animalId:mark.animalId,species:mark.species,site},witness=consumeTrackEvidence(mark);
 if(!validExpansionTrackWitness(witness,e)||witness.readAt-witness.laidAt!==mark.ageSeconds)return false;
 e.trackWitness=witness;
 if(text(weather))e.weather=weather;
 if(Number.isFinite(hour)&&hour>=0&&hour<24)e.hour=hour;
 return session.record(e);
}

// A shed proof comes from the actual collection callback, after persistence.
export function recordExpansionShed(session,item,saved,{region,site}={}){
 if(!session||typeof session.record!=="function"||!item||!saved||!natural(region)||!natural(site)||
 region<8||item.c!==region||item.site!==site||saved.c!==region||saved.site!==site||
 !text(item.genes?.seed)||item.genes.seed!==saved.genes?.seed||!text(item.species)||saved.species!==item.species||
 ![-1,1].includes(item.side)||saved.side!==item.side||!natural(item.season)||saved.season!==item.season||
 !natural(saved.date)||!natural(item.tick)||saved.tick!==item.tick||item.genes.feature!=="Antler")return false;
 return session.record({kind:"shed",animalId:item.genes.seed,species:item.species,site});
}

export function recordExpansionEvidence(session,artifact,{region,site}={}){
 if(!session||typeof session.record!=="function"||artifact?.kind!=="field-record"||artifact.region!==region||artifact.site!==site||!natural(region)||!natural(site)||!text(artifact.id)||!text(artifact.species)||!Number.isFinite(artifact.distanceM)||artifact.distanceM<=0)return false;
 return session.record({kind:"evidence",evidenceId:artifact.id,species:artifact.species,site,
  ...(typeof artifact.jobId==="string"&&typeof artifact.viewRevision==="string"?{artifact}: {})});
}

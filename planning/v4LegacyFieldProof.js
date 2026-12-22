// Staged legacy field callback adapter. It maps the SAME real resident,
// visible track, saved harvest and collected shed used by the current game.
// No UI event, old progress counter or historical report creates a session.
// Port this module with the reviewed legacy launch route; it cannot launch,
// award, persist, or change a live save by itself. Offline snapshots cannot
// cryptographically authenticate someone forging an entire save; validation
// still checks exact identities, archived report/shed, and observed facts.
import {consumeTrackEvidence} from "../src/tracks.js";
import {validGenes} from "../src/genetics.js";
import {validContact} from "../src/impact.js";
import {calendar} from "../src/population.js";
import {validCameraHistory} from "../src/v4CameraHistory.js";
import {conditions} from "../src/farm.js";

const plain=x=>x!==null&&typeof x==="object"&&!Array.isArray(x)&&Object.getPrototypeOf(x)===Object.prototype;
const nat=n=>Number.isSafeInteger(n)&&n>=0;
const finite=n=>typeof n==="number"&&Number.isFinite(n)&&n>=0;
const id=s=>typeof s==="string"&&s.trim().length>0&&s.length<=256;
const seed=s=>typeof s==="string"&&/^[a-f0-9]{32}$/.test(s);
const siteIndex=n=>nat(n)&&n<6;
const regionIndex=n=>nat(n)&&n<8;
const sex=s=>s==="Male"||s==="Female";
const copy=x=>JSON.parse(JSON.stringify(x));
function same(a,b){
 if(a===b)return true;
 if(Array.isArray(a)&&Array.isArray(b))return a.length===b.length&&a.every((v,i)=>same(v,b[i]));
 if(!plain(a)||!plain(b))return false;
 const k=Object.keys(a);
 return k.length===Object.keys(b).length&&k.every(x=>Object.hasOwn(b,x)&&same(a[x],b[x]));
}
const allowedZones=new Set(["Body","Head","Neck","Lungs","Heart","Horns","Abdomen"]);
const mode=m=>["graze","feed"].includes(m)?"feeding":m;
function optionalFacts(f){
 return {...(id(f?.weather)?{weather:f.weather}:{}),...(finite(f?.hour)&&f.hour<24?{hour:f.hour}:{})};
}
function geneFacts(g){
 return {...(sex(g.sex)?{sex:g.sex}:{}),...(finite(g.age)?{age:g.age}:{}),
 ...(finite(g.metrics?.points)?{points:g.metrics.points}:{}),...(finite(g.score)?{score:g.score}:{}),
 ...(finite(g.kg)?{weightKg:g.kg}:{}),...(id(g.coat)?{coat:g.coat}:{}),
 ...(id(g.stage)?{stage:g.stage}:{}),...(id(g.form)?{form:g.form}:{})};
}
function validObservation(o){
 return plain(o)&&finite(o.at)&&nat(o.tick)&&siteIndex(o.site)&&
  (o.weather===undefined||id(o.weather))&&(o.hour===undefined||finite(o.hour)&&o.hour<24);
}
function cameraSnapshot(w,identity,individualSex){
 const farm=w?.farm,history=farm?.cameraHistory;
 if(!history||!validCameraHistory(history,w.seconds,calendar(w).tick,farm.plots?.length??0))return [];
 const item=history[identity];
 if(!item||item.sex!==individualSex)return [];
 // Retain only the first exposure at each independent site. No image bytes
 // or inferred trip/route. History can later trim; this captured evidence
 // stays with the single field receipt, not the mutable trail-camera store.
 const visits=new Map();
 for(const v of item.visits)if(!visits.has(v.site))visits.set(v.site,{site:v.site,at:v.at,entered:v.entered,tick:v.tick,ageMonths:v.ageMonths});
 return [...visits.values()].sort((a,b)=>a.at-b.at);
}
function cameraFacts(source,individualSex){
 const {cameraVisits:visits,observation:o,animalId,born}=source;
 if(!Array.isArray(visits)||visits.length>6||visits.some(v=>!siteIndex(v?.site))||new Set(visits.map(v=>v?.site)).size!==visits.length)return null;
 if(visits.length&&!validCameraHistory({[animalId]:{sex:individualSex,visits}},o.at,o.tick,6))return null;
 if(visits.some(v=>v.tick-v.ageMonths!==born))return null;
 return visits.map(v=>v.site);
}
function base(source,sessionId,eventId){
 return {id:eventId,sessionId,region:source.region,kind:source.kind,site:source.observation.site,
 species:source.species,...optionalFacts(source.observation)};
}
function archiveKey(record,kind){
 const key={animalId:record.genes?.seed,region:record.c,site:record.site,date:record.date};
 return kind==="harvest"?{...key,speciesId:record.id}:{...key,species:record.species,side:record.side,tick:record.tick,season:record.season};
}
function resolveArchive(state,source){
 const list=source.kind==="harvest"?state.freeHunt.harvests:state.freeHunt.wildlife?.sheds;
 if(!plain(source.archive)||!Array.isArray(list))return null;
 const matches=list.filter(r=>r?.genes&&same(archiveKey(r,source.kind),source.archive));
 return matches.length===1?matches[0]:null;
}
// Only an actual newly settled required-field recovery may issue this
// additive report extension. Historical ordinary harvest reports remain
// valid outside the campaign, but cannot fabricate exact range/age evidence.
export function validRequiredFieldEvidence(report,jobId){
 const e=report?.requiredFieldEvidence;
 return plain(e)&&e.version===1&&regionIndex(e.region)&&siteIndex(e.site)&&
  e.region===report.c&&e.site===report.site&&seed(e.animalId)&&e.animalId===report.genes?.seed&&
  Number.isSafeInteger(e.born)&&nat(e.observedAtTick)&&e.born<=e.observedAtTick&&nat(e.ageMonths)&&
  e.ageMonths===e.observedAtTick-e.born&&finite(e.distanceM)&&nat(report.distance)&&report.distance===Math.round(e.distanceM)&&
  id(e.jobId)&&(jobId===undefined||e.jobId===jobId)&&
  Object.keys(e).length===9;
}
function eventFromSource(state,source,sessionId,eventId){
 if(!plain(source)||source.version!==1||!regionIndex(source.region)||!id(source.species)||!validObservation(source.observation))return null;
 const e=base(source,sessionId,eventId);
 if(source.kind==="sighting"){
  const g=source.genes,o=source.observation;
  if(!seed(source.animalId)||!validGenes(g)||g.seed!==source.animalId||g.sex!==source.sex||!sex(source.sex)||
     !Number.isSafeInteger(source.born)||source.born>o.tick||!finite(source.distanceM)||!id(source.mode)||source.mode==="down"||
     !plain(source.dwell)||source.dwell.clear!==true||!finite(source.dwell.from)||!finite(source.dwell.to)||source.dwell.to-source.dwell.from<.65||
     !nat(source.dwell.samples)||source.dwell.samples<3||!finite(source.dwell.maxGap)||source.dwell.maxGap<=0||source.dwell.maxGap>.450000001||
     (source.dwell.samples-1)*source.dwell.maxGap+1e-8<source.dwell.to-source.dwell.from||
     source.region===7&&source.tripSite!==o.site)return null;
  const cameraSites=cameraFacts(source,source.sex);
  if(cameraSites===null||source.region!==7&&cameraSites.length)return null;
  return {...e,animalId:source.animalId,...geneFacts(g),sex:source.sex,age:(o.tick-source.born)/12,
   distanceM:source.distanceM,mode:mode(source.mode),cameraSites};
 }
 if(source.kind==="track"){
  const w=source.trackWitness;
  if(!seed(source.animalId)||!finite(source.ageSeconds)||source.ageSeconds>=10||!plain(w)||
     w.version!==1||w.animalId!==source.animalId||w.species!==source.species||w.site!==source.observation.site||
     !Number.isFinite(w.x)||!Number.isFinite(w.z)||!finite(w.laidAt)||!finite(w.drawnAt)||!finite(w.readAt)||
     w.drawnAt<w.laidAt||w.readAt<w.drawnAt||w.readAt-w.laidAt!==source.ageSeconds||!finite(w.distanceM)||w.distanceM===0||w.clear!==true)return null;
  return {...e,animalId:source.animalId};
 }
 if(source.kind==="harvest"){
  const r=resolveArchive(state,source),o=source.observation;
  if(!plain(r)||!id(source.jobId)||!validRequiredFieldEvidence(r,source.jobId)||r.legend!==undefined||r.expansionTrophy!==undefined||r.requiredLegacyTrophy!==undefined||
     r.c!==source.region||r.site!==o.site||!nat(r.id)||!nat(r.gun)||!nat(r.date)||!nat(r.distance)||
     !validGenes(r.genes)||!seed(r.genes.seed)||!Array.isArray(r.zones)||!r.zones.length||r.zones.length>32||
     !Array.isArray(r.impacts)||r.impacts.length!==r.zones.length||
     !r.impacts.every((hit,i)=>validContact(hit)&&hit.zone===r.zones[i]&&allowedZones.has(hit.zone))||
     !finite(source.distanceM)||source.distanceM!==r.requiredFieldEvidence.distanceM||
     source.born!==r.requiredFieldEvidence.born||o.tick!==r.requiredFieldEvidence.observedAtTick||
     !Number.isSafeInteger(source.born)||source.born>o.tick||
     source.weapon!==r.gun||!sex(source.sex)||r.genes.sex!==source.sex||typeof source.protected!=="boolean")return null;
  const cameraSites=Array.isArray(r.cameraSites)?[...new Set(r.cameraSites)]:[];
  if(cameraSites.some(i=>!nat(i)||i>=8))return null;
  return {...e,animalId:r.genes.seed,...geneFacts(r.genes),sex:source.sex,age:(o.tick-source.born)/12,
   distanceM:source.distanceM,weapon:r.gun,hits:r.impacts.length,recovered:true,protected:source.protected,cameraSites};
 }
 if(source.kind==="shed"){
  const r=resolveArchive(state,source),o=source.observation;
  if(!plain(r)||r.c!==source.region||r.site!==o.site||r.species!==source.species||![-1,1].includes(r.side)||
     !nat(r.date)||!nat(r.season)||!nat(r.tick)||r.tick>o.tick||!validGenes(r.genes)||r.genes.feature!=="Antler")return null;
  return {...e,animalId:r.genes.seed};
 }
 if(source.kind==="evidence"){
  const a=source.artifact;
  if(!plain(a)||a.kind!=="field-record"||a.region!==source.region||a.site!==source.observation.site||
     a.species!==source.species||!id(a.id)||!finite(a.distanceM)||a.distanceM<=0)return null;
  return {...e,evidenceId:a.id};
 }
 return null;
}
// Restored canonical evidence is replayed from its captured source, not
// accepted as a loose event. Expired camera exposures/animals do not revoke
// a completed witnessed observation. Harvests and sheds must continue to
// match their actual retained canonical archive entry and reconstruct facts
// from it. Only compact archive keys are stored; no duplicate phenotype or
// impact arrays are added to campaign saves.
export function createLegacyContractEventValidator({species,validateArtifact}={}){
 if(!Array.isArray(species)||typeof validateArtifact!=="function")return null;
 return (state,job,event)=>{
  if(!plain(state)||state.version!==2||!plain(state.freeHunt)||job?.region!==event?.region||
     !id(event.id)||!id(event.sessionId)||!event.source)return false;
  let expected;try{expected=eventFromSource(state,event.source,event.sessionId,event.id)}catch{return false}
  if(!expected)return false;
  const {source,...payload}=event;
  if(!same(expected,payload))return false;
  if(!species.some(s=>s?.name===source.species))return false;
  if(source.kind==="harvest")return source.jobId===job.id&&species[source.archive.speciesId]?.name===source.species;
  if(source.kind==="shed")return true;
  if(source.kind==="evidence")return validateArtifact(state,job,source.artifact)===true;
  return true;
 };
}

// Construct exclusively from the reviewed runtime launch with an authoritative
// current-site getter. Caller wires only existing unobstructed field callbacks;
// raw payload recording is deliberately not part of the returned interface.
export function createLegacyFieldProofSession({state,job,id:sessionId,species,readSite,evaluateObjective,validateArtifact,consumeArtifactWitness}={}){
 if(!plain(state)||state.version!==2||!plain(state.freeHunt)||!job||job.readiness!=="reviewed"||
    !regionIndex(job.region)||!id(sessionId)||!Array.isArray(job.objective?.requirements)||!job.objective.requirements.length||
     typeof readSite!=="function"||typeof evaluateObjective!=="function"||typeof validateArtifact!=="function"||
    job.objective.requirements.some(r=>r.kind==="evidence")&&typeof consumeArtifactWitness!=="function")return null;
 const validate=createLegacyContractEventValidator({species,validateArtifact});
 if(!validate)return null;
 const account=state.freeHunt,region=job.region,events=[],harvests=new Set();
 let serial=0,closed=false,invalidHarvest=false,subject,since,last,samples=0,maxGap=0;
 const resetObservation=()=>{subject=since=last=undefined;samples=maxGap=0;};
 function context(facts={}){
  const w=account.wildlife,site=readSite();
  if(state.freeHunt!==account||!w||!siteIndex(site)||!finite(w.seconds)||region===7&&w.farm?.site!==site)return null;
  const {tick}=calendar(w);
  if(!nat(tick))return null;
  return {w,observation:{site,at:w.seconds,tick,...optionalFacts(region===7?conditions(w):facts)}};
 }
 function resident(actor,w){
  const record=actor?.record,spec=actor?.spec;
  return !!record&&!!spec&&species.includes(spec)&&seed(record.seed)&&
   Array.isArray(w.regions?.[region]?.[spec.name])&&w.regions[region][spec.name].includes(record);
 }
 function record(source){
  if(closed||events.length>=128)return false;
  let event;try{event=eventFromSource(state,source,sessionId,sessionId+"/"+serial)}catch{return false}
  if(!event)return false;
  event.source=copy(source);
  if(!validate(state,job,event))return false;
  if(source.kind!=="harvest"){
   // Hold the exact canonical requirement semantics. Only new contribution
   // is retained; rounded range/time buckets would suppress edge cases and
   // ordinary repeated scans could exhaust a finite receipt.
   const before=evaluateObjective(job.objective,{id:sessionId,region,events:copy(events)});
   const after=evaluateObjective(job.objective,{id:sessionId,region,events:copy([...events,event])});
   const amounts=r=>(r?.requirements??r?.progress)?.map(x=>x.completed??x.count);
   const a=amounts(before),b=amounts(after);
   if(!a||!b||a.length!==b.length||!b.some((n,i)=>nat(n)&&nat(a[i])&&n>a[i]))return false;
  }
  events.push(event);serial++;
  return true;
 }
 function progress(){
  if(closed)return null;
  const result=evaluateObjective(job.objective,{id:sessionId,region,events:copy(events)});
  if(!result)return null;
  return invalidHarvest?{...result,failed:true,complete:false}:result;
 }
 return Object.freeze({
  progress,resetObservation,
  sighting(actor,facts={}){
   const c=context(facts);
   if(closed||!c||!resident(actor,c.w)||actor.mode==="down"||actor.root?.visible===false||
      region===7&&actor.record.trip?.site!==c.observation.site||actor.genes?.seed!==actor.record.seed||
      !validGenes(actor.genes)||actor.record.sex!==actor.genes.sex||!finite(facts.distanceM)||
      facts.clear!==true||!finite(facts.now)){resetObservation();return false;}
   const {seed:animalId,born,sex}=actor.record,o=c.observation;
   // Preserve the original field recorder's sustained confirmed-ray policy:
   // no dwell carries across animal, mode, location, weather/hour or a gap.
   const key=JSON.stringify([animalId,o.site,actor.mode,o.weather,Math.floor(o.hour)]);
   if(subject!==key||facts.now<last||facts.now-last>.45){subject=key;since=facts.now;samples=1;maxGap=0;}
   else if(facts.now>last){samples++;maxGap=Math.max(maxGap,facts.now-last);}
   else return false;
   last=facts.now;if(facts.now-since<.65||samples<3)return false;
   const source={version:1,kind:"sighting",region,species:actor.spec.name,animalId,born,sex,
    observation:o,mode:actor.mode,distanceM:facts.distanceM,genes:actor.genes,
    dwell:{from:since,to:facts.now,clear:true,samples,maxGap},...(region===7?{tripSite:actor.record.trip.site}:{}),
    cameraVisits:region===7?cameraSnapshot(c.w,animalId,sex):[]};
   return record(source);
  },
  track(mark,facts={}){
   const c=context(facts);
   if(closed||!c||!seed(mark?.animalId)||!id(mark.species)||!finite(mark.ageSeconds)||mark.ageSeconds>=10)return false;
   const known=c.w.regions?.[region]?.[mark.species]?.some(a=>a.seed===mark.animalId);
   if(!known)return false;
   const witness=consumeTrackEvidence(mark);
   if(!witness||witness.site!==c.observation.site)return false;
   return record({version:1,kind:"track",region,species:mark.species,animalId:mark.animalId,
    ageSeconds:mark.ageSeconds,observation:c.observation,trackWitness:witness});
  },
  // Actual settlement callback only, after canonical recovery retired the
  // animal and persisted the returned report. No legacy harvest lacking a
  // stable physical viewpoint or recorded impacts counts as a new contract.
  harvest(actor,report,facts={}){
   if(closed)return false;
   const c=context(facts),g=actor?.genes,individual=actor?.record,spec=actor?.spec;
   const paid=actor?.mode==="down"&&actor.paid===true&&!actor.naturalLoss;
   if(!c||!paid||!individual||!species.includes(spec)||!seed(individual.seed)||g?.seed!==individual.seed||
      !report||!account.harvests?.includes(report)||report.genes?.seed!==individual.seed||report.id!==species.indexOf(spec)||
      report.site!==c.observation.site||report.c!==region||!id(job.id)||!validRequiredFieldEvidence(report,job.id)||
      report.requiredFieldEvidence.born!==individual.born||report.requiredFieldEvidence.observedAtTick!==c.observation.tick||
      report.requiredFieldEvidence.distanceM!==facts.distanceM||harvests.has(individual.seed)||
      c.w.regions?.[region]?.[spec.name]?.some(a=>a.seed===individual.seed)){
    invalidHarvest=true;return false;
   }
   const protectedHit=job.objective.protect?.includes(spec.name)||
    !job.objective.requirements.some(r=>r.kind==="harvest"&&r.where.species===spec.name);
   if(protectedHit)invalidHarvest=true;
   const ok=record({version:1,kind:"harvest",region,species:spec.name,observation:c.observation,
    jobId:job.id,born:individual.born,sex:individual.sex,distanceM:report.requiredFieldEvidence.distanceM,weapon:report.gun,
    protected:!!protectedHit,archive:archiveKey(report,"harvest")});
   if(!ok)invalidHarvest=true;else harvests.add(individual.seed);
   return ok;
  },
  shed(item,saved){
   const c=context();
   if(closed||!c||!item||!saved||c.w.ground?.includes(item)||!c.w.sheds?.includes(saved)||
      item.c!==region||item.site!==c.observation.site||saved.c!==region||saved.site!==item.site||
      item.genes?.seed!==saved.genes?.seed||item.side!==saved.side||item.tick!==saved.tick||
      !same({...item,date:saved.date},saved))return false;
   return record({version:1,kind:"shed",region,species:saved.species,observation:c.observation,archive:archiveKey(saved,"shed")});
  },
  evidence(artifact){
   const c=context();
   if(closed||!c||!artifact||artifact.region!==region||artifact.site!==c.observation.site||
      validateArtifact(state,job,artifact)!==true||typeof consumeArtifactWitness!=="function"||consumeArtifactWitness(artifact,job)!==true)return false;
   return record({version:1,kind:"evidence",region,species:artifact.species,observation:c.observation,artifact});
  },
  finish(){
   if(closed)return null;
   const result=progress();closed=true;
   if(result?.complete!==true||result.failed!==false)return null;
   return {id:sessionId,region,events:copy(events)};
  },
  abandon(){if(closed)return false;closed=true;events.length=0;return true;}
 });
}

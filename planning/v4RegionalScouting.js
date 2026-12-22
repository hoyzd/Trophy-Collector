// Staged regional observation bridge, not a second notebook or live route.
// Existing canonical readout, study, observe and pinned-memory state are reused.
import {calendar,observe} from "../src/population.js";
import {localCalendar} from "../src/v4RegionalCalendar.js";
import {fieldPhenotype} from "../src/v4Phenotype.js";
import {fieldReadout} from "../src/fieldProfile.js";
import {study,validStudies} from "../src/v4HerdManagement.js";
import {observationMemory} from "../src/v4ObservationMemory.js";
import {validGenes} from "../src/genetics.js";
import {regionId} from "../src/v4RegionSlots.js";
import {expansionSiteForSlot} from "../src/v4ExpansionTerrain.js";
import {regionalHuntingYear,regionalTagInspection} from "./v4RegionalHuntingTags.js";
const seed=s=>typeof s==="string"&&/^[a-f0-9]{32}$/.test(s);
const finite=n=>typeof n==="number"&&Number.isFinite(n);
const band=a=>Array.isArray(a)&&a.length===2&&a.every(n=>Number.isInteger(n)&&n>=0)&&a[0]<=a[1];
const sex=s=>["Male","Female"].includes(s);
const nat=n=>Number.isSafeInteger(n)&&n>=0;
const own=(o,k)=>Object.prototype.hasOwnProperty.call(o??{},k);
function verified(verify,h){try{return typeof verify==="function"&&verify(h)===true;}catch{return false;}}
function ordinary(h){
 const field=h?.c>=8?expansionSiteForSlot(h.c,h.expansionField?.site):null;
 return h?.free===true&&h.started===true&&h.c!==7&&!!regionId(h.c)&&!h.ohio&&!h.ghost&&!h.regional&&!h.trial&&!h.survey&&!h.contract&&!h.hide&&!h.boss&&!h.expansionTrophy&&!h.requiredLegacyTrophy&&
  (h.c>=8?h.expansionFree===true&&!!field&&field.id===h.expansionField?.id:
    !h.expansionFree);
}
const unavailable=reason=>({status:"unavailable",reason,observation:null});
function actorBinding(account,h,actor,speciesTable,verifyFreeHunt){
 const w=account?.wildlife,r=actor?.record,g=actor?.genes,name=actor?.spec?.name;
 if(!ordinary(h)||!verified(verifyFreeHunt,h)||!w||!Array.isArray(h.species)||!h.species.includes(actor?.spec)||
    !Array.isArray(speciesTable)||!speciesTable.includes(actor?.spec)||!Array.isArray(w.regions?.[h.c]?.[name])||!w.regions[h.c][name].includes(r)||
    !seed(r?.seed)||r.seed!==g?.seed||r.dna!==g.dna||r.sex!==g.sex||!validGenes(g)||actor.paid||actor.naturalLoss||
    ["down","departed","despawned"].includes(actor.mode)||!Number.isSafeInteger(r.born))return null;
 const tick=calendar(w).tick;
 if(!nat(tick)||r.born>tick||Math.abs(g.age-Math.floor((tick-r.born)/12*10)/10)>1e-8||g.month!==localCalendar(tick,h.c)?.month)return null;
 return {w,r,g,name,tick};
}
// Actual field readout already owns view/visibility/optics/estimate logic.
// No new estimator, no interpreting hidden genes as visible out of view.
export function captureRegionalObservation({account,h,actor,speciesTable,verifyFreeHunt,view,seconds,live}={}){
 const b=actorBinding(account,h,actor,speciesTable,verifyFreeHunt);
 if(!b)return unavailable("Verified current regional resident required");
 if(live!==true||!finite(seconds)||seconds<1.5)return {status:"unconfirmed",reason:"Hold steady to identify",observation:null};
 if(!view||!finite(view.distanceM)||view.distanceM<=0||!finite(view.power)||view.power<=0||!finite(view.broadside)||view.broadside<0||view.broadside>1)return unavailable("Invalid actual field view");
 const phenotype=fieldPhenotype(actor.spec,b.g,actor.bodyVersion);
 const p=fieldReadout(phenotype,{...view,estimateAge:true,seconds});
 // fieldReadout only includes the partial identity when sex is visible;
 // the first displayed fact is then the observed sex, not hidden DNA.
 const visibleFacts=p?.facts?.split(" · ")??[],confirmedSex=visibleFacts[0];
 if(p?.name!==b.name||p.identity!==b.r.seed.slice(0,8)||!sex(confirmedSex)||confirmedSex!==b.r.sex)
  return {status:"unconfirmed",reason:"Identify wildlife",observation:null};
 if(!band(p.estimate?.age)||p.estimate.age[0]>b.g.age||p.estimate.age[1]<b.g.age)
  return {status:"unconfirmed",reason:"Study age",observation:null};
 const [low,high]=p.estimate.age;
 // The canonical estimate object includes a stage internally even when the
 // rack is hidden. Only displayed hard/velvet/etc rack evidence or the
 // explicitly displayed Shed fact can enter saved studies. Non-antlered
 // species never receive a fabricated stage/rack-inches classification.
 const displayedRack=p.rows?.some(([name])=>name==="Rack")&&band(p.estimate.rack)&&confirmedSex==="Male"&&actor.spec.type==="deer";
 const stage=displayedRack&&["Hard","Velvet","Polishing","Shed"].includes(p.estimate.stage)?p.estimate.stage:
   actor.spec.type==="deer"&&visibleFacts.includes("Shed")?"Shed":"None";
 const estimate={age:[low,high],stage,...(displayedRack?{rack:[...p.estimate.rack]}:{})};
 const local=localCalendar(b.tick,h.c),year=regionalHuntingYear(b.tick,h.c);
 const observation={identity:b.r.seed,species:b.name,sex:confirmedSex,ageYears:{low,high},seconds,live:true,tick:b.tick};
 // Store only displayed facts, never the true age, exact score or genome.
 // Existing sightings string is bounded; preserve actual visible estimate.
 const description=[p.name,p.facts,"Age "+low+"–"+high+" yr",...p.rows.filter(([name])=>name!=="Age").map(([name,value])=>name+" "+value)].filter(Boolean).join(" · ").slice(0,256);
 return {status:"observed",observation,estimate,description,local:{month:local.month,year:local.year,huntingYear:year},
  // The shared study schema has a finite age bound. An older non-deer can
  // still leave a real sighting; do not truncate or fabricate a study age.
  studyEligible:high<=40,display:{name:p.name,identity:p.identity,facts:p.facts,rows:p.rows,distance:p.distance,visibility:p.visibility}};
}
const fields=["studies","orderTick","observed","sightings"];
function snapshot(resident){
 return fields.map(key=>({key,had:own(resident,key),value:resident[key],entries:Array.isArray(resident[key])?resident[key].slice():null}));
}
function rollback(resident,before){
 for(const {key,had,value,entries} of before){
  if(entries)value.splice(0,value.length,...entries);
  if(had)resident[key]=value;else delete resident[key];
 }
}
// The existing study/observe functions own bounded history and timing.
// Persist only if a genuine visible scan made a meaningful change. No XP,
// trophy credit, harvest receipt or survey completion is created.
export function commitRegionalObservation(args,persist){
 if(typeof persist!=="function")return {status:"unavailable",reason:"Persistence unavailable",changed:false};
 const captured=captureRegionalObservation(args),b=actorBinding(args?.account,args?.h,args?.actor,args?.speciesTable,args?.verifyFreeHunt);
 if(captured.status!=="observed"||!b)return {...captured,changed:false};
 if(!validStudies(b.r,b.tick))return {status:"unavailable",reason:"Existing field study unavailable",changed:false};
 const before=snapshot(b.r);
 try{
  const studied=captured.studyEligible&&study(b.r,b.tick,{...captured.estimate,age:[...captured.estimate.age],...(captured.estimate.rack?{rack:[...captured.estimate.rack]}:{})});
  const sighted=observe(b.w,b.r,captured.description);
  if(!studied&&!sighted)return {...captured,changed:false};
  if(validStudies(b.r,b.tick)&&persist()===true)return {...captured,changed:true,studied:!!studied,sighted:!!sighted};
 }catch{}
 rollback(b.r,before);
 return {...captured,status:"unavailable",reason:"Observation not saved",changed:false};
}
// A retained/pinned readout can display old facts but cannot issue a tag or
// refresh its age/season while looking elsewhere. Only an actual fresh scan
// receives live eligibility; no second persistent notebook is introduced.
export function createRegionalScoutingSession(holdSeconds=8){
 const memory=observationMemory(holdSeconds);
 const stale=old=>old?{status:"last-seen",identity:old.identity,display:old.profile,pinned:old.pinned,live:false,
  cue:{status:"last-seen",label:"Tag · last seen",detail:"Re-identify to confirm"}}:null;
 return Object.freeze({
  scan(args,now){
   const old=memory.recall(now);
   if(old?.pinned)return stale(old);
   const captured=captureRegionalObservation(args);
   if(captured.status!=="observed")return stale(old)??{status:captured.status,reason:captured.reason,live:false,observation:null};
   const active=memory.observe(captured.observation.identity,captured.display,now);
   if(!active?.live)return stale(old);
   const cue=args.book?regionalTagInspection({...args,observation:captured.observation}):null;
   return {...captured,live:true,pinned:false,cue};
  },
  lost:now=>stale(memory.recall(now)),pin:now=>memory.pin(now),unpin:now=>stale(memory.unpin(now)),clear:()=>memory.clear()
 });
}

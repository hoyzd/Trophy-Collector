import {huntingYear,tagPreview,tagBalance,tagLabels} from "./v4HuntingTags.js";

const idOK=id=>typeof id==="string"&&/^[a-f0-9]{32}$/.test(id);
const band=v=>v&&Number.isFinite(v.low)&&Number.isFinite(v.high)&&v.low>=0&&v.high>=v.low;
const ordinary=h=>h?.free===true&&h.ohio===true&&h.c===7&&!h.ghost&&!h.regional&&!h.trial&&!h.survey;
// The caller supplies only a successfully visible binocular profile.
// A completed observation is not equivalent to seeing every trait.
export function observedTagFacts(hunt,identity,profile,seconds){
 if(!ordinary(hunt)||!idOK(identity)||profile?.species!=="Whitetail"||
    !Number.isFinite(seconds)||seconds<1.5||!["Male","Female"].includes(profile.sex))return null;
 return {identity,species:profile.species,sex:profile.sex,
  ...(band(profile.ageYears)?{ageYears:{low:profile.ageYears.low,high:profile.ageYears.high}}:{})};
}
// Stage must be confirmed by a visible hard rack, not by hidden DNA or the
// calendar alone. Store bounded observations, never exact hidden scores.
export function managementObservation(hunt,identity,profile,seconds,tick,visibleStage){
 const facts=observedTagFacts(hunt,identity,profile,seconds),season=huntingYear(tick);
 if(!facts||facts.sex!=="Male"||!facts.ageYears||season===null||
   visibleStage!=="Hard"||!band(profile.rackInches))return null;
 return {...facts,season,stage:"Hard",observed:true,
  rackInches:{low:profile.rackInches.low,high:profile.rackInches.high}};
}
export function tagInspection(hunt,identity,profile,seconds,history,harvests,tick,{live=true}={}){
 if(!ordinary(hunt))return null;
 // Do not silently re-evaluate a stale pinned target with live information.
 if(!live)return {status:"last-seen",label:"Tag · last seen",detail:"Re-identify to confirm"};
 const facts=observedTagFacts(hunt,identity,profile,seconds);
 const p=tagPreview(facts,history,harvests,tick);
 if(p.status==="eligible"||p.status==="exhausted")return {
  status:p.status,kind:p.kind,label:p.label+" tag",detail:p.remaining+" left",remaining:p.remaining};
 return {status:p.status,label:"Tag",detail:p.reason};
}
export function campTagSummary(hunt,harvests,tick){
 if(!ordinary(hunt))return null;
 const b=tagBalance(harvests,tick);
 if(!b)return {status:"unavailable",rows:[]};
 return {status:"ready",year:b.year,rows:Object.entries(b.remaining).map(([kind,remaining])=>({
   kind,label:tagLabels[kind],remaining}))};
}

// Optional in-game Ohio management guidance. Uses recorded observations,
// not a hidden DNA score, and never settles a contract or changes a resident.
// These are fictional game design thresholds, not real wildlife advice.
const finite=n=>typeof n==="number"&&Number.isFinite(n);
const seedId=s=>typeof s==="string"&&/^[a-f0-9]{32}$/.test(s);
export function whitetailManagement(observations){
 if(!Array.isArray(observations)||!observations.length)return null;
 const identity=observations[0]?.identity;
 if(!seedId(identity)||!observations.every((v,i)=>v&&v.identity===identity&&
   v.species==="Whitetail"&&["Male","Female"].includes(v.sex)&&
   v.sex===observations[0].sex&&Number.isSafeInteger(v.season)&&
   finite(v.ageYears)&&v.ageYears>=0&&
   (!i||v.season>observations[i-1].season&&v.ageYears>=observations[i-1].ageYears)&&
   ["Hard","Velvet","Polishing","Shed"].includes(v.stage)&&
   (v.grossInches===undefined||finite(v.grossInches)&&v.grossInches>=0)))return null;
 const latest=observations.at(-1),age=latest.ageYears;
 if(age<1)return {identity,kind:"young",reason:"Observe young deer"};
 if(latest.sex==="Female")return {identity,kind:"herd",reason:"Follow property population objectives"};
 if(age<4.5)return {identity,kind:"grow",reason:"Allow additional development"};
 // Use only explicitly measured comparable hard-rack observations;
 // a missing estimate is not evidence of weak development.
 const comparable=observations.filter(v=>v.stage==="Hard"&&v.measured===true&&
   finite(v.grossInches)&&v.ageYears>=4.5);
 const current=comparable.at(-1);
 if(current!==latest)return {identity,kind:"observe",reason:"Need a comparable mature hard-rack observation"};
 if(age>=6.5&&current.grossInches>=140)return {identity,kind:"mature-trophy",reason:"Mature trophy opportunity"};
 const previous=comparable.at(-2);
 if(previous&&latest.season-previous.season===1&&
   previous.grossInches<110&&current.grossInches<110)
   return {identity,kind:"management-review",reason:"Repeated low mature rack measurements; optional game management review"};
 return {identity,kind:"observe",reason:"Continue observing or choose an ordinary harvest"};
}

// Field-only evidence may be an estimated band rather than a certified
// measurement. A management classification is conservative: the entire
// age band must be mature and the entire rack band below the game threshold.
// Never convert an estimate to an invented exact score.
const band=v=>v&&finite(v.low)&&finite(v.high)&&v.low>=0&&v.high>=v.low;
export function observedManagement(history,identity,currentSeason){
 if(!seedId(identity)||!Number.isSafeInteger(currentSeason)||currentSeason<0||!Array.isArray(history))return false;
 const matching=history.filter(v=>v?.identity===identity);
 const qualifies=v=>v?.species==="Whitetail"&&v.sex==="Male"&&v.stage==="Hard"&&
   v.observed===true&&band(v.ageYears)&&v.ageYears.low>=4.5&&
   band(v.rackInches)&&v.rackInches.high<110;
 // Exactly one canonical observation per season is expected. Do not let
 // repeated scans of the same rack substitute for an additional year.
 const current=matching.filter(v=>v.season===currentSeason);
 const previous=matching.filter(v=>v.season===currentSeason-1);
 return current.length===1&&previous.length===1&&qualifies(current[0])&&qualifies(previous[0])&&
   current[0].ageYears.high>=previous[0].ageYears.low;
}

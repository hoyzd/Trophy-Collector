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

// The field notebook stores only displayed bounds. One best look per season,
// up to three years, carried with the individual until retirement.
const stages=["Hard","Velvet","Polishing","Shed","None"];
const quarter=tick=>Math.floor((tick+1)/3);
const pair=p=>Array.isArray(p)&&p.length===2&&p.every(n=>Number.isInteger(n)&&n>=0)&&p[0]<=p[1];
export function validStudies(a,tick){
 const log=a.studies;
 if(!log)return log===undefined&&a.orderTick===undefined;
 return Array.isArray(log)&&log.length>0&&log.length<=12&&log.every((v,i)=>
   Number.isSafeInteger(v?.tick)&&v.tick>=a.born&&v.tick<=tick&&
   (!i||quarter(v.tick)>quarter(log[i-1].tick))&&pair(v.age)&&v.age[1]<=40&&
   stages.includes(v.stage)&&(v.rack===undefined||pair(v.rack)&&a.sex==="Male"))&&
   (a.orderTick===undefined||log.some(v=>v.tick===a.orderTick));
}

export function study(a,tick,estimate){
 const log=a.studies??=[];
 const last=log.at(-1);
 const entry={tick,...estimate};
 const width=p=>p[1]-p[0];
 if(last&&quarter(last.tick)===quarter(tick)){
   if(a.orderTick===last.tick || last.rack&&!entry.rack ||
     (!!last.rack===!!entry.rack && width(last.rack??last.age)<=width(entry.rack??entry.age)))return false;
   log.pop();
 }
 delete a.orderTick;
 log.push(entry);
 if(log.length>12)log.shift();
 return true;
}

// Exact scoring belongs to recovery. Use the conservative ends of visible
// ranges for offers. A shed, velvet or immature rack cannot count against a buck.
export function stewardship(a,tick){
 const v=a.studies?.at(-1);
 if(!v)return null;
 const hard=a.studies.filter(b=>b.stage==="Hard"&&b.rack);
 const advice=whitetailManagement([{species:"Whitetail",identity:a.seed,sex:a.sex,
   season:quarter(v.tick),stage:v.stage,ageYears:v.age[0]}]);
 let reason=advice?.reason??"Keep observing",bonus=0;
 if(a.sex==="Female"){
   reason="Family group · observe";
   if(v.age[0]>=2){reason="Adult doe survey";bonus=120}
 }else if(v.stage==="Hard"&&v.rack){
   const year=b=>Math.floor((b.tick-3)/12);
   const prior=hard.findLast(b=>year(b)===year(v)-1);
   if(v.age[0]>=5 && prior?.age[0]>=5 && v.rack[1]<110 && prior.rack[1]<110){
     reason="Two mature seasons under 110 in";
     bonus=260;
   }else if(v.age[0]>=4 && v.rack[0]>=140){
     reason="Mature trophy opportunity";
     bonus=200;
   }else if(v.age[1]<=5 && v.rack[0]>=90)reason="Promising young buck · watch next fall";
 }
 if(quarter(tick)!==quarter(v.tick))return {reason:"Rescout this season",bonus:0};
 return {reason,bonus,accepted:bonus>0&&a.orderTick===v.tick};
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

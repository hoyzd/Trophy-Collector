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

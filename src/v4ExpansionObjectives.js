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
function matches(r,e){
 if(e.kind!==r.kind)return false;
 for(const [k,v] of Object.entries(r.where)){
  if(k==="sites"){if(!v.includes(e.site))return false;continue;}
  const min=k.startsWith("min"),max=k.startsWith("max");
  if(min||max){
   const suffix=k.slice(3),key=suffix[0].toLowerCase()+suffix.slice(1),f=e[key];
   if(typeof f!=="number"||!Number.isFinite(f)||f<0||min&&f<v||max&&f>v)return false;
  }else if(e[k]!==v)return false;
 }
 return true;
}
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

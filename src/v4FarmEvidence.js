import {validDNA} from "./dna.js";
import {inheritedAxes,validVariationDNA} from "./v4WildlifeFoundation.js";
// Optional, bounded farm records. No guessed ancestors or animal locations.
const id=s=>typeof s==="string"&&/^[a-f0-9]{32}$/.test(s);
const nat=n=>Number.isSafeInteger(n)&&n>=0;
const valid=(a,t)=>a&&id(a.seed)&&["Male","Female"].includes(a.sex)&&Number.isSafeInteger(a.born)&&a.born<=t;
const parents=a=>Array.isArray(a.parents)?[...new Set(a.parents.filter(p=>id(p)&&p!==a.seed))].slice(0,2):[];
const states=["external","departed","harvested"];
const lineageStates=[...states,"predated"];
export const pedigreeLimit=256,reportLimit=12;
export function archiveRelative(w,a,status,tick,herd){
 if(!valid(a,tick)||!nat(tick)||!states.includes(status)||!Array.isArray(herd))return false;
 const h=w.farmPedigree??={};
 if(Object.hasOwn(h,a.seed))return false;
 h[a.seed]={seed:a.seed,sex:a.sex,born:a.born,parents:parents(a),status,at:tick};
 if(Object.keys(h).length>pedigreeLimit){
  const referenced=new Set(herd.flatMap(parents));
  const oldest=Object.values(h).filter(v=>v.seed!==a.seed).sort((a,b)=>Number(referenced.has(a.seed))-Number(referenced.has(b.seed))||a.at-b.at||a.seed.localeCompare(b.seed))[0];
  delete h[oldest.seed];
 }
 return true;
}
export function validFarmPedigree(h,herd,tick){
 if(h===undefined)return true;
 if(!h||typeof h!=="object"||Array.isArray(h)||!nat(tick))return false;
 const live=new Set(herd.map(a=>a.seed)),entries=Object.entries(h);
 return entries.length<=pedigreeLimit&&entries.every(([k,a])=>valid(a,tick)&&k===a.seed&&!live.has(k)&&states.includes(a.status)&&nat(a.at)&&a.at>=a.born&&a.at<=tick&&Array.isArray(a.parents)&&a.parents.length<=2&&a.parents.every(p=>id(p)&&p!==k)&&new Set(a.parents).size===a.parents.length);
}
export function familyOf(herd,history,seed,tick){
 if(!Array.isArray(herd)||!id(seed)||!nat(tick))return null;
 const known=new Map();
 for(const a of Object.values(history??{}))if(valid(a,tick)&&states.includes(a.status))known.set(a.seed,{...a,parents:parents(a)});
 for(const a of herd)if(valid(a,tick))known.set(a.seed,{seed:a.seed,sex:a.sex,born:a.born,parents:parents(a),status:"resident"});
 const target=known.get(seed);if(!target)return null;
 const all=[...known.values()].filter(a=>a.seed!==seed).sort((a,b)=>a.born-b.born||a.seed.localeCompare(b.seed));
 const children=all.filter(a=>a.born>target.born&&a.parents.includes(seed));
 return {target,parents:target.parents.map(p=>{const a=known.get(p);return a&&a.born<target.born?a:{seed:p,status:"unknown"}}),offspring:children,siblings:all.filter(a=>!children.includes(a)&&!target.parents.includes(a.seed)&&a.parents.some(p=>target.parents.includes(p))).map(a=>({...a,sharedParents:a.parents.filter(p=>target.parents.includes(p)).length}))};
}
export function cameraActivity(history,sites,tick,months=12){
 if(!nat(sites)||sites>64||!nat(tick)||!nat(months)||!months)return [];
 const rows=Array.from({length:sites},(_,site)=>({site,visits:0,individuals:0,latest:null})),seen=rows.map(()=>new Set()),keys=new Set();
 for(const [seed,item] of Object.entries(history??{}))if(id(seed)&&Array.isArray(item?.visits))for(const v of item.visits){
  if(!v||!nat(v.site)||v.site>=sites||!nat(v.tick)||v.tick>tick||v.tick<Math.max(0,tick-months+1)||!Number.isFinite(v.at)||v.at<0||!Number.isFinite(v.entered))continue;
  const key=seed+"/"+v.site+"/"+v.entered;if(keys.has(key))continue;keys.add(key);
  const r=rows[v.site];r.visits++;seen[v.site].add(seed);r.latest=Math.max(r.latest??0,v.at);
 }
 return rows.map((r,i)=>({...r,individuals:seen[i].size}));
}
export function farmCensus(herd,tick){
 if(!Array.isArray(herd)||!nat(tick))return null;
 const r={total:0,male:0,female:0,young:0,developing:0,mature:0,pending:0},seen=new Set();
 for(const a of herd){
  if(!valid(a,tick)||seen.has(a.seed))return null;seen.add(a.seed);
  r.total++;r[a.sex==="Male"?"male":"female"]++;
  const age=tick-a.born;r[age<12?"young":age<54?"developing":"mature"]++;
  if(a.injury?.pendingTag)r.pending++;
 }
 return r;
}
const events=["births","arrivals","departures","harvests"];
const optionalDetails=(r,tick)=>(r.quality===undefined||r.quality&&nat(r.quality.count)&&r.quality.count<=r.harvests&&Number.isFinite(r.quality.total)&&r.quality.total>=0&&Number.isFinite(r.quality.best)&&r.quality.best>=0&&r.quality.best<=r.quality.total)&&(r.habitat===undefined||r.habitat&&nat(r.habitat.tick)&&r.habitat.tick<=tick&&Math.floor(r.habitat.tick/12)===r.year&&[4,6,8].includes(r.habitat.sites)&&["planted","established","cover","refuges"].every(k=>nat(r.habitat[k])&&r.habitat[k]<=r.habitat.sites)&&r.habitat.established<=r.habitat.planted&&nat(r.habitat.forage)&&r.habitat.forage<=100*r.habitat.sites);
const censusOK=c=>c&&["total","male","female","young","developing","mature","pending"].every(k=>nat(c[k])&&c[k]<=88)&&c.male+c.female===c.total&&c.young+c.developing+c.mature===c.total&&c.pending<=c.total;
export function validFarmReports(rows,tick){
 if(rows===undefined)return true;
 return Array.isArray(rows)&&rows.length>0&&rows.length<=reportLimit&&nat(tick)&&rows.every((r,i)=>r&&nat(r.year)&&nat(r.startTick)&&Math.floor(r.startTick/12)===r.year&&r.startTick<=tick&&censusOK(r.opening)&&optionalDetails(r,tick)&&events.every(k=>nat(r[k])&&r[k]<=1000000)&&(!i||r.year>rows[i-1].year&&(rows[i-1].coverageGap===true||r.year===rows[i-1].year+1&&r.startTick===r.year*12&&r.opening.total===rows[i-1].closing?.total))&&(i===rows.length-1?r.closing===undefined&&r.coverageGap===undefined&&r.year===Math.floor(tick/12):censusOK(r.closing)&&(r.coverageGap===undefined||r.coverageGap===true)));
}
export function beginFarmYear(w,tick,herd){
 const year=Math.floor(tick/12),last=w.farmReports?.at(-1);
 if(last?.year===year)return true;
 const opening=farmCensus(herd,tick);if(!opening||last&&(year<=last.year||last.closing))return false;
 const rows=w.farmReports??=[];
 if(last){last.closing=opening;if(year!==last.year+1||tick!==year*12)last.coverageGap=true;}
 rows.push({year,startTick:tick,opening,births:0,arrivals:0,departures:0,harvests:0});
 if(rows.length>reportLimit)rows.shift();return true;
}
export function recordFarmEvent(w,tick,herd,event){
 if(!events.includes(event)||!beginFarmYear(w,tick,herd))return false;
 w.farmReports.at(-1)[event]++;return true;
}
export function farmReportView(rows,herd,tick){
 const now=farmCensus(herd,tick);if(!now||!validFarmReports(rows,tick))return [];
 return (rows??[]).map(r=>{const closing=r.closing??now;return {...r,opening:{...r.opening},closing:{...closing},partial:r.startTick!==r.year*12||r.coverageGap===true,current:r.closing===undefined,balanced:r.coverageGap!==true&&r.opening.total+r.births+r.arrivals-r.departures-r.harvests===closing.total}}).reverse();
}

// Species-wide bounded lineage evidence. No retroactive fabrication of DNA
// for legacy archive rows. Keep the original Ohio archive independently.
export const lineageLimit=512;
export function archiveLineage(w,species,a,status,tick){
 if(!valid(a,tick)||!nat(tick)||!lineageStates.includes(status)||typeof species!=="string"||!validDNA(a.dna))return false;
 const h=w.lineage??={};if(Object.hasOwn(h,a.seed))return false;
 h[a.seed]={species,seed:a.seed,sex:a.sex,born:a.born,parents:parents(a),dna:a.dna,status,at:tick,
  ...(validVariationDNA(a.variationDNA)?{variationDNA:a.variationDNA}:{})};
 if(Object.keys(h).length>lineageLimit){
  const referenced=new Set(Object.values(w.regions).flatMap(r=>Object.values(r)).flatMap(group=>group.flatMap(parents)));
  const oldest=Object.values(h).filter(v=>v.seed!==a.seed).sort((a,b)=>Number(referenced.has(a.seed))-Number(referenced.has(b.seed))||a.at-b.at||a.seed.localeCompare(b.seed))[0];
  delete h[oldest.seed];
 }
 return true;
}
export function validLineage(w,roster,tick,live){
 const h=w.lineage;if(h===undefined)return true;
 if(!h||typeof h!=="object"||Array.isArray(h))return false;
 const entries=Object.entries(h),names=new Set(roster.map(s=>s.name));
 return entries.length<=lineageLimit&&entries.every(([k,a])=>valid(a,tick)&&k===a.seed&&!live.has(k)&&names.has(a.species)&&
  lineageStates.includes(a.status)&&nat(a.at)&&a.at>=a.born&&a.at<=tick&&validDNA(a.dna)&&
  (a.variationDNA===undefined||validVariationDNA(a.variationDNA))&&Array.isArray(a.parents)&&a.parents.length<=2&&
  a.parents.every(p=>id(p)&&p!==k)&&new Set(a.parents).size===a.parents.length);
}
export function lineageView(w,species,seed,tick){
 if(!w||!id(seed)||!nat(tick))return null;
 const known=new Map();
 if(species==="Whitetail")for(const a of Object.values(w.farmPedigree??{}))if(valid(a,tick))known.set(a.seed,a);
 for(const a of Object.values(w.lineage??{}))if(a.species===species&&valid(a,tick))known.set(a.seed,a);
 for(const region of Object.values(w.regions??{}))for(const a of region[species]??[])if(valid(a,tick))known.set(a.seed,{...a,status:"resident"});
 const target=known.get(seed);if(!target)return null;
 const describe=a=>a?{seed:a.seed,sex:a.sex,status:a.status,axes:validDNA(a.dna)?inheritedAxes(a.dna):null}:null;
 function ancestors(a){
  return parents(a).map(p=>{const found=known.get(p);return found&&found.born<a.born?found:{seed:p,status:"unknown",parents:[]}});
 }
 const p=ancestors(target);
 const children=[...known.values()].filter(a=>a.born>target.born&&parents(a).includes(seed));
 return {target:describe(target),parents:p.map(describe),grandparents:p.flatMap(ancestors).map(describe),
  offspring:children.slice(0,32).map(describe),offspringCount:children.length};
}

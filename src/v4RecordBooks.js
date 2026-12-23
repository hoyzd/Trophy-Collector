import {trophyTier} from "./genetics.js";
// Read-only player record books. No fabricated world scores or rewards.
const number=v=>typeof v==="number"&&Number.isFinite(v)&&v>=0;
const id=v=>typeof v==="string"&&/^[a-f0-9]{32}$/.test(v);
const cmp=(a,b)=>String(a.key).localeCompare(String(b.key));
const normal=e=>e?.spec?.name&&e.g&&!e.r?.side&&!e.r?.legend&&!e.boss&&e.mode!=="Field trial";
const eligible=entries=>{const seen=new Set();return entries.filter(e=>{if(!normal(e)||!id(e.g.seed)||seen.has(e.g.seed))return false;seen.add(e.g.seed);return true;});};
const metric=(e,k)=>e.g?.metrics?.[k];
function categories(e){
 const g=e.g, rows=[["Weight",g.kg,"kg"],["Age",g.age,"yr"]];
 // Scores from different scoring systems are never directly compared.
 if(g.feature==="Antler"){
  const form=g.form==="Typical"?"Typical":"Non-typical";
  rows.push([form+" score"+(g.farmRack?" · inches":" · points"),g.score,g.farmRack?"in":"pts"],["Spread",metric(e,"spread"),"cm"],["Points",metric(e,"points"),""]);
 }else if(["Horn","Tusk","Ossicone"].includes(g.feature))rows.push([g.feature+" length",g.length,"cm"]);
 else rows.push(["Game score",g.score,"pts"]);
 if(g.alligatorBodyRevision===1)rows.push(["Body length",g.bodyLengthCm,"cm"],["Body girth",g.bodyGirthCm,"cm"]);
 return rows.filter(([,v])=>number(v)&&v>0);
}
function ranked(entries,keyOf){
 const groups=new Map();
 for(const e of eligible(entries)){
  const key=keyOf(e);if(key===null||key===undefined)continue;
  if(!groups.has(key))groups.set(key,new Map());
  const rows=groups.get(key);
  for(const [label,value,unit] of categories(e)){
   const old=rows.get(label);
   if(!old||value>old.value||value===old.value&&cmp(e,old.entry)<0)rows.set(label,{label,value,unit,entry:e});
  }
 }
 return groups;
}
export const speciesRecords=entries=>ranked(entries,e=>e.spec.name);
export const regionalRecords=(entries,regionOf)=>ranked(entries,e=>{const region=regionOf(e);return Number.isSafeInteger(region)&&region>=0?region+"/"+e.spec.name:null;});
export function collectionBook(entries,roster){
 const groups=new Map();
 for(const s of roster)if(s?.name&&!groups.has(s.name))groups.set(s.name,{species:s.name,harvests:0,coats:new Set(),forms:new Set(),tiers:new Set(),traits:new Set()});
 for(const e of eligible(entries)){
  const row=groups.get(e.spec.name);if(!row)continue;
  const g=e.g;row.harvests++;
  if(typeof g.coat==="string")row.coats.add(g.coat);
  if(g.feature==="Antler"&&typeof g.form==="string")row.forms.add(g.form);
  const tier=trophyTier(e);if(tier>=0)row.tiers.add(tier);
  for(const trait of trophyTraits(e))row.traits.add(trait);
 }
 return [...groups.values()].map(r=>({...r,coats:[...r.coats].sort(),forms:[...r.forms].sort(),tiers:[...r.tiers].sort((a,b)=>a-b),traits:[...r.traits].sort()}));
}
export function trophyTraits(e){
 const g=e?.g,traits=new Set();if(!g)return [];
 if(["Albino","Leucistic","Piebald","Melanistic","Pale"].includes(g.coat))traits.add(g.coat);
 if(g.feature==="Antler"){
  if(g.stage==="Velvet")traits.add("Velvet");
  if(g.form==="Cactus")traits.add("Cactus rack");
  if(g.form==="Non-typical")traits.add("Non-typical");
  if([-1,1].some(side=>(g.metrics?.segments??[]).filter(p=>p[0]===side&&p[1]==="Beam").length>1))traits.add("Double main beam");
  for(const part of g.metrics?.segments??[]){
   if(!Array.isArray(part))continue;
   if(part[1]==="Drop")traits.add("Drop tine");
   if(part[1]==="Split")traits.add("Split tine");
   if(part[3]===true)traits.add("Broken antler");
  }
 }
 return [...traits].sort();
}
// One individual per slot. Compare rarity tiers, not incompatible score units.
// Automatically ranked provisional gallery; player-selected pins can follow later.
export function hallOfFame(entries){
 return eligible(entries).slice().sort((a,b)=>trophyTier(b)-trophyTier(a)||trophyTraits(b).length-trophyTraits(a).length||
  (a.r.date??Number.MAX_SAFE_INTEGER)-(b.r.date??Number.MAX_SAFE_INTEGER)||cmp(a,b)).slice(0,10);
}
// Historical shed evidence and the recovered crown remain distinct. Never
// generate a prior rack, invent missing years or expose a post-harvest rack.
export function antlerHistory(entry,entries){
 const g=entry?.g;if(entry?.r?.side||g?.feature!=="Antler"||!id(g.seed)||!number(g.age))return [];
 const year=Number.isSafeInteger(g.year)?g.year:null,rows=new Map();
 if(year!==null)for(const e of entries){
  if(!e.r?.side||e.spec?.name!==entry.spec?.name||e.g?.seed!==g.seed||!Number.isSafeInteger(e.r.season)||e.r.season>=year||!number(e.g.age)||e.g.age>g.age||![-1,1].includes(e.r.side)||!number(e.r.score))continue;
  const r=rows.get(e.r.season)??{year:e.r.season,age:e.g.age,source:"Collected sheds",sides:[]};
  if(!r.sides.some(x=>x.side===e.r.side))r.sides.push({side:e.r.side,score:e.r.score,key:e.key});
  rows.set(e.r.season,r);
 }
 const history=[...rows.values()].sort((a,b)=>a.year-b.year);
 history.push({year,age:g.age,source:"Recovered trophy",score:g.score,unit:g.farmRack?"in":"pts",key:entry.key});
 return history;
}

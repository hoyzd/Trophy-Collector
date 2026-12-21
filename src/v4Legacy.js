import {trophyTier,trophyRarities} from "./genetics.js";
// Optional progression owned by the profile, derived from actual saved records.
const nat=n=>Number.isSafeInteger(n)&&n>=0;
const seed=s=>typeof s==="string"&&/^[a-f0-9]{32}$/.test(s);
const obj=v=>v&&typeof v==="object"&&!Array.isArray(v);
const eligible=e=>e?.g&&seed(e.g.seed)&&e.spec?.name&&!e.r?.side&&!e.r?.legend&&!e.boss&&e.mode!=="Field trial";
export const trophyId=e=>eligible(e)?e.spec.name+"/"+e.g.seed:null;
export function individuals(entries){
 const seen=new Set();
 return entries.filter(e=>{const id=trophyId(e);if(!id||seen.has(id))return false;seen.add(id);return true;});
}
export function careerGoals(entries,roster,regions,rifles,regionOf){
 const list=individuals(entries),goals=[];
 const add=(id,label,count,target,reward,kind="Career")=>goals.push({id,label,count:Math.min(count,target),target,reward,kind,done:count>=target});
 for(const [target,reward] of [[10,500],[50,2000],[100,5000]])add("harvest-"+target,target+" individual trophies",list.length,target,reward);
 const collected=new Set(list.map(trophyTier).filter(t=>t>=0));
 add("rarity-spectrum","Full Spectrum · Collect every rarity",collected.size,trophyRarities.length,10000);
 add("first-unicorn","First Unicorn",Number(collected.has(7)),1,5000);
 add("rare-coats","Collect 3 unusual coat types",new Set(list.filter(e=>!["Natural","Pale"].includes(e.g.coat)).map(e=>e.g.coat)).size,3,1500);
 add("species-10","Collect 10 species",new Set(list.map(e=>e.spec.name)).size,10,1500);
 add("species-all","Complete the current species roster",new Set(list.map(e=>e.spec.name)).size,new Set(roster.map(s=>s.name)).size,6000);
 for(const spec of roster){
  const group=list.filter(e=>e.spec.name===spec.name),coats=new Set(group.map(e=>e.g.coat)),tiers=new Set(group.map(e=>e.g.tier));
  add("collection-"+spec.name,"Collect 3 rarity tiers · "+spec.name,tiers.size,3,400,"Collection");
  add("coats-"+spec.name,"Collect 2 coat variations · "+spec.name,coats.size,2,350,"Collection");
 }
 for(let i=0;i<regions.length;i++){
  const names=new Set(regions[i].map(s=>s.name)),found=new Set(list.filter(e=>regionOf(e)===i&&names.has(e.spec.name)).map(e=>e.spec.name));
  if(names.size)add("region-"+i,"Regional species mastery",found.size,names.size,1000+250*names.size,"Region");
 }
 for(let i=0;i<rifles.length;i++)add("weapon-"+i,rifles[i]+" mastery",list.filter(e=>e.r.gun===i).length,10,750,"Weapon");
 return goals;
}
export function validLegacy(state,entries,goals){
 const v=state.legacy;if(v===undefined)return true;
 if(!obj(v)||Object.keys(v).some(k=>!["claims","pins","walls","extension","title","permit"].includes(k)))return false;
 const ids=new Set(individuals(entries).map(trophyId)),done=new Set(goals.filter(g=>g.done).map(g=>g.id));
 const slots=v.extension===true?16:8;
 const unique=(a,max,check)=>Array.isArray(a)&&a.length<=max&&new Set(a).size===a.length&&a.every(check);
 return (v.claims===undefined||unique(v.claims,512,x=>done.has(x)))&&
  (v.pins===undefined||unique(v.pins,10,x=>ids.has(x)))&&
  (v.walls===undefined||Array.isArray(v.walls)&&v.walls.length===slots&&v.walls.every(x=>x===null||ids.has(x))&&new Set(v.walls.filter(Boolean)).size===v.walls.filter(Boolean).length)&&
  (v.extension===undefined||v.extension===true)&&
  (v.title===undefined||["Collector","Steward","Master Collector"].includes(v.title)&&careerTitles(goals).includes(v.title))&&
  (v.permit===undefined||v.permit===true&&goals.some(g=>g.id==="harvest-50"&&g.done));
}
export function claimLegacy(state,goals,id){
 const goal=goals.find(g=>g.id===id&&g.done);
 if(!goal||!nat(state.freeHunt?.credits)||!nat(goal.reward)||state.legacy?.claims?.includes(id)||!Number.isSafeInteger(state.freeHunt.credits+goal.reward))return false;
 const v=state.legacy??={};(v.claims??=[]).push(id);state.freeHunt.credits+=goal.reward;return true;
}
export const careerTitles=goals=>[...(goals.some(g=>g.id==="harvest-10"&&g.done)?["Collector"]:[]),...(goals.some(g=>g.kind==="Region"&&g.done)?["Steward"]:[]),...(goals.some(g=>g.id==="harvest-100"&&g.done)?["Master Collector"]:[])];
export function selectTitle(state,goals,title){
 if(!careerTitles(goals).includes(title))return false;
 (state.legacy??={}).title=title;return true;
}
export function earnPermit(state,goals){
 if(state.legacy?.permit||!goals.some(g=>g.id==="harvest-50"&&g.done))return false;
 (state.legacy??={}).permit=true;return true;
}
export const lodgePrice=6000;
export function expandLodge(state){
 if(state.legacy?.extension||!nat(state.freeHunt?.credits)||state.freeHunt.credits<lodgePrice)return false;
 const v=state.legacy??={};v.extension=true;v.walls=[...(v.walls??Array(8).fill(null)),...Array(8).fill(null)];
 state.freeHunt.credits-=lodgePrice;return true;
}
export function lodgeWalls(state){return (state.legacy?.walls??Array(state.legacy?.extension?16:8).fill(null)).slice();}
export function moveDisplay(state,entries,slot,id){
 const walls=lodgeWalls(state);
 if(!nat(slot)||slot>=walls.length||id!==null&&!individuals(entries).some(e=>trophyId(e)===id))return false;
 const previous=id===null?-1:walls.indexOf(id);
 if(previous>=0)walls[previous]=null;
 walls[slot]=id;(state.legacy??={}).walls=walls;return true;
}
export function toggleHall(state,entries,id){
 if(!individuals(entries).some(e=>trophyId(e)===id))return false;
 const v=state.legacy??={},pins=v.pins??=[];
 const i=pins.indexOf(id);if(i>=0){pins.splice(i,1);return true;}
 if(pins.length>=10)return false;pins.push(id);return true;
}
export function selectedHall(state,entries,automatic){
 const list=individuals(entries),by=new Map(list.map(e=>[trophyId(e),e]));
 return state.legacy?.pins===undefined?automatic:state.legacy.pins.map(id=>by.get(id)).filter(Boolean);
}
export function relatedTrophies(entries,pedigree,live=[]){
 const list=individuals(entries),by=new Map(list.filter(e=>e.spec.name==="Whitetail").map(e=>[e.g.seed,e]));
 return [...Object.values(pedigree??{}),...live].flatMap(a=>Array.isArray(a.parents)&&by.has(a.seed)?a.parents.filter(id=>by.has(id)&&id!==a.seed).map(id=>({parent:by.get(id),child:by.get(a.seed)})):[]);
}
// Fictional reference goals, not scores from real hunters or official rankings.
export function benchmark(spec,reference){
 if(!spec?.name||!Array.isArray(reference)||!Number.isFinite(reference[0])||reference[0]<=0)return null;
 return {species:spec.name,regionalKg:Math.round(reference[0]*1.15),worldKg:Math.round(reference[0]*1.5),source:"Simulated reference target"};
}

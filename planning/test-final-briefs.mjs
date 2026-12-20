import {worldCatalog} from "./v4WorldCatalog.js";
import {expandCompactBriefs} from "./v4CompactBriefs.js";
import {desertForestBriefs} from "./v4DesertForestBriefs.js";
import {coastHighlandBriefs} from "./v4CoastHighlandBriefs.js";
import {finalFrontierBriefs} from "./v4FinalFrontierBriefs.js";
import {compileDraft} from "./v4DraftCompiler.js";
import {equipmentPlan} from "./v4EquipmentPlan.js";
import {createEquipmentPolicy} from "./v4EquipmentPolicy.js";
import * as engine from "../src/v4RegionalProgression.js";
import {validObjective,evaluateObjective} from "../src/v4Objectives.js";
let checks=0;
const check=(v,m)=>{if(!v)throw Error(m);checks++};
const briefs={...desertForestBriefs,...coastHighlandBriefs,...finalFrontierBriefs};
const cards=expandCompactBriefs(worldCatalog,briefs);
const drafts=worldCatalog.filter(r=>cards[r.id]).map(r=>compileDraft(r,cards[r.id]));
const jobs=drafts.flatMap(d=>d.jobs);
check(drafts.length===24,"24 regions");
check(jobs.length===960,"960 jobs");
check(new Set(jobs.map(j=>j.id)).size===960,"unique ids");
const policy=createEquipmentPolicy(worldCatalog,equipmentPlan,engine);
const req=jobs.filter(j=>j.requiredClass).map(j=>({id:j.id,region:j.regionId,beforeGate:j.chapter,requiredClass:j.requiredClass,modelId:j.requiredClass+".starter"}));
check(policy.audit(req).length===0,"gear audit");
let conditional=0;
for(const d of drafts){
  const region=worldCatalog.find(r=>r.id===d.definition.id);
  check(d.definition.draft===true&&engine.validateRegion(d.definition),"draft gate schema");
  check(d.definition.gates.every((g,i)=>g.contracts.join(",")===d.jobs.slice(i*8,i*8+8).map(j=>j.id).join(",")),"chapter mapping");
  check(d.definition.gates.every((g,i)=>g.trophy===region.chapters[i].trophy.id),"trophy IDs");
  check(d.jobs.every(j=>j.region===null),"no invented indices");
  const seen=new Set(d.jobs.flatMap(j=>j.objective.requirements.map(r=>r.where.species)));
  check(region.species.every(s=>seen.has(s)),"complete regional roster "+region.id);
  check(d.jobs.filter(j=>!j.survey).length>=8,"recovery variety");
}
const fields={minDistanceM:"distanceM",minHour:"hour"};
for(const j of jobs){
  check(validObjective(j.objective),j.id+" schema");
  const session={id:"fixture",region:0,events:j.objective.requirements.flatMap((r,k)=>Array.from({length:r.count},(_,n)=>{
    const facts=Object.fromEntries(Object.entries(r.where).map(([key,value])=>[fields[key]??key,value]));
    return {kind:r.kind,id:k+"."+n,animalId:k+"."+n,sessionId:"fixture",region:0,...facts};
  }))};
  check(evaluateObjective(j.objective,session)?.complete,j.id+" success");
  check(!evaluateObjective(j.objective,{...session,events:[]})?.complete,j.id+" no proof");
  check(!evaluateObjective(j.objective,{...session,events:session.events.map(e=>({...e,site:(j.site+1)%6}))})?.complete,j.id+" wrong site");
  check(!evaluateObjective(j.objective,{...session,events:[...session.events,{kind:"harvest",id:"protected",animalId:"protected",sessionId:"fixture",region:0,species:j.objective.protect[0]}]})?.complete,j.id+" protected");
  if(j.objective.requirements.some(r=>r.count>1))check(!evaluateObjective(j.objective,{...session,events:session.events.map(e=>({...e,animalId:"same"}))})?.complete,j.id+" distinct");
  for(const r of j.objective.requirements)for(const key of Object.keys(r.where).filter(k=>Object.hasOwn(fields,k)||k==="mode")){
    check(!evaluateObjective(j.objective,{...session,events:session.events.map(e=>{const a={...e};delete a[fields[key]??key];return a})})?.complete,j.id+" missing fact");
    conditional++;
  }
}
for(const id of Object.keys(briefs)){
 const region=worldCatalog.find(r=>r.id===id);
 for(let i=0;i<5;i++){
  const clue=cards[id][i].jobs[7];
  check(clue[2]==="evidence"&&clue[3]===region.chapters[i].trophy.species,"authored final clue");
 }
}
for(const bad of ["s99.0","s0.9","h0.0.1.X","s0.0.6","s0.0.1.r"]){
  const broken=JSON.parse(JSON.stringify({egypt:briefs.egypt}));
  broken.egypt[0]=broken.egypt[0].replace(/s1\.0\.2/,bad);
  let rejected=false;try{expandCompactBriefs(worldCatalog,broken)}catch{rejected=true}
  check(rejected,"bad brief "+bad);
}
console.log(checks+" checks; "+req.length+" gear requirements audited.");

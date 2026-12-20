import {worldCatalog} from "./v4WorldCatalog.js";
import {equipmentPlan} from "./v4EquipmentPlan.js";
import {createEquipmentPolicy} from "./v4EquipmentPolicy.js";
import {compileDraft} from "./v4DraftCompiler.js";
import {deltaFrontierChapterCards} from "./v4DeltaFrontierChapterCards.js";
import * as engine from "../src/v4RegionalProgression.js";
import {validObjective,evaluateObjective} from "../src/v4Objectives.js";
let checks=0;
const check=(v,m)=>{if(!v)throw Error(m);checks++};
const policy=createEquipmentPolicy(worldCatalog,equipmentPlan,engine);
const legacy={okavango:2,kalahari:3,"west-congo":4};
const drafts=worldCatalog.filter(r=>deltaFrontierChapterCards[r.id]).map(r=>compileDraft(r,deltaFrontierChapterCards[r.id],legacy[r.id]??null));
const jobs=drafts.flatMap(d=>d.jobs);
check(drafts.length===5,"five regions");
check(jobs.length===200,"200 jobs");
check(new Set(jobs.map(j=>j.id)).size===200,"unique ids");
for(const d of drafts){
  check(d.definition.draft===true,"draft");
  check(engine.validateRegion(d.definition),"gate schema");
  check(d.definition.gates.every((g,i)=>g.contracts.join(",")===d.jobs.slice(i*8,i*8+8).map(j=>j.id).join(",")),"chapter mapping");
  check(d.jobs.every(j=>j.region===(legacy[j.regionId]??null)),"preserve legacy indices");
}
const req=jobs.filter(j=>j.requiredClass).map(j=>({id:j.id,region:j.regionId,beforeGate:j.chapter,requiredClass:j.requiredClass,modelId:j.requiredClass+".starter"}));
check(policy.audit(req).length===0,"gear audit "+JSON.stringify(policy.audit(req)));
const fields={minAge:"age",minDistanceM:"distanceM",maxDistanceM:"distanceM",maxHits:"hits",minHour:"hour",maxHour:"hour"};
let conditional=0;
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
  for(const rule of j.objective.requirements){
    for(const key of Object.keys(rule.where).filter(k=>Object.hasOwn(fields,k)||k==="mode")){
      const field=fields[key]??key;
      check(!evaluateObjective(j.objective,{...session,events:session.events.map(e=>{const a={...e};delete a[field];return a;})})?.complete,j.id+" missing "+key);
      conditional++;
    }
  }
}
check(jobs.some(j=>j.regionId==="west-congo"&&j.requiredClass==="spear"),"Congo heritage");
check(jobs.some(j=>j.regionId==="alaska"&&j.requiredClass==="revolver"),"Alaska handgun");
check(jobs.some(j=>j.regionId==="canada"&&j.requiredClass==="straight-pull"),"Canada equipment");
check(conditional>20,"condition diversity");
const region=worldCatalog.find(r=>r.id==="canada");
const cards=deltaFrontierChapterCards.canada;
for(const condition of [{site:5},{species:"wrong"},{minAge:-1},{maxHits:1.5},{minDistanceM:100,maxDistanceM:20}]){
  const altered=JSON.parse(JSON.stringify(cards));
  altered[0].jobs[0][9]=condition;
  let rejected=false;try{compileDraft(region,altered)}catch{rejected=true}
  check(rejected,"invalid fact rejected "+JSON.stringify(condition));
}
console.log(checks+" assertions; "+req.length+" mandatory assignments audited.");

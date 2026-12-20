import {worldCatalog} from "./v4WorldCatalog.js";
import {equipmentPlan} from "./v4EquipmentPlan.js";
import {createEquipmentPolicy} from "./v4EquipmentPolicy.js";
import {compileDraft} from "./v4DraftCompiler.js";
import {heritageWetlandsChapterCards} from "./v4HeritageWetlandsChapterCards.js";
import * as engine from "../src/v4RegionalProgression.js";
import {validObjective,evaluateObjective} from "../src/v4Objectives.js";
let checks=0;
const check=(v,m)=>{if(!v)throw Error(m);checks++};
const policy=createEquipmentPolicy(worldCatalog,equipmentPlan,engine);
const legacy={};
const drafts=worldCatalog.filter(r=>heritageWetlandsChapterCards[r.id]).map(r=>compileDraft(r,heritageWetlandsChapterCards[r.id],legacy[r.id]??null));
const jobs=drafts.flatMap(d=>d.jobs);
check(drafts.length===4,"four regions");
check(jobs.length===160,"160 jobs");
check(new Set(jobs.map(j=>j.id)).size===160,"unique ids");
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
    for(const key of Object.keys(rule.where).filter(k=>Object.hasOwn(fields,k)||k==="mode"||k==="sex")){
      const field=fields[key]??key;
      check(!evaluateObjective(j.objective,{...session,events:session.events.map(e=>{const a={...e};delete a[field];return a;})})?.complete,j.id+" missing "+key);
      conditional++;
    }
  }
}
check(jobs.some(j=>j.regionId==="montana"&&j.requiredClass==="lever-action"),"Montana lever action");
check(jobs.some(j=>j.regionId==="montana"&&j.requiredClass==="falling-block"),"Montana falling block");
check(jobs.some(j=>j.regionId==="australian-outback"&&j.requiredClass==="slingshot"),"Outback heritage");
check(jobs.some(j=>j.regionId==="louisiana"&&j.requiredClass==="air-rifle"&&j.objective.requirements[0].where.species==="Nutria"),"Louisiana invasive series");
check(jobs.some(j=>j.regionId==="siberia"&&j.requiredClass==="straight-pull"),"Siberia straight pull");
const testRegion=worldCatalog.find(r=>r.id==="australian-outback");
for(const mutate of [
  a=>{a[0].jobs[0][0]="dust-feather"},
  a=>{a[0].jobs[0][9]={minHour:24}},
  a=>{a[0].jobs[0][9]={maxHour:25}}
]){
  const cards=JSON.parse(JSON.stringify(heritageWetlandsChapterCards["australian-outback"]));
  mutate(cards);
  let rejected=false;
  try{compileDraft(testRegion,cards)}catch{rejected=true}
  check(rejected,"compiler rejects trophy collision or invalid hour");
}
console.log(checks+" assertions; "+req.length+" mandatory assignments audited.");

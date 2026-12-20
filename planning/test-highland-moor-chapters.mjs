import {worldCatalog} from "./v4WorldCatalog.js";
import {equipmentPlan} from "./v4EquipmentPlan.js";
import {createEquipmentPolicy} from "./v4EquipmentPolicy.js";
import {compileDraft} from "./v4DraftCompiler.js";
import {highlandIslandChapterCards} from "./v4HighlandIslandChapterCards.js";
import {moorSteppeChapterCards} from "./v4MoorSteppeChapterCards.js";
import * as engine from "../src/v4RegionalProgression.js";
import {validObjective,evaluateObjective} from "../src/v4Objectives.js";
let checks=0;
const check=(v,m)=>{if(!v)throw Error(m);checks++};
const cards={...highlandIslandChapterCards,...moorSteppeChapterCards};
const policy=createEquipmentPolicy(worldCatalog,equipmentPlan,engine);
const drafts=worldCatalog.filter(r=>cards[r.id]).map(r=>compileDraft(r,cards[r.id]));
const jobs=drafts.flatMap(d=>d.jobs);
check(drafts.length===8,"eight regions");
check(jobs.length===320,"320 jobs");
check(new Set(jobs.map(j=>j.id)).size===320,"unique ids");
for(const d of drafts){
  check(d.definition.draft===true,"draft "+d.definition.id);
  check(engine.validateRegion(d.definition),"gate schema "+d.definition.id);
  check(d.definition.gates.every((g,i)=>g.contracts.join(",")===d.jobs.slice(i*8,i*8+8).map(j=>j.id).join(",")),"chapter mapping");
  check(d.jobs.every(j=>j.region===null),"no invented runtime IDs");
  check(new Set(d.jobs.flatMap(j=>j.objective.requirements.map(r=>r.where.species))).size>=10,"wildlife variety "+d.definition.id);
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
check(jobs.some(j=>j.regionId==="new-zealand"&&j.requiredClass==="falling-block"),"NZ heritage");
check(jobs.some(j=>j.regionId==="scotland"&&j.requiredClass==="over-under"),"Scottish sporting");
check(jobs.some(j=>j.regionId==="scotland"&&j.requiredClass==="longbow"),"Scottish archery");
check(jobs.some(j=>j.regionId==="arizona"&&j.requiredClass==="pistol"),"Arizona handgun");
check(jobs.some(j=>j.regionId==="yukon"&&j.requiredClass==="revolver"),"Yukon handgun");
check(jobs.every(j=>!(j.regionId==="madagascar"&&j.objective.requirements.some(r=>r.kind==="harvest"&&/lemur|sifaka/i.test(r.where.species)))),"protected introduction and primate surveys");
check(jobs.every(j=>!(j.regionId==="india"&&j.objective.requirements.some(r=>r.kind==="harvest"&&r.where.species==="Tiger"))),"no premature final tiger harvest");
check(jobs.every(j=>!(j.regionId==="himalayas"&&j.objective.requirements.some(r=>r.kind==="harvest"&&r.where.species==="Snow leopard"))),"no premature final leopard harvest");
console.log(checks+" assertions; "+req.length+" mandatory assignments audited.");

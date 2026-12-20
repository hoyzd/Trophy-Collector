// Run in the integration checkout after copying planning/:
// node planning/test-reserve-contracts.mjs
import {reserveContracts as jobs,reserveDraftDefinition as draft} from "./v4ReserveContracts.js";
import {worldCatalog} from "./v4WorldCatalog.js";
import {equipmentPlan} from "./v4EquipmentPlan.js";
import {createEquipmentPolicy} from "./v4EquipmentPolicy.js";
import * as engine from "../src/v4RegionalProgression.js";
import {validObjective,evaluateObjective} from "../src/v4Objectives.js";
let checks=0;
const check=(b,m)=>{if(!b)throw Error(m);checks++};
const region=worldCatalog.find(r=>r.id==="reserve");
check(jobs.length===40,"40 jobs");
check(new Set(jobs.map(j=>j.id)).size===40,"unique ids");
check(draft.gates.length===5&&draft.draft===true,"unpublished five gates");
check(engine.validateRegion(draft),"canonical gate schema");
check(draft.gates.every((g,i)=>g.contracts.join(",")===jobs.slice(i*8,i*8+8).map(j=>j.id).join(",")),"canonical chapters");
check(draft.gates.every((g,i)=>g.trophy===region.chapters[i].trophy.id),"existing trophy identity");
check(jobs.every(j=>j.readiness==="draft"&&j.dependencies.length>0),"not live");
check(jobs.every(j=>j.objective.requirements.every(r=>region.species.includes(r.where.species))),"roster linkage");
check(new Set(jobs.flatMap(j=>j.objective.requirements.map(r=>r.where.species))).size===11,"varied roster");
check(jobs.filter(j=>!j.survey).length===19,"hunting balance");
check(jobs.every(j=>j.site>=0&&j.site<6),"proposed sites");
const policy=createEquipmentPolicy(worldCatalog,equipmentPlan,engine);
check(policy.audit(jobs.filter(j=>j.requiredClass).map(j=>({id:j.id,region:j.regionId,beforeGate:j.chapter,requiredClass:j.requiredClass,modelId:j.requiredClass+".starter"}))).length===0,"all required starter weapons attainable");
for(const j of jobs){
  check(validObjective(j.objective),j.id+" schema");
  const session={id:"fixture",region:6,events:j.objective.requirements.flatMap((r,k)=>Array.from({length:r.count},(_,n)=>{
    const {minAge,minPoints,minDistanceM,maxDistanceM,...where}=r.where;
    return {kind:r.kind,sessionId:"fixture",region:6,id:k+"."+n,animalId:k+"."+n,...where,
      ...(minAge!==undefined?{age:minAge}:{}),...(minPoints!==undefined?{points:minPoints}:{}),
      ...(minDistanceM!==undefined?{distanceM:minDistanceM}:{}),...(maxDistanceM!==undefined?{distanceM:maxDistanceM}:{})};
  }))};
  check(evaluateObjective(j.objective,session)?.complete,j.id+" positive");
  check(!evaluateObjective(j.objective,{...session,events:[]})?.complete,j.id+" empty rejected");
  check(!evaluateObjective(j.objective,{...session,events:[...session.events,{kind:"harvest",sessionId:"fixture",region:6,id:"protected",animalId:"protected",species:j.objective.protect[0]}]})?.complete,j.id+" protection");
}
console.log(checks+" Reserve draft checks passed.");

// Run in the integration checkout with canonical V4 modules.
import {worldCatalog} from "./v4WorldCatalog.js";
import {equipmentPlan} from "./v4EquipmentPlan.js";
import {createEquipmentPolicy} from "./v4EquipmentPolicy.js";
import {compileDraft} from "./v4DraftCompiler.js";
import {regionalChapterCards} from "./v4RegionalChapterCards.js";
import * as engine from "../src/v4RegionalProgression.js";
import {validObjective,evaluateObjective} from "../src/v4Objectives.js";
let checks=0;
const check=(v,m)=>{if(!v)throw Error(m);checks++};
const policy=createEquipmentPolicy(worldCatalog,equipmentPlan,engine);
const drafts=worldCatalog.filter(r=>regionalChapterCards[r.id]).map(r=>compileDraft(r,regionalChapterCards[r.id],r.id==="serengeti"?0:null));
check(drafts.length===4,"four regions");
const jobs=drafts.flatMap(d=>d.jobs);
check(jobs.length===160,"160 jobs");
check(new Set(jobs.map(j=>j.id)).size===160,"unique ids");
for(const d of drafts){
  check(d.definition.draft===true,"draft");
  check(engine.validateRegion(d.definition),"gate schema");
  check(d.definition.gates.every((g,i)=>g.contracts.join(",")===d.jobs.slice(i*8,i*8+8).map(j=>j.id).join(",")),"chapter mapping");
  check(d.jobs.every(j=>j.regionId==="serengeti"?j.region===0:j.region===null),"no invented save indices");
}
const req=jobs.filter(j=>j.requiredClass).map(j=>({id:j.id,region:j.regionId,beforeGate:j.chapter,requiredClass:j.requiredClass,modelId:j.requiredClass+".starter"}));
check(policy.audit(req).length===0,"gear audit "+JSON.stringify(policy.audit(req)));
for(const j of jobs){
  check(validObjective(j.objective),j.id+" schema");
  const session={id:"fixture",region:0,events:j.objective.requirements.flatMap((r,k)=>Array.from({length:r.count},(_,n)=>({kind:r.kind,id:k+"."+n,animalId:k+"."+n,sessionId:"fixture",region:0,...r.where})))};
  check(evaluateObjective(j.objective,session)?.complete,j.id+" success");
  check(!evaluateObjective(j.objective,{...session,events:[]})?.complete,j.id+" no proof");
  check(!evaluateObjective(j.objective,{...session,events:session.events.map(e=>({...e,site:(j.site+1)%6}))})?.complete,j.id+" wrong site");
  check(!evaluateObjective(j.objective,{...session,events:[...session.events,{kind:"harvest",id:"protected",animalId:"protected",sessionId:"fixture",region:0,species:j.objective.protect[0]}]})?.complete,j.id+" protected");
  if(j.objective.requirements.some(r=>r.count>1))check(!evaluateObjective(j.objective,{...session,events:session.events.map(e=>({...e,animalId:"same"}))})?.complete,j.id+" distinct");
}
check(jobs.filter(j=>j.regionId==="texas"&&j.requiredClass==="ar"&&j.objective.requirements[0].where.species==="Feral hog").length>=6,"Texas hog AR");
check(jobs.filter(j=>j.regionId==="mississippi"&&j.requiredClass==="shotgun").length>=10,"Mississippi shotgun");
check(jobs.some(j=>j.id==="florida.uninvited-guests"&&j.requiredClass==="air-rifle"),"Florida introduction");
console.log(checks+" assertions; "+req.length+" mandatory weapon assignments audited.");

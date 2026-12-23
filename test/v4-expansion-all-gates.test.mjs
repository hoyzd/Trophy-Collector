import test from "node:test";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {expansionDrafts} from "../src/v4ExpansionDrafts.js";
import {canonicalExpansionSpecies} from "../src/v4ExpansionRoster.js";
import {readExpansionProgress,expansionProgressAt,canLaunchExpansion,expansionRegionAccess,validateExpansionArchive} from "../src/v4ExpansionProgression.js";
import {evaluateObjective} from "../src/v4ExpansionObjectives.js";
import {isExpansionPhysicalClue} from "../src/v4ExpansionPhysicalClue.js";
import {species} from "../src/game.js";
import {genetics} from "../src/genetics.js";
import {currentBodyVersion} from "../src/wildlife.js";
import {expansionBuildRegistry} from "../src/v4ExpansionRegistry.js";

// These are explicitly synthetic schedule/receipt-shape fixtures, not live
// encounters, reviewed geometry/physical clues, or actual species approvals.
// The actual objective evaluator and receipt parser are used for all jobs;
// the canonical archive and launch authorities must refuse these fixtures.
const hash=s=>createHash("md5").update(s).digest("hex");
const spec=species.find(s=>s.name==="Whitetail"); // valid genetics envelope shape only, never another species' model
const contacts=[{zone:"Lungs",path:[0],point:[0,0,0],direction:[1,0,0],contact:[0,0,0]}];
const drafts=expansionDrafts(),order=drafts.flatMap(d=>d.definition.gates.flatMap(g=>[
 ...g.contracts.map(id=>({kind:"contract",region:d.definition.slot??d.jobs[0].region,id,job:d.jobs.find(j=>j.id===id)})),
 {kind:"trophy",region:d.jobs[0].region,id:g.trophy}]));
function proof(step,index){
 if(step.kind==="trophy")return {expansionTrophy:step.id,encounterVersion:"fixture-shape",requiredClass:null,c:step.region,site:0,id:species.indexOf(spec),gun:0,reward:1,xp:1,date:1,distance:1,bodyVersion:currentBodyVersion(spec),genes:genetics(spec,hash(`shape-only-${index}`)),zones:["Lungs"],impacts:contacts};
 const {job}=step,result={id:`expansion-fixture-${index}`,region:job.region,events:[]};
 for(const req of job.objective.requirements)for(let n=0;n<req.count;n++){
  const w=req.where,e={sessionId:result.id,region:job.region,kind:req.kind,animalId:hash(`${job.id}-${result.events.length}`),species:canonicalExpansionSpecies(w.species),site:job.site};
  for(const [key,value] of Object.entries(w)){
   if(key==="species"||key==="site"||key==="sites")continue;
   if(key.startsWith("min")||key.startsWith("max")){
    const x=key.slice(3),fact=x[0].toLowerCase()+x.slice(1);if(key.startsWith("min")||e[fact]===undefined)e[fact]=value;
   }else e[key]=value;
  }
  if(req.kind==="harvest"){e.weapon=0;e.hits??=1;e.recovered=true;}
  if(req.kind==="track")e.trackWitness={version:1,animalId:e.animalId,species:e.species,site:e.site,x:0,z:0,laidAt:0,drawnAt:.1,readAt:.2,distanceM:1,clear:true};
  if(req.kind==="evidence"&&isExpansionPhysicalClue(job))e.artifact={syntheticShapeOnly:true};
  if(req.kind==="evidence"&&job.dependencies?.includes("scripted-interruption")){e.sceneKind="protected-scene";e.sceneRevision="fixture-shape";}
  result.events.push(e);
 }
 const objective={protect:job.objective.protect.map(canonicalExpansionSpecies),requirements:job.objective.requirements.map(r=>({...r,where:{...r.where,species:canonicalExpansionSpecies(r.where.species)}}))};
 assert.equal(evaluateObjective(objective,result)?.complete,true,job.id);return result;
}

test("all 540 appended schedule steps enforce each 8+1 chapter and 45-step region, while synthetic proof cannot pass canonical archive or unlock",()=>{
 assert.equal(order.length,540);assert.equal(order.filter(x=>x.kind==="contract").length,480);assert.equal(order.filter(x=>x.kind==="trophy").length,60);
 let state=readExpansionProgress(undefined);
 for(const [index,step] of order.entries()){
  const current=expansionProgressAt(state,step.region);assert.deepEqual(current.next,{kind:step.kind,id:step.id});assert.equal(current.complete,false);
  if(index%9===8)assert.equal(step.kind,"trophy");else assert.equal(step.kind,"contract");
  const receipt={region:step.region,kind:step.kind,id:step.id,proof:proof(step,index)};
  state={version:2,receipts:[...state.receipts,receipt],completed:{...state.completed,[step.region]:(state.completed[step.region]??0)+1}};
  assert.ok(readExpansionProgress(state),step.id);
  if(index%9===8){const after=expansionProgressAt(state,step.region),chapter=Math.floor((index%45)/9)+1;assert.equal(after.contracts,chapter*8);assert.equal(after.trophies,chapter);assert.equal(after.complete,chapter===5);}
  if(index%45===44){for(let c=8;c<20;c++)assert.equal(expansionProgressAt(state,c).complete,c<=step.region);}
 }
 assert.equal(state.receipts.length,540);assert.equal(Object.values(state.completed).length,12);
 const registry=expansionBuildRegistry(),access={legacyComplete:true,readySlots:[],harvests:[],species,registry};
 assert.equal(validateExpansionArchive(state,[],species,registry),false);
 for(const c of Array.from({length:12},(_,i)=>i+8)){
  assert.equal(expansionRegionAccess(state,c,access).available,false);
  const first=order[(c-8)*45];assert.equal(canLaunchExpansion(state,c,first.kind,first.id,access),false);
 }
 for(const i of [8,17,26,35,44,89,134,179,224,269,314,359,404,449,494]){
  const bad=structuredClone(state);bad.receipts.splice(i,1);bad.completed[order[i].region]--;assert.equal(readExpansionProgress(bad),null);
 }
 // Removing the final receipt is a valid incomplete prefix, never a full region.
 const last=structuredClone(state);last.receipts.pop();last.completed[19]--;assert.ok(readExpansionProgress(last));assert.equal(expansionProgressAt(last,19).complete,false);
});

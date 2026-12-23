import test from "node:test";
import {createHash} from "node:crypto";
import assert from "node:assert/strict";
import {regionIds,regionSlot,regionId,regionKey} from "../src/v4RegionSlots.js";
import {order,names} from "../src/story.js";
import {expansionCatalog} from "../src/v4ExpansionCampaignData.js";
import {expansionDrafts,expansionDraft} from "../src/v4ExpansionDrafts.js";
import {expansionBuildRegistry} from "../src/v4ExpansionRegistry.js";
import {canonicalExpansionSpecies} from "../src/v4ExpansionRoster.js";
import {createExpansionSessionBook,evaluateObjective} from "../src/v4ExpansionObjectives.js";
import {readExpansionProgress,expansionProgressAt,expansionRegionAccess,canLaunchExpansion,createExpansionProgression,validateExpansionArchive} from "../src/v4ExpansionProgression.js";
import {genetics} from "../src/genetics.js";
import {commitExpansionReward} from "../src/v4ExpansionReward.js";
import {storeDedicatedTrophyAttempt} from "../src/v4DedicatedTrophyAttempt.js";
import {validRequiredArchiveUniqueness} from "../src/v4RequiredFieldEvidence.js";
import {species,regions,fresh,restore} from "../src/game.js";

import * as T from "../vendor/three.module.min.js";
import {tracks,consumeTrackEvidence} from "../src/tracks.js";
import {coloradoClueDescriptors,cluePlacementCandidate,legacyClueField} from "../planning/v4LegacyClueField.js";
import {expansionSiteForSlot,expansionHeight,expansionWater} from "../src/v4ExpansionTerrain.js";
import {isExpansionPhysicalClue} from "../src/v4ExpansionPhysicalClue.js";
// Private geometry fixtures bind exact candidate descriptors/placement; these
// are not approved production views or unseeded campaign evidence.
function clueFixture(job){
 const desc=coloradoClueDescriptors().find(d=>d.jobId===job.id),site=expansionSiteForSlot(8,job.site),
   view={region:8,site:job.site,revision:"fixture-view",poseRevision:"fixture-pose",reviewed:true,half:site.half,far:site.far,pose:{id:"fixture-camera",x:0,z:0,yaw:0,checkedSightline:true}};
 const terrain={height:(x,z)=>expansionHeight(site,x,z),water:(x,z)=>expansionWater(site,x,z),blocked:()=>false};
 const placement=cluePlacementCandidate(desc,view,terrain);assert.ok(placement);
 view.cluePlacements={[desc.id]:{...placement,reviewed:true,placementRevision:"fixture-clue"}};
 const normalized={...job,readiness:"reviewed",objective:{...job.objective,protect:job.objective.protect.map(canonicalExpansionSpecies),requirements:job.objective.requirements.map(r=>({...r,where:{...r.where,species:canonicalExpansionSpecies(r.where.species)}}))}};
 const scene=new T.Scene(),field=legacyClueField({job:normalized,view,scene,terrain,readView:()=>view});assert.ok(field);
 const camera=new T.PerspectiveCamera(48,1.5,.05,450);camera.position.set(0,2,0);camera.lookAt(scene.children[0].children[0].getWorldPosition(new T.Vector3()));camera.updateMatrixWorld(true);
 field.scan(camera,0,{glass:true});field.scan(camera,.35,{glass:true});const proof=field.scan(camera,.7,{glass:true});assert.ok(proof);field.dispose();return {proof,view};
}
const clueViews={0:clueFixture(expansionDraft(8).jobs.find(j=>j.id==="colorado.carved-tree")).view};
const gateRegistry=new Map([[8,{region:8,regionId:"colorado",clueViews}]]);
const readySlots=Array.from({length:12},(_,i)=>i+8);
// Test-only registry includes two not-yet-registered authored species so
// gate shape can be checked independently. They are not live game models.
const gateSpecies=[...species,{name:"Pronghorn"},{name:"Dusky grouse"}];
function gateHarvests(state){
 return state.receipts.filter(r=>r.kind==="contract").flatMap(r=>r.proof.events.filter(e=>e.kind==="harvest").map(e=>({
  c:r.region,site:e.site,id:gateSpecies.findIndex(s=>s.name===e.species),gun:e.weapon,genes:{seed:e.animalId,sex:e.sex},
  distance:Math.round(e.distanceM),date:120,reward:100,xp:40,zones:Array(e.hits).fill("Lungs"),
  impacts:Array.from({length:e.hits},()=>({zone:"Lungs",path:[0],point:[0,0,0],direction:[1,0,0],contact:[0,0,0]})),
  requiredFieldEvidence:{version:1,region:r.region,site:e.site,animalId:e.animalId,born:0,ageMonths:e.age*12,distanceM:e.distanceM,observedAtTick:e.age*12,jobId:r.id},
  requiredFieldConditions:{hour:e.hour,weather:e.weather}
 })));
}
const empty=()=>readExpansionProgress(undefined);
function trackFixture(e){
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(43,1,.025,100),root=new T.Group();
 const layer=tracks(scene,{height:()=>0,water:()=>false,blocked:()=>false,habitat:{site:e.site}},()=>({volume:0,pan:0}));
 camera.position.set(0,1.4,0);camera.lookAt(0,0,-10);camera.updateMatrixWorld(true);
 layer.step({root,spec:{name:e.species,size:1},record:{seed:e.animalId},velocity:0,bleed:0},{x:0,z:-10},1);layer.update(1,.01,[]);
 return consumeTrackEvidence(layer.readEvidence(camera,2));
}
function unitEvents(job){
 // Synthetic unit fixtures exercise the evaluator and gate shape only; they
 // are not evidence of a real hunt or a production review.
 const session={id:"unit-"+job.id,region:job.region,events:[]};
 for(const req of job.objective.requirements)for(let n=0;n<req.count;n++){
  const w=req.where,e={sessionId:session.id,region:job.region,kind:req.kind,
    animalId:job.id+"-"+req.kind+"-"+w.species+"-"+n,species:canonicalExpansionSpecies(w.species),site:w.site};
  if(req.kind==="harvest")Object.assign(e,{weapon:0,hits:1,recovered:true});
  for(const [key,value] of Object.entries(w)){
   if(key==="species"||key==="site")continue;
   if(key.startsWith("min")||key.startsWith("max")){
    const x=key.slice(3),fact=x[0].toLowerCase()+x.slice(1);
    if(key.startsWith("min")||e[fact]===undefined)e[fact]=value;
   }else e[key]=value;
  }
  if(req.kind==="harvest"){
   e.animalId=createHash("md5").update(e.animalId).digest("hex");
   e.age=Math.ceil((e.age??4)*12)/12;e.distanceM=e.distanceM??55.4;e.sex=e.sex??"Male";e.hour=e.hour??7;e.weather=e.weather??"clear";
  }
  if(req.kind==="track")e.trackWitness=trackFixture(e);
  if(req.kind==="evidence"&&isExpansionPhysicalClue(job))e.artifact=clueFixture(job).proof;
  session.events.push(e);
 }
 return session;
}
function appendContract(state,job){
 return {version:2,receipts:[...state.receipts,{region:job.region,kind:"contract",id:job.id,proof:unitEvents(job)}],
  completed:{...state.completed,[job.region]:(state.completed[job.region]??0)+1}};
}
test("twenty unique stable slots, exact expansion order, 480 additional unique contracts and 60 gates",()=>{
 const ids=regionIds.slice(8);
 assert.deepEqual(ids,["colorado","florida","brazil","canada","texas","alaska","australian-outback","montana","siberia","louisiana","new-zealand","himalayas"]);
 assert.equal(new Set(regionIds).size,20);
 assert.deepEqual(order,[7,6,0,1,2,3,4,5]);assert.equal(names[7],"Ohio");assert.equal(regions.length,8);
 for(let i=0;i<20;i++){assert.equal(regionSlot(regionId(i)),i);assert.equal(regionKey(String(i)),i);}
 for(const invalid of ["00","08","20","-1","1e1"," 10","constructor"])assert.equal(regionKey(invalid),null);
 const drafts=expansionDrafts(),jobs=drafts.flatMap(d=>d.jobs),trophies=drafts.flatMap(d=>d.definition.gates.map(g=>g.trophy));
 assert.equal(jobs.length,480);assert.equal(trophies.length,60);assert.equal(new Set([...jobs.map(j=>j.id),...trophies]).size,540);
 drafts.forEach((draft,n)=>{
  assert.equal(draft.definition.id,ids[n]);assert.equal(draft.jobs.length,40);
  assert.equal(expansionCatalog[n].sites.length,6);
  assert.ok(expansionCatalog[n].species.length>=10&&expansionCatalog[n].species.length<=15);
  for(const gate of draft.definition.gates)assert.equal(gate.contracts.length,8);
  assert.deepEqual(draft.definition.gates.flatMap(g=>g.contracts),draft.jobs.map(j=>j.id));
 });
 assert.equal(expansionBuildRegistry().size,0);
 const draft=expansionDraft(8);draft.jobs.pop();assert.equal(expansionDraft(8).jobs.length,40);
});
test("unmodified older saves restore; expansion cannot open from count-only or reordered proof",()=>{
 const old=fresh();old.credits=77;old.freeHunt.credits=66;
 assert.equal(restore(JSON.stringify(old)).credits,77);assert.equal(restore(JSON.stringify(old)).freeHunt.credits,66);
 assert.deepEqual(readExpansionProgress(undefined),empty());
 assert.deepEqual(readExpansionProgress({version:1,completed:{}}),empty());
 for(const bogus of [{version:1,completed:{8:45}},{version:2,receipts:[],completed:{8:45}},null,{version:2,receipts:[],completed:{"08":45}}])
  assert.equal(readExpansionProgress(bogus),null);
 const draft=expansionDraft(8),valid=appendContract(empty(),draft.jobs[0]);
 assert.equal(readExpansionProgress(valid).completed[8],1);
 const bad=structuredClone(valid);bad.receipts[0].proof.events=[];assert.equal(readExpansionProgress(bad),null);
 assert.equal(readExpansionProgress(appendContract(empty(),draft.jobs[1])),null);
 assert.equal(readExpansionProgress(appendContract(empty(),expansionDraft(9).jobs[0])),null);
});
test("seven contracts do not grant a trophy, eight do; wrong region and missing review block launch",()=>{
 const draft=expansionDraft(8),trophy=draft.definition.gates[0].trophy, access={legacyComplete:true,readySlots,harvests:[],species:gateSpecies,registry:gateRegistry};
 let state=empty();
 for(let i=0;i<8;i++){
  assert.equal(canLaunchExpansion(state,8,"trophy",trophy,access),false);
  assert.equal(canLaunchExpansion(state,8,"contract",draft.jobs[i].id,access),true);
  assert.equal(canLaunchExpansion(state,9,"contract",expansionDraft(9).jobs[0].id,access),false);
  state=appendContract(state,draft.jobs[i]);access.harvests=gateHarvests(state);
 }
 assert.equal(expansionProgressAt(state,8).contracts,8);
 const duplicateSession=structuredClone(state),same=duplicateSession.receipts[0].proof.id;
 duplicateSession.receipts[1].proof.id=same;for(const e of duplicateSession.receipts[1].proof.events)e.sessionId=same;
 assert.equal(readExpansionProgress(duplicateSession),null);
 const duplicateAnimal=structuredClone(state),harvests=duplicateAnimal.receipts.map(r=>r.proof.events.find(e=>e.kind==="harvest")).filter(Boolean);
 assert.ok(harvests.length>=2);harvests[1].animalId=harvests[0].animalId;assert.equal(readExpansionProgress(duplicateAnimal),null);

 const wrongTrack=structuredClone(state);wrongTrack.receipts[2].proof.events[0].trackWitness.site=5;assert.equal(readExpansionProgress(wrongTrack),null);
 const staticSubstitute=structuredClone(state);delete staticSubstitute.receipts[7].proof.events[0].artifact;
 assert.equal(readExpansionProgress(staticSubstitute),null);
 const moved=structuredClone(state);moved.receipts[7].proof.events[0].artifact.x+=1;
 assert.equal(expansionRegionAccess(moved,8,access).reason,"archive");
 assert.equal(canLaunchExpansion(state,8,"trophy",trophy,access),true);
 assert.equal(expansionRegionAccess(state,8,{...access,harvests:[]}).reason,"archive");
 const edited=structuredClone(state);const harvest=edited.receipts.flatMap(r=>r.proof.events).find(e=>e.kind==="harvest");
 harvest.distanceM+=.01;assert.equal(expansionRegionAccess(edited,8,access).reason,"archive");
 // Exact historical reviewed view remains replayable after a later source
 // view revision, never reconstructed from the player's receipt.
 const historicRegistry=new Map([[8,{region:8,regionId:"colorado",clueViews:{},clueHistory:{"colorado.carved-tree.clue":[clueViews[0]]}}]]);
 assert.equal(canLaunchExpansion(state,8,"trophy",trophy,{...access,registry:historicRegistry}),true);
 assert.equal(expansionRegionAccess(state,8,{...access,registry:new Map()}).reason,"archive");
 assert.equal(canLaunchExpansion(state,8,"contract",draft.jobs[8].id,access),false);
 assert.equal(expansionRegionAccess(state,8,{legacyComplete:false,readySlots}).reason,"legacy");
 assert.equal(expansionRegionAccess(state,8,{...access,readySlots:[]}).reason,"review");
});
test("one-use sessions retain immutable earned proof and plain success booleans cannot pay",()=>{
 let raw,writes=0;
 const p=createExpansionProgression({read:()=>raw,access:()=>({legacyComplete:true,readySlots}),commit:next=>{raw=next;writes++;return true;}});
 const job=expansionDraft(8).jobs[0];
 assert.equal(p.begin(8,"contract",job.id,()=>({complete:true,failed:false})).settle(),false);
 const proof=unitEvents(job),book=createExpansionSessionBook();
 const objective={protect:job.objective.protect.map(canonicalExpansionSpecies),requirements:job.objective.requirements.map(r=>({...r,where:{...r.where,species:canonicalExpansionSpecies(r.where.species)}}))};
 const session=book.start({id:proof.id,region:8,sites:[job.site],assess:s=>evaluateObjective(objective,s),objective});
 proof.events.forEach(e=>session.record(e));
 const handle=p.begin(8,"contract",job.id,session.completedResult);
 assert.equal(session.finish().complete,true);
 assert.equal(handle.settle(),true);
 assert.equal(handle.settle(),false);assert.equal(writes,1);
 assert.equal(expansionProgressAt(raw,8).contracts,1);
 const bad=structuredClone(raw);bad.receipts[0].proof.events[0].site+=1;assert.equal(readExpansionProgress(bad),null);
});
test("a trophy receipt without the exact matching archived recovery cannot unlock the next chapter",()=>{
 const draft=expansionDraft(8),trophy=draft.definition.gates[0].trophy;
 let state=empty();for(let i=0;i<8;i++)state=appendContract(state,draft.jobs[i]);
 const spec=species.find(s=>s.name==="Mule");
 const report={expansionTrophy:trophy,encounterVersion:"fixture-v1",requiredClass:null,c:8,site:0,id:species.indexOf(spec),gun:0,reward:300,xp:80,date:120,distance:81,bodyVersion:"mule-1",
  genes:genetics(spec,"ab".repeat(16)),zones:["Lungs"],impacts:[{zone:"Lungs",path:[0],point:[0,0,0],direction:[1,0,0],contact:[0,0,0]}]};
 state={version:2,receipts:[...state.receipts,{region:8,id:trophy,kind:"trophy",proof:report}],completed:{8:9}};
 assert.ok(readExpansionProgress(state));
 const existing=state.receipts.filter(r=>r.kind==="contract").flatMap(r=>r.proof.events).find(e=>e.kind==="harvest"),duplicated=structuredClone(state);
 duplicated.receipts.at(-1).proof.genes=genetics(spec,existing.animalId);assert.equal(readExpansionProgress(duplicated),null);
 const profile={id:trophy,region:8,site:0,species:spec.name,revision:report.encounterVersion,requiredClass:null,permittedModels:[0],bodyVersion:report.bodyVersion,genes:report.genes,reward:report.reward,xp:report.xp};
 const runtime={region:8,regionId:"colorado",clueViews,trophyProfiles:{[trophy]:profile}};
 const registry=new Map([[8,runtime]]),previous=gateHarvests(state);
 assert.equal(validateExpansionArchive(state,[...previous,report],gateSpecies),false);
 assert.equal(validateExpansionArchive(state,[],gateSpecies,registry),false);
 assert.equal(validateExpansionArchive(state,[...previous,report,report],gateSpecies,registry),false);
 assert.equal(validateExpansionArchive(state,[...previous,{...report,site:1}],gateSpecies,registry),false);
 assert.equal(validateExpansionArchive(state,[...previous,report],gateSpecies,registry),true);
 const before={version:2,receipts:state.receipts.slice(0,-1),completed:{8:8}},account={credits:100,xp:10,harvests:structuredClone(previous),expansionProgress:before};
 assert.ok(storeDedicatedTrophyAttempt(account,{expansionTrophy:trophy,genes:report.genes,bodyVersion:report.bodyVersion,hp:0,maxHP:80,bleed:0,limp:0,lastDistance:report.distance,root:{position:{x:0,z:-40},rotation:{y:0}},zones:report.zones,impacts:report.impacts},{...profile,hp:80,time:300},{kind:"expansion",gun:0,now:10}));
 const prior=structuredClone(account);assert.equal(commitExpansionReward(account,state,before,report.reward,report.xp,()=>false,report,gateSpecies,registry),false);assert.deepEqual(account,prior);
 assert.equal(commitExpansionReward(account,state,before,report.reward,report.xp,()=>{assert.equal(account.requiredTrophyAttempt,undefined);return true;},report,gateSpecies,registry),true);assert.equal(account.requiredTrophyAttempt,undefined);

 assert.equal(expansionRegionAccess(state,8,{legacyComplete:true,readySlots,harvests:[],species:gateSpecies,registry}).reason,"archive");
 assert.equal(canLaunchExpansion(state,8,"contract",draft.jobs[8].id,{legacyComplete:true,readySlots,harvests:[...previous,report],species:gateSpecies,registry}),true);
 // A forged mirrored report and receipt cannot substitute a site, model,
 // class, revision, genes or rewards when checked against authored identity.
 for(const patch of [{site:1},{gun:1},{requiredClass:"shotgun"},{encounterVersion:"fixture-v2"},
    {genes:genetics(spec,"ef".repeat(16))},{reward:9000},{bodyVersion:"wrong"}]){
  const fake={...report,...patch},forged=structuredClone(state);forged.receipts.at(-1).proof=fake;
  assert.equal(validateExpansionArchive(forged,[...previous,fake],gateSpecies,registry),false);
 }
 // Later builds can retain an old immutable revision, preserving the real
 // historical recovery without rewriting its phenotype or equipment.
 const upgraded={...profile,revision:"fixture-v2",genes:genetics(spec,"bc".repeat(16))};
 const historic=new Map([[8,{...runtime,trophyProfiles:{[trophy]:upgraded},trophyHistory:{[trophy]:[profile]}}]]);
 assert.equal(validateExpansionArchive(state,[...previous,report],gateSpecies,historic),true);
 const noHistory=new Map([[8,{...runtime,trophyProfiles:{[trophy]:upgraded}}]]);
 assert.equal(validateExpansionArchive(state,[...previous,report],gateSpecies,noHistory),false);
});


test("required archives cannot duplicate one harvested identity across old/new chains while unrelated old ordinary reports stay intact",()=>{
 const legacy={genes:{seed:"11".repeat(16)},requiredFieldEvidence:{jobId:"ohio.fixture"}},ordinary={genes:{seed:legacy.genes.seed}},expansion={genes:{seed:legacy.genes.seed},expansionTrophy:"colorado.fixture"},trophy={genes:{seed:legacy.genes.seed},requiredLegacyTrophy:"ohio.fixture"};
 assert.equal(validRequiredArchiveUniqueness([ordinary,ordinary]),true);
 for(const duplicate of [legacy,ordinary,expansion,trophy]){assert.equal(validRequiredArchiveUniqueness([legacy,duplicate]),false);assert.equal(validRequiredArchiveUniqueness([duplicate,legacy]),false);}
 assert.equal(validRequiredArchiveUniqueness([legacy,{...expansion,genes:{seed:"22".repeat(16)}}]),true);
 assert.equal(validateExpansionArchive(undefined,[legacy,{...legacy,requiredFieldEvidence:{jobId:"reserve.fixture"}}],species,new Map()),false);
 assert.equal(validateExpansionArchive(undefined,[ordinary,ordinary],species,new Map()),true);
});

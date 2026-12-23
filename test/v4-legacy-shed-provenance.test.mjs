import test from "node:test";
import assert from "node:assert/strict";
import * as T from "../vendor/three.module.min.js";
import {fresh,restore,regions,species} from "../src/game.js";
import {habitat,advance} from "../src/population.js";
import {enableLegacyReserveSheds,acceptsLegacyReserveShed,legacyReserveShedDry,legacyReserveShedCandidatePoints,legacyReserveShedPointDry} from "../src/v4LegacyShedLocation.js";
import {legacyAuthoredSiteIdentity} from "../src/v4LegacyAuthoredSites.js";
import {visitorHabitat,visitorTerrain,visitorCover,visitorLandscapeProps,visitorUnderstory} from "../src/v4Habitat.js";
import {reserveLandmarkScene} from "../src/v4ReserveLandmarks.js";
import {createLegacyAuthoredField} from "../src/v4LegacySiteField.js";
import {legacyCampaignDraft} from "../planning/v4LegacyCampaignData.js";
import {compileDraft} from "../src/v4ExpansionDraftCompiler.js";
import {prepareRegionalRequiredSurvey,prepareRegionalRequiredHarvest,legacySurveyField,legacySurveySiteAllowed} from "../src/v4LegacySurveyField.js";
import {createLegacyFieldProofSession,createLegacyContractEventValidator} from "../planning/v4LegacyFieldProof.js";
import {evaluateObjective} from "../src/v4Objectives.js";
import {createLegacyRequiredController} from "../src/v4LegacyRequiredRuntime.js";
import {shedField} from "../src/sheds.js";
import {deployLegacyFieldVerified,deployVerified} from "../src/free.js";
function geometry(){const c=6,habitat=visitorHabitat(c),p=visitorLandscapeProps(habitat,c);return Object.assign(()=>42,{habitat,height:(x,z)=>visitorTerrain(habitat,c,x,z),water:(x,z)=>(x/24)**2+((z+24)/7)**2<=1,obstacles:[...visitorCover(habitat).map(o=>({...o,r:o.h*.057})),...p,...visitorUnderstory(habitat,c,p)],blocked:()=>false});}
function clearSightline(w,o,t){const a=new T.Vector3(o.x,o.y,o.z),d=new T.Vector3(t.x,t.y,t.z).sub(a),l=d.length();return l>0&&!w.blocked(new T.Raycaster(a,d.normalize()),Math.max(0,l-.03));}
function sourceView(site){
 const scene=new T.Scene(),base=geometry(),candidate=legacyAuthoredSiteIdentity(6,site),label=candidate.label;
 const layer=reserveLandmarkScene(scene,base,site,label,{clearSightline});assert.ok(layer?.sightlineChecked);
 const view={routeKind:"legacy-authored",reviewed:true,region:6,site,label,mission:0,viewpointId:candidate.viewpointId,siteRevision:candidate.revision,revision:"fixture-view",poseRevision:"fixture-pose",cover:null,half:base.habitat.half,far:base.habitat.far,pose:{...layer.pose,checkedSightline:true}};
 layer.dispose();return {view,scene,base};
}
function population(optIn){const state=fresh(),w=habitat(state.freeHunt,6,regions[6],"6".repeat(32),true,true);if(optIn)assert.ok(enableLegacyReserveSheds(w));advance(w,4*30,species);return {state,w};}
test("only new naturally generated Reserve sheds get exact authored provenance; historical unscoped items restored without rewriting",()=>{
 const {state,w}=population(false),prior=structuredClone(w.ground);assert.ok(prior.length);assert.ok(prior.every(x=>x.c===undefined));
 assert.ok(enableLegacyReserveSheds(w));assert.equal(enableLegacyReserveSheds(w),false);assert.deepEqual(w.ground,prior);assert.deepEqual(restore(JSON.stringify(state)).freeHunt.wildlife.ground,prior);
 const freshRun=population(true),items=freshRun.w.ground;assert.ok(items.length>0);assert.ok(items.every(x=>acceptsLegacyReserveShed(x,x.site)));
 const byPair=new Map();for(const x of items){const key=x.genes.seed+"/"+x.season;const old=byPair.get(key);if(old)assert.equal(x.site,old.site);else byPair.set(key,x);}
 assert.deepEqual(restore(JSON.stringify(freshRun.state)).freeHunt.wildlife.ground,items);
 const bad=structuredClone(freshRun.state);bad.freeHunt.wildlife.ground[0].siteRevision="made-up";assert.throws(()=>restore(JSON.stringify(bad)),/Invalid save/);
});
test("natural authored candidates use actual source-space dry obstacle geometry; wrong site or wet placement refuses",()=>{
 const {w}=population(true);
 for(let site=0;site<6;site++){
  const {view,scene,base}=sourceView(site),actual=createLegacyAuthoredField(scene,base,view,null);assert.ok(actual);
  assert.ok(legacyReserveShedCandidatePoints(site).length>=6);
  assert.ok(legacyReserveShedCandidatePoints(site).every(p=>legacyReserveShedPointDry(p,site,actual.world)));
  for(const item of w.ground.filter(x=>x.site===site)){
   assert.ok(legacyReserveShedDry(item,site,actual.world),JSON.stringify(item));assert.equal(legacyReserveShedDry(item,(site+1)%6,actual.world),false);
   assert.equal(legacyReserveShedDry(item,site,{...actual.world,water:()=>true}),false);
  }
  actual.dispose();
 }
});
test("actual natural Reserve shed mesh can feed exact one-use archive for a qualifying staged survey; old/wrong field cannot count",()=>{
 const {state,w}=population(true),item=w.ground.find(x=>x.species==="Whitetail");assert.ok(item);
 const job={...legacyCampaignDraft(6,compileDraft).jobs.find(j=>j.id==="reserve.brow-sign"),readiness:"reviewed"};
 const {view,scene,base}=sourceView(item.site),actual=createLegacyAuthoredField(scene,base,view,null);assert.ok(actual);
 const setup=prepareRegionalRequiredSurvey(state,job,view,0,[],regions[6],view.label);assert.ok(setup);assert.equal(setup.readSite(),item.site);
 assert.equal(prepareRegionalRequiredSurvey(state,{...job,objective:{...job.objective,requirements:[{...job.objective.requirements[0],where:{species:"Whitetail",site:(item.site+1)%6}}]}},view,0,[],regions[6],view.label),null);
 const session=createLegacyFieldProofSession({state,job,id:"private-reserve-natural-shed",species,readSite:setup.readSite,evaluateObjective,validateArtifact:()=>false});
 assert.ok(legacySurveyField(setup.hunt,{hunt:setup.hunt,job,view,gun:0,session}));
 let saved=null;const button={hidden:true},field=shedField(scene,w,button,()=>{restore(JSON.stringify(state));return true;},()=>{},actual.world.height,x=>x===item&&legacyReserveShedDry(x,item.site,actual.world),{species:regions[6],verified:true,blocked:actual.world.blocked,canCollect:()=>true,onCollected:(ground,archive)=>{assert.ok(session.shed(ground,archive));saved=archive;}});
 const camera=new T.PerspectiveCamera(43,844/390,.01,180);camera.position.set(view.pose.x,view.pose.y,view.pose.z);camera.lookAt(item.x,actual.world.height(item.x,item.z)+.25,item.z);camera.updateMatrixWorld(true);
 field.scan(camera,true);assert.equal(button.hidden,false);button.onpointerdown({preventDefault(){}});assert.ok(saved);assert.equal(w.ground.includes(item),false);
 const proof=session.finish();assert.ok(proof);assert.equal(proof.events[0].animalId,item.genes.seed);assert.equal(proof.events[0].site,item.site);
 const validate=createLegacyContractEventValidator({species,validateArtifact:()=>false});assert.ok(validate(state,job,proof.events[0]));
 saved.siteRevision="wrong";assert.equal(validate(state,job,proof.events[0]),false);actual.dispose();
});


test("pure shed route requires additive natural provenance and mixed Reserve assignment remains held for missing exact wildlife",()=>{
 const old=population(false),enabled=population(true),survey={...legacyCampaignDraft(6,compileDraft).jobs.find(j=>j.id==="reserve.brow-sign"),readiness:"reviewed"};
 const {view}=sourceView(0);assert.equal(prepareRegionalRequiredSurvey(old.state,survey,view,0,[],regions[6],view.label),null);
 assert.ok(prepareRegionalRequiredSurvey(enabled.state,survey,view,0,[],regions[6],view.label));
 const mixed={...legacyCampaignDraft(6,compileDraft).jobs.find(j=>j.id==="reserve.old-tine"),readiness:"reviewed"},mixedView=sourceView(4).view;
 assert.ok(mixed.objective.requirements.some(r=>r.kind==="harvest"));assert.ok(mixed.objective.requirements.some(r=>r.kind==="shed"));
 assert.equal(prepareRegionalRequiredHarvest(enabled.state,mixed,mixedView,0,[],regions[6],mixedView.label),null);
 assert.equal(enabled.state.v4RequiredLegacy,undefined);
});


test("only unconstrained pure shed survey can select another exact authored site; the canonical inactive registry still forbids alternate public launch",()=>{
 const d=legacyCampaignDraft(6,compileDraft),pure=d.jobs.find(j=>j.id==="reserve.brow-sign"),mixed=d.jobs.find(j=>j.id==="reserve.old-tine");
 assert.equal(legacySurveySiteAllowed(pure,5),true);assert.equal(legacySurveySiteAllowed(pure,6),false);
 assert.equal(legacySurveySiteAllowed(mixed,5),false);assert.equal(legacySurveySiteAllowed({...pure,objective:{...pure.objective,requirements:[{...pure.objective.requirements[0],where:{species:"Whitetail",site:3}}]}},5),false);
 const {state}=population(true),controller=createLegacyRequiredController(state,species,()=>true,regions);
 assert.equal(controller.openSurvey(6,pure.id,0,[],5),null);assert.equal(controller.openSurvey(6,mixed.id,0,[],5),null);
 assert.equal(controller.openContract(6,pure.id,0,()=>5),null);assert.equal(state.v4RequiredLegacy,undefined);
});


test("first exact staged Reserve deployment enables only future natural provenance atomically; ordinary and failed deployment remain untouched",()=>{
 const {state,w}=population(false),account=state.freeHunt,old=structuredClone(w.ground),source=legacyCampaignDraft(6,compileDraft).jobs[0],job={...source,readiness:"reviewed"};
 const {view}=sourceView(job.site),setup=prepareRegionalRequiredSurvey(state,job,view,0,[],regions[6],view.label);assert.ok(setup);
 const ordinary={free:true,c:6,gun:0,kit:[]};assert.ok(deployVerified(account,ordinary,()=>true));assert.equal(w.legacyShedSites,undefined);
 assert.equal(deployLegacyFieldVerified(account,ordinary,()=>true),false);
 for(const change of [{id:"ohio.invalid"},{label:"wrong"},{viewpointId:"reserve.invented"},{siteRevision:"stale"},{viewRevision:""}]){
  const forged={...setup.hunt,legacyRequired:{...setup.hunt.legacyRequired,...change}};let attempted=false;
  assert.equal(deployLegacyFieldVerified(account,forged,()=>{attempted=true;return true;}),false);assert.equal(attempted,false);assert.equal(forged.started,undefined);assert.equal(w.legacyShedSites,undefined);
 }
 assert.equal(deployLegacyFieldVerified(account,setup.hunt,()=>false),false);assert.equal(setup.hunt.started,undefined);assert.equal(w.legacyShedSites,undefined);assert.deepEqual(w.ground,old);
 assert.equal(deployLegacyFieldVerified(account,setup.hunt,()=>{throw Error("save rejected")}),false);assert.equal(w.legacyShedSites,undefined);
 assert.equal(deployLegacyFieldVerified(account,setup.hunt,()=>{assert.deepEqual(w.legacyShedSites,{6:1});return !!restore(JSON.stringify(state));}),true);
 assert.deepEqual(w.legacyShedSites,{6:1});assert.deepEqual(w.ground,old);assert.equal(setup.hunt.started,true);assert.equal(deployLegacyFieldVerified(account,setup.hunt,()=>true),false);
});

import test from "node:test";
import assert from "node:assert/strict";
import {fresh,regions,species} from "../src/game.js";
import {habitat,express,calendar,collectVerified} from "../src/population.js";
import {recordCameraVisit} from "../src/v4CameraHistory.js";
import {plan,deploy,harvest} from "../src/free.js";
import {tracks} from "../src/tracks.js";
import * as T from "../vendor/three.module.min.js";
import {createLegacyFieldProofSession,createLegacyContractEventValidator} from "../planning/v4LegacyFieldProof.js";

import {evaluateObjective as evaluateFixture} from "../src/v4Objectives.js";

let serial=0;
function setup(){
 const state=fresh(),account=state.freeHunt,spec=regions[7][0];
 const w=habitat(account,7,regions[7],"6".repeat(32));
 const record=w.regions[7].Whitetail[0];w.farm.site=record.trip.site;
 const actor={spec,record,genes:express(w,spec,record,7),mode:"graze"};
 return {state,account,w,spec,record,actor};
}
const req=(kind,where={},count=1,distinctBy="animalId")=>({kind,where:{species:"Whitetail",...where},count,distinctBy});
function session(x,requirements,opts={}){
 const job={id:"ohio.fixture-"+serial,region:7,site:x.w.farm.site,readiness:"reviewed",objective:{protect:requirements.some(r=>r.kind==="harvest")?[]:["Whitetail"],requirements}};
 const id="legacy-field-fixture-"+serial++;
 const validateArtifact=opts.validateArtifact??(()=>false);
 const args={state:x.state,job,id,species,readSite:()=>x.w.farm.site,evaluateObjective:evaluateFixture,validateArtifact,consumeArtifactWitness:()=>false,...opts};
 return {job,b:createLegacyFieldProofSession(args),validate:createLegacyContractEventValidator({species,validateArtifact})};
}
test("only a real live resident with two actual camera exposures satisfies exact age, point and range facts",()=>{
 const x=setup(),{actor,w,record,state}=x;
 const points=actor.genes.metrics?.points??0,age=(calendar(w).tick-record.born)/12;
 const {job,b,validate}=session(x,[req("sighting",{site:w.farm.site,minCameraSites:2,minDistanceM:91.44,minAge:age,maxAge:age,minPoints:points,mode:"feeding"})]);
 if(actor.genes.metrics?.points===undefined){throw Error("seeded buck fixture must have measured points")}
 assert.equal(b.sighting({...actor,record:{...record}},{distanceM:92,cameraSites:[0,1],clear:true,now:0}),false);
 for(const now of [0,.35,.7])assert.equal(b.sighting(actor,{distanceM:92,cameraSites:[0,1],ageMonths:900,clear:true,now}),false);
 const tick=calendar(w).tick;
 assert.equal(recordCameraVisit(w.farm,record,0,w.seconds-3,w.seconds-4,tick),true);
 assert.equal(recordCameraVisit(w.farm,record,1,w.seconds-1,w.seconds-2,tick),true);
 assert.equal(b.sighting(actor,{distanceM:91.2,clear:true,now:1}),false);
 assert.equal(b.sighting(actor,{distanceM:91.7,ageMonths:900,clear:false,now:1.2}),false);
 assert.equal(b.sighting(actor,{distanceM:91.7,ageMonths:900,clear:true,now:1.3}),false);
 assert.equal(b.sighting(actor,{distanceM:91.7,clear:true,now:1.65}),false);
 assert.equal(b.sighting(actor,{distanceM:91.7,clear:true,now:2}),true);
 assert.equal(b.sighting(actor,{distanceM:91.8,clear:true,now:2.2}),false);
 const before=structuredClone(state),proof=b.finish();
 assert.ok(proof);assert.equal(proof.events.length,1);
 assert.deepEqual(proof.events[0].cameraSites,[0,1]);assert.equal(proof.events[0].age,age);
 assert.equal(validate(state,job,proof.events[0]),true);
 const changed=structuredClone(proof.events[0]);changed.points+=10;assert.equal(validate(state,job,changed),false);
 const fakeCamera=structuredClone(proof.events[0]);fakeCamera.source.cameraVisits[1].site=7;fakeCamera.cameraSites[1]=7;assert.equal(validate(state,job,fakeCamera),false);
 const forgedDwell=structuredClone(proof.events[0]);forgedDwell.source.dwell.maxGap=.7;assert.equal(validate(state,job,forgedDwell),false);
 const tooFew=structuredClone(proof.events[0]);tooFew.source.dwell.samples=2;assert.equal(validate(state,job,tooFew),false);
 assert.deepEqual(state,before);assert.equal(b.finish(),null);
 // Camera history can trim after a real exposure was captured.
 delete w.farm.cameraHistory;assert.equal(validate(state,job,proof.events[0]),true);
});

test("actual visible fresh track reader and distinct physical sites feed the original objective shape",()=>{
 const x=setup(),{actor,w,state}=x;
 const scene=new T.Scene(),terrain={water:()=>false,height:()=>0,blocked:()=>false};
 actor.root=new T.Object3D();actor.root.scale.setScalar(1);actor.velocity=0;actor.bleed=0;
 const trail=tracks(scene,terrain,()=>({volume:0,pan:0}));
 const camera=new T.PerspectiveCamera(50,1,0.1,100);camera.position.set(0,1,0);camera.lookAt(0,0,-4);camera.updateMatrixWorld(true);
 trail.step(actor,new T.Vector3(0,0,-4),1);
 assert.equal(trail.readEvidence(camera,2),null); // not drawn yet
 trail.update(1,.01,[]);
 scene.visible=false;assert.equal(trail.readEvidence(camera,2),null);scene.visible=true;
 const mark=trail.readEvidence(camera,2);assert.ok(mark);assert.equal(mark.animalId,actor.record.seed);
 const firstSite=w.farm.site;
 const {job,b,validate}=session(x,[req("track",{},2,"site")]);
 assert.equal(b.track({...mark,ageSeconds:10}),false);
 assert.equal(b.track({...mark}),false);
 assert.equal(b.track(mark),true);assert.equal(b.track(mark),false);
 const secondSite=(firstSite+1)%6;w.farm.site=secondSite;
 // The old-site printed mark cannot settle a new-site objective.
 const wrongSiteMark=trail.readEvidence(camera,2.1);assert.ok(wrongSiteMark);
 assert.equal(b.track(wrongSiteMark),false);
 // A real subsequent step at the new resident trip site.
 actor.record.trip.site=secondSite;
 const secondTrail=tracks(new T.Scene(),terrain,()=>({volume:0,pan:0}));
 secondTrail.step(actor,new T.Vector3(0,0,-4),3);
 secondTrail.update(3,.01,[]);
 const secondMark=secondTrail.readEvidence(camera,4);assert.ok(secondMark);
 assert.equal(b.track(secondMark),true);const proof=b.finish();assert.ok(proof);
 assert.deepEqual(proof.events.map(e=>e.site),[firstSite,secondSite]);assert.ok(proof.events.every(e=>validate(state,job,e)));
 const tampered=structuredClone(proof.events[0]);tampered.source.trackWitness.site=secondSite;assert.equal(validate(state,job,tampered),false);
 const stale=structuredClone(proof.events[0]);stale.source.trackWitness.readAt+=20;assert.equal(validate(state,job,stale),false);
 const bare=structuredClone(proof.events[0]);delete bare.source.trackWitness;assert.equal(validate(state,job,bare),false);
 assert.equal(trail.readEvidence(camera,15),null);
});

test("successful actual canonical shed collection is required and the exact archived side remains bound",()=>{
 const x=setup(),{w,actor,state}=x;
 assert.equal(actor.genes.feature,"Antler");
 const item={c:7,site:w.farm.site,species:"Whitetail",side:1,season:1,tick:calendar(w).tick,x:2,z:-4,genes:actor.genes};
 w.ground.push(item);
 const {job,b,validate}=session(x,[req("shed",{site:w.farm.site})]);
 assert.equal(collectVerified(w,item,()=>false,1234),false);
 assert.equal(b.shed(item,{...item,date:1234}),false);
 assert.equal(collectVerified(w,item,()=>true,1234),"Shed collected");
 const archive=w.sheds.at(-1);
 assert.equal(b.shed(item,archive),true);
 const proof=b.finish();assert.equal(validate(state,job,proof.events[0]),true);
 archive.side=-1;assert.equal(validate(state,job,proof.events[0]),false);
});

function recoverFixture(x,job,distance=40,includeEvidence=true){
 const h=plan(x.state,"ohio",[],0);assert.ok(h);h.contract=true;assert.ok(deploy(x.account,h));
 x.w.farm.site=x.record.trip.site;
 const a=x.actor;a.mode="down";a.zones=["Lungs"];
 a.impacts=[{zone:"Lungs",path:[1],point:[1,2,3],direction:[0,0,-1],contact:[.2,.4,.1]}];
 const report=harvest(x.account,h,a,distance);assert.ok(report);
 // Exact schema supplied by the forthcoming canonical required recovery
 // transaction. Fixture tests only the proof verifier, not the writer.
 const tick=calendar(x.w).tick;
 if(includeEvidence)report.requiredFieldEvidence={version:1,region:7,site:report.site,animalId:report.genes.seed,born:x.record.born,ageMonths:tick-x.record.born,distanceM:distance,observedAtTick:tick,jobId:job.id};
 return report;
}
test("actual settled archive record proves exact hits; cloned or altered recovery cannot count",()=>{
 let x=setup();x.w.farm.site=x.record.trip.site;
 let {job,b,validate}=session(x,[req("harvest",{site:x.w.farm.site,hits:1})]);
 const report=recoverFixture(x,job);
 assert.equal(b.harvest(x.actor,report,{distanceM:40}),true);
 const proof=b.finish();assert.ok(proof);assert.equal(proof.events[0].hits,1);
 assert.equal(validate(x.state,job,proof.events[0]),true);
 report.gun=4;assert.equal(validate(x.state,job,proof.events[0]),false);
 x=setup();x.w.farm.site=x.record.trip.site;
 ({b,job}=session(x,[req("harvest",{site:x.w.farm.site,hits:1})]));
 const other=recoverFixture(x,job);
 assert.equal(b.harvest(x.actor,structuredClone(other),{distanceM:40}),false);
 assert.equal(b.finish(),null);
});

test("draft launch, wrong site and protected harvest remain closed; no fabricated artifact witnesses",()=>{
 let x=setup();
 assert.equal(createLegacyFieldProofSession({state:x.state,job:{region:7,readiness:"draft"}}),null);
 let {b,job}=session(x,[req("evidence",{site:0,evidenceId:"ohio.test.clue"},1,"evidenceId")]);
 assert.equal(b.evidence({kind:"field-record",id:"ohio.test.clue",region:7,site:0,species:"Whitetail",distanceM:4}),false);
 assert.equal(b.finish(),null);
 x=setup();x.w.farm.site=x.record.trip.site;
 ({b,job}=session(x,[req("sighting",{site:x.w.farm.site})]));
 for(const now of [0,.35])assert.equal(b.sighting(x.actor,{distanceM:20,clear:true,now}),false);
 assert.equal(b.sighting(x.actor,{distanceM:20,clear:true,now:.7}),true);
 const report=recoverFixture(x,job);
 b.harvest(x.actor,report,{distanceM:40});assert.equal(b.finish(),null);
});

test("new required receipt binds precise range, month-age and exact job; ordinary historic harvest cannot count",()=>{
 let x=setup(),{job,b,validate}=session(x,[req("harvest",{site:x.w.farm.site,minDistanceM:39.5})]);
 const report=recoverFixture(x,job,39.51);assert.equal(report.distance,40);
 assert.equal(b.harvest(x.actor,report,{distanceM:39.51}),true);
 const proof=b.finish();assert.ok(proof);const original=proof.events[0];assert.equal(original.distanceM,39.51);
 const ranged=structuredClone(original);ranged.distanceM=40.49;ranged.source.distanceM=40.49;
 assert.equal(validate(x.state,job,ranged),false);
 const aged=structuredClone(original);aged.age+=1;aged.source.born-=12;assert.equal(validate(x.state,job,aged),false);
 const moved=structuredClone(original);moved.source.observation.tick+=1;assert.equal(validate(x.state,job,moved),false);
 assert.equal(validate(x.state,{...job,id:"ohio.different-job"},original),false);
 x=setup();({job,b}=session(x,[req("harvest",{site:x.w.farm.site,minDistanceM:40})]));
 const near=recoverFixture(x,job,39.51);
 assert.equal(b.harvest(x.actor,near,{distanceM:40.49}),false);assert.equal(b.finish(),null);
 x=setup();({job,b}=session(x,[req("harvest",{site:x.w.farm.site})]));
 const ordinary=recoverFixture(x,job,40,false);assert.equal(b.harvest(x.actor,ordinary,{distanceM:40}),false);assert.equal(b.finish(),null);
 assert.ok(x.account.harvests.includes(ordinary));assert.equal(ordinary.requiredFieldEvidence,undefined);
});

import * as T from "../vendor/three.module.min.js";
import {tracks} from "../src/tracks.js";
import test from "node:test";
import assert from "node:assert/strict";
import {expansionDrafts} from "../src/v4ExpansionDrafts.js";
import {expansionObjectiveEngine as engine,createExpansionSessionBook,recordExpansionSighting,recordExpansionHarvest,recordExpansionTrack,recordExpansionShed} from "../src/v4ExpansionObjectives.js";
const session=(events)=>({id:"field",region:8,events});
const event=(kind,animalId,over={})=>({kind,animalId,sessionId:"field",region:8,site:0,species:"Deer",...over});
const req=(kind,count=1,where={})=>({kind,count,distinctBy:kind==="evidence"?"evidenceId":"animalId",where:{species:"Deer",site:0,...where}});
test("all authored expansion objectives and region gate definitions validate",()=>{
 const drafts=expansionDrafts();assert.equal(drafts.length,12);
 for(const d of drafts){assert.ok(engine.validateRegion(d.definition));for(const j of d.jobs)assert.ok(engine.validObjective(j.objective),j.id);}
});
test("sightings require unique residents at the correct site and session",()=>{
 const o={protect:["Deer"],requirements:[req("sighting",2,{minDistanceM:75})]};
 const a=event("sighting","a",{distanceM:80}),b=event("sighting","b",{distanceM:90});
 assert.equal(engine.evaluateObjective(o,session([a,a,{...b,site:1},{...b,sessionId:"other"},{...b,distanceM:70}])).complete,false);
 assert.equal(engine.evaluateObjective(o,session([a,b])).complete,true);
});
test("harvests require recovery, exact constraints, no prohibited harvests",()=>{
 const o={protect:["Fox"],requirements:[req("harvest",1,{maxHits:1,minAge:3})]};
 const a=event("harvest","a",{weapon:0,hits:1,age:3,recovered:true});
 assert.equal(engine.evaluateObjective(o,session([a])).complete,true);
 assert.equal(engine.evaluateObjective(o,session([{...a,hits:2}])).complete,false);
 assert.equal(engine.evaluateObjective(o,session([{...a,recovered:false}])).failed,true);
 assert.equal(engine.evaluateObjective(o,session([a,{...a,animalId:"b",species:"Fox"}])).failed,true);
 assert.equal(engine.evaluateObjective(o,session([a,{...a,animalId:"b",species:"Other"}])).failed,true);
});
test("evidence requires exact clue, survey cannot accept a harvest, unknown facts rejected",()=>{
 const o={protect:["Deer"],requirements:[req("evidence",1,{evidenceId:"clue"})]};
 const a=event("evidence","a",{evidenceId:"clue"});
 assert.equal(engine.evaluateObjective(o,session([a])).complete,true);
 assert.equal(engine.evaluateObjective(o,session([{...a,evidenceId:"wrong"}])).complete,false);
 assert.equal(engine.evaluateObjective(o,session([a,event("harvest","a",{weapon:0,hits:1,recovered:true})])).failed,true);
 assert.equal(engine.validObjective({protect:[],requirements:[req("sighting",1,{untrusted:true})]}),false);
});

test("field sessions own their identity, ignore duplicate harvests and close once",()=>{
 const book=createExpansionSessionBook();
 const objective={protect:[],requirements:[req("harvest",1,{maxHits:1})]};
 const config={id:"launch-1",region:8,sites:[0],assess:s=>engine.evaluateObjective(objective,s)};
 const field=book.start(config);assert.ok(field);
 assert.equal(book.start(config),null);
 const hit={kind:"harvest",animalId:"a",species:"Deer",site:0,weapon:0,hits:2,recovered:true};
 assert.equal(field.record(hit),true);hit.hits=1;
 assert.equal(field.record(hit),false);
 assert.equal(field.finish().complete,false);
 assert.equal(field.finish(),null);assert.equal(field.record(hit),false);
 assert.equal(book.start(config),null);
 const next=book.start({...config,id:"launch-2"});
 assert.equal(next.record({...hit,region:9}),false);
 assert.equal(next.record(hit),true);
 const result=next.finish();assert.equal(result.failed,true);assert.equal(result.complete,false);
 const clean=book.start({...config,id:"launch-3"});
 assert.equal(clean.record(hit),true);assert.equal(clean.finish().complete,true);
 const abandoned=book.start({...config,id:"launch-4"});
 assert.equal(abandoned.record(hit),true);assert.equal(abandoned.abandon(),true);
 assert.equal(abandoned.finish(),null);assert.equal(abandoned.abandon(),false);
 assert.equal(book.start({...config,id:"launch-4"}),null);
});

test("field sightings use resident identity, actual range and year-converted age",()=>{
 const book=createExpansionSessionBook();
 const o={protect:["Deer"],requirements:[req("sighting",2,{minAge:3,minDistanceM:75,weather:"Rain"})]};
 const s=book.start({id:"survey",region:8,sites:[0],assess:x=>engine.evaluateObjective(o,x)});
 const actor={spec:{name:"Deer"},mode:"walk",record:{seed:"resident-a",sex:"Male"}};
 const facts={site:0,distanceM:80,ageMonths:36,weather:"Rain",hour:8};
 assert.equal(recordExpansionSighting(s,{...actor,record:null},facts),false);
 assert.equal(recordExpansionSighting(s,{...actor,mode:"down"},facts),false);
 assert.equal(recordExpansionSighting(s,actor,{...facts,distanceM:NaN}),false);
 assert.equal(recordExpansionSighting(s,actor,{...facts,distanceM:70}),true);
 assert.equal(s.progress().progress[0].count,0);
 assert.equal(recordExpansionSighting(s,actor,facts),true);
 assert.equal(recordExpansionSighting(s,actor,facts),true);
 assert.equal(s.progress().progress[0].count,1);
 assert.equal(s.progress().complete,false);
 assert.equal(recordExpansionSighting(s,{...actor,record:{...actor.record,seed:"resident-b"}},facts),true);
 assert.equal(s.progress().complete,true);
 assert.equal(s.finish().complete,true);
 assert.equal(s.progress(),null);
});

test("harvest proof requires a settled matching trophy and its recorded impacts",()=>{
 const book=createExpansionSessionBook();
 const o={protect:[],requirements:[req("harvest",1,{maxHits:1,minAge:3,minDistanceM:75})]};
 const s=book.start({id:"recovery",region:8,sites:[0],assess:x=>engine.evaluateObjective(o,x)});
 const actor={mode:"down",paid:true,spec:{name:"Deer"},record:{seed:"resident-a",sex:"Male"},genes:{seed:"resident-a"}};
 const report={c:8,site:0,id:2,gun:3,genes:{seed:"resident-a"},distance:81,zones:["Lung"],impacts:[{zone:"Lung"}]};
 const facts={site:0,region:8,speciesId:2,weapon:3,distanceM:80.7,ageMonths:48};
 assert.equal(recordExpansionHarvest(s,{...actor,paid:false},report,facts),false);
 assert.equal(recordExpansionHarvest(s,actor,{...report,gun:4},facts),false);
 assert.equal(recordExpansionHarvest(s,actor,{...report,genes:{seed:"different"}},facts),false);
 assert.equal(recordExpansionHarvest(s,actor,{...report,impacts:[]},facts),false);
 assert.equal(recordExpansionHarvest(s,actor,{...report,distance:20},facts),false);
 assert.equal(recordExpansionHarvest(s,actor,{...report,site:report.site+1},facts),false);
 assert.equal(recordExpansionHarvest(s,actor,{...report,impacts:[{zone:"Body"}]},facts),false);
 assert.equal(s.progress().complete,false);
 assert.equal(recordExpansionHarvest(s,actor,report,facts),true);
 assert.equal(s.progress().complete,true);
 assert.equal(recordExpansionHarvest(s,actor,report,facts),false);
 assert.equal(s.finish().complete,true);
});

test("actual feeding modes satisfy behavior observations",()=>{
 const book=createExpansionSessionBook(),o={protect:["Deer"],requirements:[req("sighting",1,{mode:"feeding"})]};
 for(const mode of ["graze","feed","walk"]){const s=book.start({id:mode,region:8,sites:[0],assess:x=>engine.evaluateObjective(o,x)});recordExpansionSighting(s,{mode,record:{seed:"a"},spec:{name:"Deer"}},{site:0,distanceM:80});assert.equal(s.finish().complete,mode!=="walk");}
});

test("fresh tracks count distinct residents and reject stale marks",()=>{
 const book=createExpansionSessionBook(),o={protect:["Deer"],requirements:[req("track",2,{minHour:6})]};
 const s=book.start({id:"track",region:8,sites:[0],assess:x=>engine.evaluateObjective(o,x)}),facts={site:0,hour:8};
 const drawn=id=>{
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(43,1,.025,100),root=new T.Group();
  camera.position.set(0,1.4,0);camera.lookAt(0,0,-10);camera.updateMatrixWorld(true);
  const layer=tracks(scene,{height:()=>0,water:()=>false,blocked:()=>false,habitat:{site:0}},()=>({volume:0,pan:0}));
  layer.step({root,spec:{name:"Deer",size:1},record:{seed:id},velocity:0,bleed:0},{x:0,z:-10},1);layer.update(1,.01,[]);
  return layer.readEvidence(camera,3);
 };
 const a=drawn("a");
 assert.equal(recordExpansionTrack(s,{...a,ageSeconds:10},facts),false);
 assert.equal(recordExpansionTrack(s,{...a,animalId:null},facts),false);
 assert.equal(recordExpansionTrack(s,a,facts),true);recordExpansionTrack(s,a,facts);
 assert.equal(s.progress().progress[0].count,1);
 assert.equal(recordExpansionTrack(s,{...a,animalId:"b"},facts),false);recordExpansionTrack(s,drawn("b"),facts);assert.equal(s.finish().complete,true);
});

test("settlement reads only the closed session's immutable final result",()=>{
 const book=createExpansionSessionBook(),objective={protect:["Deer"],requirements:[req("sighting")]};
 const start=id=>book.start({id,region:8,sites:[0],assess:s=>engine.evaluateObjective(objective,s)});
 const s=start("verified");s.record({kind:"sighting",animalId:"a",species:"Deer",site:0});
 assert.equal(s.completedResult(),null);const r=s.finish();assert.equal(r.complete,true);r.complete=false;
 assert.equal(s.completedResult().complete,true);s.completedResult().progress[0].count=0;
 assert.equal(s.completedResult().progress[0].count,1);
 const abandoned=start("abandoned");abandoned.record({kind:"sighting",animalId:"b",species:"Deer",site:0});abandoned.abandon();assert.equal(abandoned.completedResult(),null);
});

test("shed objectives require a saved real antler with exact regional provenance",()=>{
 const book=createExpansionSessionBook(),objective={protect:["Deer"],requirements:[req("shed",2)]};
 const session=book.start({id:"sheds",region:8,sites:[0],assess:s=>engine.evaluateObjective(objective,s)});
 const a={c:8,site:0,species:"Deer",genes:{seed:"a",feature:"Antler"},side:1,season:1,tick:15};
 const saved={...a,date:100};
 assert.equal(recordExpansionShed(session,a,{...saved,c:9},{region:8,site:0}),false);
 assert.equal(recordExpansionShed(session,a,saved,{region:8,site:0}),true);
 const pair={...a,side:-1};recordExpansionShed(session,pair,{...pair,date:101},{region:8,site:0});
 assert.equal(session.progress().progress[0].count,1);
 const b={...a,genes:{seed:"b",feature:"Antler"}};recordExpansionShed(session,b,{...b,date:102},{region:8,site:0});
 assert.equal(session.finish().complete,true);
});

test("repeated binocular samples cannot grow a reviewed objective's evidence without bound",()=>{
 const book=createExpansionSessionBook(),objective={protect:["Deer"],requirements:[req("sighting",2,{minDistanceM:50}),req("sighting",1,{mode:"feeding"})]};
 let samples=0;
 const s=book.start({id:"bounded",region:8,sites:[0],objective,assess:x=>{samples=x.events.length;return engine.evaluateObjective(objective,x);}});
 const a={kind:"sighting",animalId:"a",species:"Deer",site:0,distanceM:75,mode:"walk"};
 assert.equal(s.record(a),true);
 for(let i=0;i<1000;i++)s.record({...a,distanceM:75+i/100});
 assert.equal(s.record({...a,mode:"feeding"}),true);
 s.record({...a,animalId:"b"});assert.equal(s.finish().complete,true);assert.equal(samples,3);
});

import test from "node:test";
import assert from "node:assert/strict";
import * as T from "../vendor/three.module.min.js";
import {tracks} from "../src/tracks.js";
import {expansionSurveyField} from "../src/v4ExpansionSurveyField.js";
import {createExpansionSessionBook,evaluateObjective} from "../src/v4ExpansionObjectives.js";

function fixture(kind="sighting"){
 const job={region:8,site:0,id:"fixture.colorado",readiness:"reviewed",survey:true,
  objective:{protect:["Mule"],requirements:[{kind,count:2,distinctBy:"animalId",where:{species:"Mule",site:0}}]}};
 const h={free:true,c:8,ohio:false,gun:0,expansionField:{id:"colorado",site:0}};
 const book=createExpansionSessionBook();
 const session=book.start({id:"field-unit",region:8,sites:[0],objective:job.objective,assess:s=>evaluateObjective(job.objective,s)});
 return {h,launch:{contract:job,session,equipped:0,field:h.expansionField}};
}
test("field survey binds reviewed region, site, equipment and verified runtime session",()=>{
 const {h,launch}=fixture();
 assert.equal(expansionSurveyField({...h,c:9},launch),null);
 assert.equal(expansionSurveyField({...h,gun:2},launch),null);
 assert.equal(expansionSurveyField(h,{...launch,field:{id:"colorado",site:1}}),null);
 assert.equal(expansionSurveyField(h,{...launch,contract:{...launch.contract,readiness:"draft"}}),null);
 assert.equal(expansionSurveyField(h,{...launch,contract:{...launch.contract,survey:false}}),null);
 assert.equal(expansionSurveyField(h,{...launch,contract:{...launch.contract,objective:{protect:[],requirements:[{kind:"harvest",count:1,distinctBy:"animalId",where:{species:"Mule",site:0}}]}}}),null);
 assert.equal(expansionSurveyField(h,launch).finish(),null);
});
test("only real living individual sightings can complete the bound survey; duplicate claims fail",()=>{
 const {h,launch}=fixture(),field=expansionSurveyField(h,launch);
 const actor={mode:"walk",spec:{name:"Mule"},record:{seed:"resident-1",sex:"Male"}};
 assert.equal(field.sighting({...actor,mode:"down"},{distanceM:75}),false);
 assert.equal(field.sighting({...actor,record:null},{distanceM:75}),false);
 assert.equal(field.sighting(actor,{distanceM:75}),true);
 assert.equal(field.sighting(actor,{distanceM:75}),false);
 assert.equal(field.progress().complete,false);
 assert.equal(field.sighting({...actor,record:{...actor.record,seed:"resident-2"}},{distanceM:77}),true);
 assert.equal(field.finish().complete,true);
 assert.equal(field.finish(),null);
 assert.equal(launch.session.completedResult().proof.events.length,2);
});
test("actual rendered track mark preserves resident identity, rejects occluded/stale marks",()=>{
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(43,1,.025,100);
 camera.position.set(0,1.4,0);camera.lookAt(0,0,-10);camera.updateMatrixWorld(true);
 let occluded=false;
 const terrain={height:()=>0,water:()=>false,blocked:()=>occluded,habitat:{site:0}};
 const layer=tracks(scene,terrain,()=>({volume:0,pan:0})),root=new T.Group();
 const actor={root,spec:{name:"Mule",size:1,horn:true},record:{seed:"actual-resident"},velocity:0,bleed:0};
 layer.step(actor,{x:0,z:-10},1);
 layer.update(1,.01,[]);
 const result=layer.readEvidence(camera,2);
 assert.deepEqual(result,{animalId:"actual-resident",species:"Mule",ageSeconds:1});
 occluded=true;assert.equal(layer.readEvidence(camera,2),null);
 occluded=false;assert.equal(layer.readEvidence(camera,11),null);assert.equal(layer.readEvidence(camera,.5),null);
 const {h,launch}=fixture("track"),field=expansionSurveyField(h,launch);
 assert.equal(field.track(result,{hour:6,weather:"Clear"}),true);
 assert.equal(field.track(result,{hour:6,weather:"Clear"}),false);
 assert.equal(field.progress().complete,false);
 assert.equal(field.track({...result,animalId:"second-actual-fixture"},{hour:6}),false);
 const second={...actor,record:{seed:"second-actual-fixture"}};
 layer.step(second,{x:1,z:-10},2);layer.update(2,.01,[]);camera.lookAt(1,0,-10);camera.updateMatrixWorld(true);
 const actualSecond=layer.readEvidence(camera,2.2);assert.equal(actualSecond.animalId,"second-actual-fixture");
 assert.equal(field.track(actualSecond,{hour:6}),true);
 assert.equal(field.finish().complete,true);
});

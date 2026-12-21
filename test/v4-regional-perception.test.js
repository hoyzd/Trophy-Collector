import test from "node:test";
import assert from "node:assert/strict";
import {visitorPerception,visitorConcern} from "../src/v4Habitat.js";
const base={x:0,z:-14,sky:{wind:0,weather:"Clear"},type:"deer",temper:.6};
test("regional scent respects wind direction, cover and compatible scent control",()=>{
 const plain=visitorPerception(base);
 assert.ok(plain.scent>0);
 assert.equal(visitorPerception({...base,sky:{wind:4}}).scent,0);
 assert.equal(visitorPerception({...base,type:"bird"}).scent,0);
 assert.ok(visitorPerception({...base,cover:"blind",control:2}).scent<plain.scent*.2);
 assert.ok(visitorPerception({...base,sky:{wind:0,precipitation:"Rain"}}).scent<plain.scent);
});
test("motion detection needs clear geometry and is weakened by camouflage and mist",()=>{
 const exposed=visitorPerception({...base,moving:true,lineOfSight:true});
 assert.ok(exposed.sight>0);
 assert.equal(visitorPerception({...base,moving:true,lineOfSight:false}).sight,0);
 assert.equal(visitorPerception({...base,lineOfSight:true}).sight,0);
 assert.ok(visitorPerception({...base,moving:true,lineOfSight:true,camo:2}).sight<exposed.sight);
 assert.ok(visitorPerception({...base,moving:true,lineOfSight:true,sky:{wind:0,weather:"Mist"}}).sight<exposed.sight);
});
test("sustained suspicion alerts before fleeing, and quiet conditions allow recovery",()=>{
 let state={value:0};const cue=visitorPerception(base);
 let alerted=false;
 for(let i=0;i<80;i++){state=visitorConcern(state.value,cue);if(state.alert&&!state.flee)alerted=true;}
 assert.ok(alerted&&state.flee);
 for(let i=0;i<40;i++)state=visitorConcern(state.value,{scent:0,sight:0});
 assert.equal(state.value,0);
});

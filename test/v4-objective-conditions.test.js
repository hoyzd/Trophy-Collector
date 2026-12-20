import test from "node:test";
import assert from "node:assert/strict";
import {evaluateObjective,validObjective,harvestEvent} from "../src/v4Objectives.js";
const e={id:"event",sessionId:"s",region:7,kind:"harvest",animalId:"a",species:"Whitetail",coat:"Natural",stage:"Hard",form:"Typical",age:4,weightKg:80,distanceM:90,hits:1,hour:7,weather:"Mist"};
const run=(where,event=e)=>evaluateObjective({requirements:[{kind:"harvest",count:1,where}]},{id:"s",region:7,events:[event]});
test("field constraints match visible or recorded traits and conditions",()=>{
 const where={coat:"Natural",stage:"Hard",form:"Typical",maxAge:5,minWeightKg:70,maxHits:1,minHour:6,maxHour:9,weather:"Mist"};
 assert.equal(run(where).complete,true);
 for(const change of [{coat:"Pale"},{stage:"Shed"},{age:6},{hits:2},{hour:10},{weather:undefined},{weightKg:undefined}])
  assert.equal(run(where,{...e,...change}).complete,false);
});
test("impossible intervals and negative IDs are rejected",()=>{
 const valid=where=>validObjective({requirements:[{kind:"harvest",count:1,where}]});
 assert.equal(valid({minAge:5,maxAge:2}),false);
 assert.equal(valid({site:-1}),false);
 assert.equal(valid({minHour:24}),false);
});
test("report adapter uses actual archived physical traits without inventing weather",()=>{
 const r={id:0,c:7,genes:{seed:"a",kg:80,coat:"Natural",stage:"Hard",form:"Typical"},zones:["Lungs"]};
 const h=harvestEvent(r,[{name:"Whitetail"}],"s","event");
 assert.equal(h.weightKg,80);assert.equal(h.hits,1);assert.equal(h.weather,undefined);
});

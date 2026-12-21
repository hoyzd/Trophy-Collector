import test from "node:test";
import assert from "node:assert/strict";
import {visitorWeather} from "../src/v4Habitat.js";
import {visitorDecision} from "../src/v4WildlifeFoundation.js";
test("regional weather is deterministic on the shared clock and climate-specific",()=>{
 const key="a".repeat(32),desert=new Set(),forest=new Set();
 for(let i=0;i<160;i++){
  const time=i*75;
  const d=visitorWeather(3,key,time),f=visitorWeather(5,key,time);
  assert.deepEqual(d,visitorWeather(3,key,time));
  assert.equal(d.weather,visitorWeather(3,key,time+70).weather);
  desert.add(d.weather);forest.add(f.weather);
  for(const row of [d,f]){
   assert.ok(row.wind>=0&&row.wind<8&&row.fog>=1&&row.light>0&&row.light<=1);
   assert.ok(row.hour>=0&&row.hour<24);
  }
 }
 assert.ok(desert.has("Clear")&&!desert.has("Rain"));
 assert.ok(forest.has("Rain")&&!forest.has("Clear"));
 assert.equal(visitorWeather(7,key,0),null);
});
test("rain increases use of shelter and desert heat changes thirst",()=>{
 const base={seed:"a".repeat(32),position:{x:0,z:-16},type:"deer",at:100,lastMeal:95,lastDrink:95,lastRest:73,obstacles:[{x:2,z:-16,r:.3,tree:true}]};
 assert.equal(visitorDecision({...base,sky:{shelter:.9}}).mode,"rest");
 assert.notEqual(visitorDecision(base).mode,"rest");
 const water=(x,z)=>z<-17;
 const dry={...base,obstacles:[],water,lastRest:99,lastDrink:77};
 const hot=visitorDecision({...dry,sky:{thirst:1.4}});
 assert.equal(hot.mode,"walk");assert.ok(water(hot.goal.x,hot.goal.z));
});

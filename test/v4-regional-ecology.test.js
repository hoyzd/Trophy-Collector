import test from "node:test";
import assert from "node:assert/strict";
import {fresh,restore,regions} from "../src/game.js";
import {habitat,expandVisitorCensus,visitor} from "../src/population.js";
import {visitorWeather,visitorPressure,disturbVisitor,visitorLearned,visitorPerception} from "../src/v4Habitat.js";
import {visitorDecision} from "../src/v4WildlifeFoundation.js";
test("regional pressure and individual memory survive saves, decay and stay local",()=>{
 const s=fresh(),w=habitat(s.freeHunt,0,regions[0],"a".repeat(32),false,true);
 expandVisitorCensus(w,0,regions[0]);const a=w.regions[0].Impala[0];
 assert.equal(disturbVisitor(w,0,40,[a]),true);
 assert.equal(visitorPressure(w,0),40);assert.equal(visitorPressure(w,1),0);assert.equal(visitorLearned(w,a),1);
 const saved=restore(JSON.stringify(s)).freeHunt.wildlife;
 assert.equal(visitorPressure(saved,0),40);assert.equal(visitorLearned(saved,saved.regions[0].Impala[0]),1);
 saved.seconds+=240;assert.ok(visitorPressure(saved,0)<15);assert.ok(visitorLearned(saved,saved.regions[0].Impala[0])<.7);
 assert.equal(visitorPressure(saved,7),0);
});
test("a full day and night cycle has dawn and dusk and regional seasons",()=>{
 const key="b".repeat(32),sky=Array.from({length:360},(_,i)=>visitorWeather(6,key,i,0));
 for(const phase of ["Dawn","Day","Dusk","Night"])assert.ok(sky.some(s=>s.phase===phase));
 assert.ok(sky.every(s=>s.season==="Winter"));assert.equal(visitorWeather(6,key,270,6).season,"Summer");
 assert.equal(visitorWeather(3,key,270,6).season,"Dry season");
 const night=sky.find(s=>s.night),day=sky.reduce((a,b)=>a.light>b.light?a:b);
 assert.ok(night.light<day.light);
 const base={x:0,z:-14,type:"deer",moving:true,lineOfSight:true};
 assert.ok(visitorPerception({...base,sky:{night:true}}).sight<visitorPerception(base).sight);
});
test("nocturnal and seasonal routines use the shared clock",()=>{
 const b={seed:"a".repeat(32),position:{x:0,z:-16},at:100,lastMeal:99,lastDrink:99,lastRest:75,obstacles:[{x:2,z:-16,r:.3,tree:true}],sky:{night:true,phase:"Night"}};
 assert.equal(visitorDecision({...b,type:"deer"}).mode,"rest");
 assert.notEqual(visitorDecision({...b,type:"cat"}).mode,"rest");
});

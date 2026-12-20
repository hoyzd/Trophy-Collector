import test from "node:test";
import assert from "node:assert/strict";
import {pressureAt,addDisturbance,pressureEffects} from "../src/v4Pressure.js";
test("local pressure decays in game time and never mutates the previous save",()=>{
 const original={},a=addDisturbance(original,{region:"ohio",site:0,kind:"shot",now:0});
 assert.deepEqual(original,{});
 assert.equal(pressureAt(a["ohio/0"],240),.16);
 assert.equal(pressureAt(a["ohio/1"],240),0);
 assert.equal(pressureEffects(.8).openHabitatWeight<pressureEffects(.1).openHabitatWeight,true);
});
test("protected cinematic activity does not cost resources or create disturbance",()=>{
 const a={};assert.equal(addDisturbance(a,{region:"ohio",site:0,kind:"shot",now:1,protectedScene:true}),a);
 const b=addDisturbance(a,{region:"ohio",site:0,kind:"shot",now:10});
 assert.equal(addDisturbance(b,{region:"ohio",site:0,kind:"shot",now:9}),null);
});

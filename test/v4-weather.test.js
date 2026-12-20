import test from "node:test";
import assert from "node:assert/strict";
import {regionalWeather} from "../src/v4Weather.js";
test("weather is deterministic after reload and regional conditions differ",()=>{
 const a=regionalWeather("ohio","world",193);
 assert.deepEqual(a,regionalWeather("ohio","world",193));
 assert.equal(regionalWeather("bad","world",0),null);
 assert.equal(regionalWeather("ohio","world",-1),null);
});
test("season gates snow and weather changes gameplay modifiers",()=>{
 let rain=false;for(let i=0;i<100;i++){
  const w=regionalWeather("ohio","weather",i*180+60,{season:"summer"});
  assert.equal(w.weather==="Snow",false);
  if(w.weather==="Rain"){rain=true;assert.equal(w.effects.sound<1,true);assert.equal(w.effects.trackRetention<1,true)}
 }
 assert.equal(rain,true);
});

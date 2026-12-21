import test from "node:test";
import assert from "node:assert/strict";
import {breathMeter} from "../src/v4BreathMeter.js";
test("only eligible scoped game state starts the meter",()=>{
 const m=breathMeter();
 assert.equal(m.press(false),false);
 assert.equal(m.read().active,false);
 assert.equal(m.press(true),true);
 assert.equal(m.read().active,true);
});
test("depletion locks the meter until recharge and fresh input",()=>{
 const m=breathMeter();m.press(true);m.step(4,true);
 assert.deepEqual(m.read(),{charge:0,active:false,locked:true});
 assert.equal(m.press(true),false);
 m.step(2,true);assert.equal(m.read().locked,true);
 m.step(3,true);assert.deepEqual(m.read(),{charge:1,active:false,locked:false});
 assert.equal(m.press(true),true);
});
test("leaving the eligible state cancels immediately without auto resume",()=>{
 const m=breathMeter();m.press(true);m.step(1,true);
 assert.equal(m.read().charge,.75);
 m.step(.5,false);assert.equal(m.read().active,false);
 m.step(.5,true);assert.equal(m.read().active,false);
 assert.equal(m.press(true),true);m.release();assert.equal(m.read().active,false);
});
test("invalid frame deltas cannot grant stamina or drain it",()=>{
 const m=breathMeter();m.press(true);
 for(const dt of [-1,NaN,Infinity,0])m.step(dt,true);
 assert.equal(m.read().charge,1);
 m.step(.2,true);const v=m.read();v.charge=0;
 assert.ok(m.read().charge>0);
});
test("independent hunts have independent stamina",()=>{
 const a=breathMeter(),b=breathMeter();a.press(true);a.step(2,true);
 assert.equal(a.read().charge,.5);assert.equal(b.read().charge,1);
});

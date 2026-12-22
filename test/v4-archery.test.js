import test from "node:test";
import assert from "node:assert/strict";
import {archeryState} from "../src/v4Archery.js";

test("compound requires a completed draw and consumes one arrow on release",()=>{
  const a=archeryState("compound",2);
  assert.equal(a.press(),null);
  a.tick(.2);
  assert.equal(a.release(),null);
  assert.equal(a.snapshot().rounds,2);
  a.press();a.tick(1);
  assert.equal(a.snapshot().phase,"held");
  assert.deepEqual(a.release(),{style:"compound",sequence:1,projectile:"arrow"});
  assert.equal(a.release(),null);
  assert.equal(a.snapshot().rounds,1);
  assert.ok(a.reload());a.tick(1);
  assert.equal(a.snapshot().phase,"ready");
});
test("crossbow emits once per ready cycle and never on release",()=>{
  const a=archeryState("crossbow",2);
  assert.deepEqual(a.press(),{style:"crossbow",sequence:1,projectile:"bolt"});
  assert.equal(a.press(),null);assert.equal(a.release(),null);
  assert.ok(a.reload());a.tick(.5);
  assert.equal(a.press(),null);
  a.tick(2);
  assert.equal(a.press().sequence,2);
  assert.ok(a.reload());assert.equal(a.snapshot().phase,"empty");
  assert.equal(a.press(),null);
});
test("pause, cancellation and blocked input cannot emit or consume inventory",()=>{
  const a=archeryState("compound",1);
  a.press();a.tick(1);a.tick(1,true);
  assert.equal(a.release(),null);
  a.press();a.tick(1);a.cancel();
  assert.equal(a.release(),null);
  a.press();a.tick(1);
  assert.equal(a.release(true),null);
  assert.equal(a.snapshot().rounds,1);
  assert.equal(a.press(true),null);
  assert.equal(archeryState("crossbow",0).press(),null);
});
test("invalid styles, counts and simulation times fail explicitly",()=>{
  assert.throws(()=>archeryState("rifle"),TypeError);
  assert.throws(()=>archeryState("compound",-1),TypeError);
  assert.throws(()=>archeryState("crossbow").tick(NaN),TypeError);
});

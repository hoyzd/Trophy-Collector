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

import {compoundBow,crossbow,archeryAllowed} from "../src/v4Archery.js";
import {fresh,restore,buy,cost,stats,rifles,unlocked} from "../src/game.js";
import {plan,deploy} from "../src/free.js";
import {selectAmmoProfile,ammoProfile} from "../src/v4AmmoProfiles.js";

test("archery catalog appends stable IDs and isolates free hunt purchases",()=>{
  const s=fresh(),a=s.freeHunt;
  s.credits=10000;s.xp=10000;a.credits=10000;
  const root=structuredClone(s.gear);
  assert.equal(rifles[compoundBow],"Woodland Compound");
  assert.equal(rifles[crossbow],"Timber Crossbow");
  assert.equal(buy(s,compoundBow),false);
  assert.equal(unlocked(a,crossbow),false);
  assert.equal(buy(a,compoundBow),true);
  assert.equal(a.credits,9150);
  assert.equal(a.gun,compoundBow);
  assert.deepEqual(s.gear,root);
  a.xp=350;
  assert.equal(buy(a,crossbow),true);
  assert.equal(a.credits,7450);
  assert.equal(a.gun,crossbow);
  assert.equal(stats(a,crossbow).mag,1);
  assert.equal(stats(a,crossbow).silent,1);
  assert.equal(cost(a,crossbow,2),Infinity);
  assert.equal(cost(a,crossbow,3),Infinity);
  const before=structuredClone(a);
  assert.equal(buy(a,crossbow,2),false);
  assert.equal(buy(a,crossbow,3),false);
  assert.deepEqual(a,before);
  assert.equal(buy(a,crossbow,0),true);
  assert.ok(stats(a,crossbow).power>stats(before,crossbow).power);
  assert.deepEqual(restore(JSON.stringify(s)).freeHunt,a);
});
test("archery deployment is restricted to its Ohio free hunt pilot",()=>{
  const s=fresh(),a=s.freeHunt;
  a.credits=10000;a.xp=350;
  for(const id of [compoundBow,crossbow]){
    assert.equal(buy(a,id),true);
    assert.equal(plan(s,0,[],id),undefined);
    assert.equal(plan(s,"reserve",[],id),undefined);
    assert.equal(archeryAllowed(id,7,false),false);
    assert.equal(archeryAllowed(id,7,true,true),false);
    const h=plan(s,"ohio",[],id);
    assert.ok(h?.ohio);
    assert.equal(deploy(a,h),true);
    assert.equal(a.gun,id);
    assert.equal(deploy(a,h),false);
    assert.equal(selectAmmoProfile(a,id,"precision"),false);
    assert.equal(ammoProfile(a,id),"standard");
  }
  assert.ok(plan(s,0,[],0));
});
test("archery state survives rapid repeated input and final inventory depletion",()=>{
  for(const style of ["compound","crossbow"]){
    const a=archeryState(style,12);
    for(let i=12;i>0;i--){
      let fired=a.press();
      if(style==="compound"){a.tick(1);fired=a.release();}
      assert.equal(fired.sequence,13-i);
      assert.equal(a.snapshot().rounds,i-1);
      assert.equal(a.press(),null);
      assert.equal(a.release(),null);
      assert.ok(a.reload());
      assert.equal(a.reload(),false);
      a.tick(2);
      assert.equal(a.snapshot().phase,i===1?"empty":"ready");
    }
    assert.equal(a.press(),null);
    assert.equal(a.snapshot().rounds,0);
  }
});

import {gameFlight,gameFlightRange} from "../src/v4ArcheryFlight.js";
test("virtual flight intervals are contiguous, bounded and finish once",()=>{
 for(const style of ["compound","crossbow"]){
  const flight=gameFlight(style);let previous=0,n=0;
  while(!flight.finished){
   const step=flight.step(.047);assert.equal(step.from,previous);assert.ok(step.to>=step.from&&step.to<=gameFlightRange);previous=step.to;n++;
   assert.ok(n<30);
  }
  assert.equal(previous,gameFlightRange);assert.equal(flight.step(1),null);
 }
 const f=gameFlight("compound");f.step(.1);f.cancel();assert.equal(f.step(.1),null);
 assert.throws(()=>gameFlight("rifle"));assert.throws(()=>gameFlight("crossbow").step(-1));
});

import {archerySightState} from "../src/v4Archery.js";
import {archeryModel} from "../src/v4ArcheryModel.js";
import * as T from "../vendor/three.module.min.js";
test("virtual sight is aligned only at full draw or deliberate crossbow aim",()=>{
  const bow=archeryState("compound",12);assert.deepEqual(archerySightState(bow.snapshot()),{raise:0,aligned:false});
  bow.press();bow.tick(.36);assert.ok(Math.abs(archerySightState(bow.snapshot()).raise-.5)<1e-9);
  bow.tick(.36);assert.equal(archerySightState(bow.snapshot()).aligned,true);
  assert.equal(archerySightState(bow.snapshot(),false,true).aligned,false);
  bow.cancel();assert.equal(archerySightState(bow.snapshot()).aligned,false);
  const cross=archeryState("crossbow",12);assert.equal(archerySightState(cross.snapshot()).aligned,false);
  assert.equal(archerySightState(cross.snapshot(),true).aligned,true);
  cross.press();assert.equal(archerySightState(cross.snapshot(),true).aligned,false);
});
test("actual rendered sight center projects to game camera center on both weapons",()=>{
 for(const style of ["compound","crossbow"]){
   const scene=new T.Scene(),view=archeryModel(scene,style),s=archeryState(style,12);
   if(style==="compound"){s.press();s.tick(1);}
   const camera=new T.PerspectiveCamera(49,844/390,.01,10);camera.updateMatrixWorld(true);
   view.fieldPose(s.snapshot(),archerySightState(s.snapshot(),true));
   const point=view.sightCenter.getWorldPosition(new T.Vector3()).project(camera);
   assert.ok(Math.abs(point.x)<1e-6&&Math.abs(point.y)<1e-6);assert.ok(point.z>-1&&point.z<1);
   view.dispose();assert.equal(scene.children.length,0);
 }
});

import test from "node:test";
import assert from "node:assert/strict";
import {archeryState,archeryWeapon,archeryStyles,archerySightState,recurveBow,longbow} from "../src/v4Archery.js";
import {fresh,restore,buy,cost,stats} from "../src/game.js";
import {scopeFits} from "../src/supplies.js";
import {archeryModel} from "../src/v4ArcheryModel.js";
import {gameFlight} from "../src/v4ArcheryFlight.js";
import * as T from "../vendor/three.module.min.js";
test("traditional bows append persistent IDs and use distinct virtual styles",()=>{
 const s=fresh(),a=s.freeHunt;a.credits=20000;a.xp=500;
 assert.equal(recurveBow,11);assert.equal(longbow,12);
 for(const id of [recurveBow,longbow]){
  assert.equal(buy(a,id),true);assert.equal(stats(a,id).mag,1);assert.equal(cost(a,id,2),Infinity);
  assert.equal(scopeFits(id,"scope1"),false);assert.equal(scopeFits(id,""),true);
  const {style}=archeryWeapon(id),rig=archeryState(style,1);
  rig.press();rig.tick(archeryStyles[style].draw/2);assert.equal(rig.release(),null);
  rig.press();rig.tick(2);assert.equal(archerySightState(rig.snapshot()).aligned,true);
  assert.equal(rig.release().projectile,"arrow");assert.equal(rig.snapshot().rounds,0);
  const view=archeryModel(new T.Scene(),style);view.fieldPose(rig.snapshot(),{raise:0,aligned:false});
  assert.equal(view.root.userData.virtualSight,"hud");assert.equal(view.sightCenter.visible,false);view.dispose();
  assert.equal(gameFlight(style).step(3).finished,true);
 }
 assert.deepEqual(restore(JSON.stringify(s)).freeHunt,a);
});

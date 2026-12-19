import assert from "node:assert/strict";
import test from "node:test";
import {fresh,restore,species,regions} from "../src/game.js";
import {habitat,advance} from "../src/population.js";
import {recordInjury,condition} from "../src/impact.js";
import {tracks} from "../src/tracks.js";
import * as T from "../vendor/three.module.min.js";

test("Ohio contact survives reload and recovers on simulated time",()=>{
  const s=fresh(),w=habitat(s.freeHunt,7,regions[7],"f".repeat(32));
  const record=w.regions[7].Whitetail[0];
  const hit={zone:"Body",point:[.1,0,0],contact:[-.3,.7,0],direction:[0,0,1],path:[0,1]};
  recordInjury({record,hp:37,limp:.12,bleed:1.4,impacts:[hit],lastDistance:42},w.seconds);
  const loaded=restore(JSON.stringify(s)).freeHunt.wildlife;
  const saved=loaded.regions[7].Whitetail[0];
  assert.deepEqual(record,saved);
  const r=saved.injury;
  assert.ok(condition(r,w.seconds+2,78).hp<37);
  assert.ok(condition(r,w.seconds+60,78).hp>37);
  assert.deepEqual(condition(r,w.seconds+90,78),{hp:78,bleed:0,limp:0});
  advance(loaded,90,species);
  assert.equal(saved.injury,undefined);
  hit.path=[-1];
  assert.throws(()=>restore(JSON.stringify(s)));
});

test("binocular trail evidence follows direction and decays",()=>{
  const scene=new T.Scene(), camera=new T.PerspectiveCamera(6,1,.1,200);
  camera.position.y=.02;camera.updateMatrixWorld();
  const marks=tracks(scene,{height:()=>0,water:()=>false});
  marks.step({root:{rotation:{y:Math.PI},scale:{x:1}},spec:{type:"deer",size:1},bleed:4},
    {x:0,z:-15},0);
  assert.match(marks.read(camera,2),/Fresh.*Left/);
  assert.match(marks.read(camera,30),/Blood sign.*Fading/);
  assert.equal(marks.read(camera,40),"");
});

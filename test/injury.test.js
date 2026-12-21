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

test("fatal Ohio flight brakes without a backwards step and survives a plot change",async()=>{
  const {flush,position,updateFarm}=await import("../src/farm.js");
  const {collapseDelay}=await import("../src/impact.js");
  const s=fresh(),w=habitat(s.freeHunt,7,regions[7],"f".repeat(32));
  const record=w.regions[7].Whitetail[0],now=w.seconds;
  const hit={zone:"Lungs",point:[.1,0,0],contact:[-.3,.7,0],direction:[0,0,1],path:[0,1]};
  flush(record,now,5);
  recordInjury({record,hp:24,limp:.12,bleed:10,impacts:[hit],lastDistance:42},now);
  const r=record.trip,end=r.fade;
  assert.equal(collapseDelay(37,1.4),undefined);
  assert.ok(end>2 && end<3);
  assert.ok(condition(record.injury,now+end-.01,78).hp>0);
  assert.ok(condition(record.injury,now+end+.01,78).hp<=0);
  const at=t=>position(r,now+t);
  assert.equal(at(.65).speed,5);
  assert.ok(at(end-.15).speed<2);
  assert.equal(at(end+.01).speed,0);
  assert.deepEqual(at(end+.01),at(end+2));
  for(let t=.01;t<end+.05;t+=.01){
    const step=(at(t).x-at(t-.01).x)*r.dir;
    assert.ok(step>=-1e-9 && step<=.050001);
  }
  w.farm.site=1;
  w.seconds+=end+1;
  updateFarm(w);
  const loaded=restore(JSON.stringify(s)).freeHunt.wildlife;
  assert.deepEqual(loaded.regions[7].Whitetail[0],record);
  assert.equal(record.trip.site,0);
  advance(loaded,100,species);
  restore(JSON.stringify({...s,freeHunt:{...s.freeHunt,wildlife:loaded}}));
});

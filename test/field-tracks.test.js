import test from "node:test";
import assert from "node:assert/strict";
import * as T from "../vendor/three.module.min.js";
import {tracks} from "../src/tracks.js";
import {createFieldEvidence} from "../src/v4FieldEvidence.js";

test("a rendered footprint is scoped to the active creek and cannot be read through cover",()=>{
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(40,2,.1,500);
  camera.position.set(0,2,0);
  camera.lookAt(0,0,-10);
  camera.updateMatrixWorld();
  const events=[],world={farm:{site:1},seconds:40};
  const reader=createFieldEvidence({region:7,world,sessionId:"outing",
    readConditions:()=>({hour:16.5,weather:"Mist"}),emit:e=>events.push(e)}).trackReader;
  let blocked=true;
  const trail=tracks(scene,{water:()=>false,height:()=>0,blocked:()=>blocked},{region:7,site:1});
  const actor={spec:{name:"Whitetail",size:1,horn:true},genes:{seed:"owner"},root:new T.Group()};
  trail.step(actor,new T.Vector3(0,0,-10),1);
  trail.update(2,.16,[]);
  assert.equal(trail.read(camera,2,reader),"");
  blocked=false;
  world.farm.site=5;
  trail.read(camera,3,reader);
  assert.equal(events.length,0);
  world.farm.site=1;
  assert.match(trail.read(camera,4,reader),/Hoofprints/);
  trail.read(camera,5,reader);
  assert.equal(events.length,1);
  assert.equal(events[0].animalId,"owner");
  assert.equal(events[0].weather,"Mist");
  assert.equal(trail.read(camera,31,reader),"");
});

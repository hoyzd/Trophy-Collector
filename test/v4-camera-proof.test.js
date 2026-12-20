import test from "node:test";
import assert from "node:assert/strict";
import {cameraProof} from "../src/v4CameraProof.js";
const world={seconds:50,farm:{watch:"buck",plots:[{log:[{seed:"buck",at:20},{seed:"buck",at:25}]},{log:[{seed:"other",at:30}]}],trail:[{site:1,at:35,count:1}]}};
test("camera evidence counts real distinct site logs for the exact subject",()=>{
 const p=cameraProof(world,{seed:"buck",sessionId:"s"});
 assert.deepEqual(p.map(e=>e.site),[0,1]);assert.equal(p[0].time,25);
 assert.equal(cameraProof(world,{seed:"other",sessionId:"s"}).length,1);
});
test("future logs and wrong watch identity cannot create evidence",()=>{
 const a={...world,seconds:10};
 assert.equal(cameraProof(a,{seed:"buck",sessionId:"s"}).length,0);
 assert.equal(cameraProof(world,{seed:"unknown",sessionId:"s"}).length,0);
});

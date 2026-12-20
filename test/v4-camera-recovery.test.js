import test from "node:test";
import assert from "node:assert/strict";
import {cameraProof,recoveredCameraSites} from "../src/v4CameraProof.js";
test("recover a deer from real unpinned camera history in chronological order",()=>{
 const w={seconds:50,farm:{plots:[{log:[{seed:"buck",at:40}]},{log:[{seed:"buck",at:20},{seed:"buck",at:15}]},{log:[{seed:"other",at:5}]}]}};
 assert.deepEqual(recoveredCameraSites(w,"buck"),[1,0]);
 assert.deepEqual(recoveredCameraSites(w,"buck",6),[]);
 assert.deepEqual(recoveredCameraSites(w,"other"),[2]);
});
test("snapshot pinned history before retirement, ignore malformed and future logs",()=>{
 const w={seconds:50,farm:{watch:"buck",plots:[{log:[null,{seed:"buck",at:40}]},{log:null},{log:[{seed:"buck",at:51}]}],trail:[null,{site:1,at:10,count:2},{site:9,at:12,count:1}]}};
 const result=recoveredCameraSites(w,"buck");
 delete w.farm.watch;delete w.farm.trail;
 assert.deepEqual(result,[1,0]);
 assert.deepEqual(recoveredCameraSites(w,"buck"),[0]);
 assert.equal(cameraProof(w,{seed:"buck",sessionId:"s"}).length,1);
});

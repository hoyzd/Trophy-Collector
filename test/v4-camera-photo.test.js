import test from "node:test";import assert from "node:assert/strict";import {attachCameraPhoto,validCameraHistory} from "../src/v4CameraHistory.js";
test("camera photo requires a current real exposure and preserves text history",()=>{
 const id="1".repeat(32),photo="data:image/jpeg;base64,AAAA",visit={site:0,at:10,entered:9,tick:2,ageMonths:20},farm={site:0,plots:[{camera:true}],cameraHistory:{[id]:{sex:"Male",visits:[visit]}}};
 assert.equal(attachCameraPhoto(farm,id,0,8,11,photo),false);
 assert.equal(attachCameraPhoto(farm,id,0,9,13,photo),false);
 assert.equal(attachCameraPhoto(farm,id,0,9,11,"data:text/html,abc"),false);
 assert.equal(attachCameraPhoto(farm,id,0,9,11,photo),true);
 assert.equal(attachCameraPhoto(farm,id,0,9,12,photo),false);
 assert.equal(validCameraHistory(farm.cameraHistory,12,2,1),true);
 assert.equal(validCameraHistory(farm.cameraHistory,10,2,1),false);
});

import test from "node:test";
import assert from "node:assert/strict";
import * as T from "../vendor/three.module.min.js";
import {expansionMammalModels} from "../src/v4ExpansionMammalModels.js";
import {captureShotPose,restoreShotPose,sharedShotRig,bindShotFrame,shotFrameMatrix} from "../src/v4ShotPose.js";
import {xraySkeleton} from "../src/v4XraySkeleton.js";
test("each expansion revision retains its own shot frame and saved bone pose",()=>{
 for(const {revision,file,sha256} of Object.values(expansionMammalModels)){
  assert.ok(sharedShotRig(revision));assert.ok(file.endsWith(revision+".glb"));assert.match(sha256,/^[0-9a-f]{64}$/);
  const root=new T.Group(),spine=new T.Bone(),head=new T.Bone();spine.name="Spine";head.name="Head";spine.position.y=.45;head.position.x=.4;root.add(spine);spine.add(head);
  for(const name of ["ForeL","ForeR","HindL","HindR"]){
   const upper=new T.Bone(),knee=new T.Bone(),foot=new T.Bone();
   upper.name=name;knee.name=name+"Knee";foot.name=name+"Foot";upper.position.set(name.startsWith("Fore")?.2:-.2,0,name.endsWith("L")?.1:-.1);knee.position.y=-.2;foot.position.y=-.2;
   spine.add(upper);upper.add(knee);knee.add(foot);
  }
  const torso={position:new T.Vector3(0,.45,0),scale:new T.Vector3(.3,.2,.15)};
  const model={root,bone:n=>root.getObjectByName(n),bodyVersion:revision,shotFrame:bindShotFrame(root,spine,torso)};
  head.rotation.z=.2;const pose=captureShotPose(model,42,null,revision);assert.ok(pose);
  head.rotation.z=0;assert.ok(restoreShotPose(model,pose,revision));assert.ok(Math.abs(head.rotation.z-.2)<.0001);
  assert.equal(restoreShotPose(model,pose,"buck-1"),false);
  const overlay=new T.Group();root.add(overlay);assert.ok(xraySkeleton(model,shotFrameMatrix(model),overlay)>20);
  for(const o of overlay.children){o.geometry.dispose();o.material.dispose();}
 }
});

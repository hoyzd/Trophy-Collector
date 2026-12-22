import test from "node:test";
import assert from "node:assert/strict";
import * as T from "../vendor/three.module.min.js";
import {previewBounds,fitPreview} from "../src/v4WeaponPreview.js";
test("armory framing contains tall and long props across mobile aspect ratios and rotations",()=>{
 for(const dims of [[.5,2,.6],[3,.45,.5],[1,1,2]]){
  const root=new T.Group(),geometry=new T.BoxGeometry(...dims),material=new T.MeshBasicMaterial();
  const visible=new T.Mesh(geometry,material);visible.position.set(.25,.17,.1);root.add(visible);
  const hidden=new T.Mesh(new T.BoxGeometry(100,100,100),material);hidden.visible=false;root.add(hidden);
  root.scale.setScalar(1.4);
  const corners=previewBounds(root);
  assert.ok(corners.every(p=>p.length()<5));
  for(const aspect of [.65,1,2.16,3.5])for(const angle of [0,.8,1.5,2.6,3.1]){
   const rotation=new T.Quaternion().setFromEuler(new T.Euler(.45,angle,.045)),fit=fitPreview(corners,rotation,aspect);
   for(const corner of corners){
    const p=corner.clone().applyQuaternion(rotation);
    assert.ok(Math.abs(p.x-fit.x)<fit.half);
    assert.ok(Math.abs(p.y-fit.y)<fit.half/aspect);
   }
   assert.ok(fitPreview(corners,rotation,aspect,true).half<fit.half);
  }
 }
});

import test from "node:test";
import assert from "node:assert/strict";
import {catalogProp,catalogPropStyles} from "../src/v4CatalogProp.js";
import {previewBounds,fitPreview} from "../src/v4WeaponPreview.js";
import * as T from "../vendor/three.module.min.js";
test("distinct fictional presentation styles produce finite, visible geometry at mobile aspect ratios",()=>{
 const signatures=[];
 for(const style of catalogPropStyles){
  const rig=catalogProp(style,true),corners=previewBounds(rig.root);
  assert.ok(corners.every(x=>Number.isFinite(x.length())));
  const fit=fitPreview(corners,new T.Quaternion(),2.16);
  assert.ok(fit.half>0);
  signatures.push(corners.map(p=>[p.x,p.y,p.z]).flat().join(","));
  rig.cycle(.5,.5,.5,.5);
  assert.ok(rig.detail.position.toArray().every(Number.isFinite));
  rig.cycle(0,0,0,0);
  // Animation can return IEEE signed zero at rest; both signs are spatially identical.
  assert.equal(rig.detail.position.lengthSq(),0);
  assert.equal(Math.abs(rig.detail.rotation.z),0);
  assert.equal(Math.abs(rig.detail.rotation.x),0);
  assert.equal(rig.setWorkshopLook({stock:{color:0x765432}}).palette,true);
  assert.equal(rig.setWorkshopLook().palette,false);
 }
 assert.equal(new Set(signatures).size,catalogPropStyles.length);
 assert.throws(()=>catalogProp("unknown"));
});

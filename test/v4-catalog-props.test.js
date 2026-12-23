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

test("catalog surface art is bounded, deterministic, palette-compatible and shared between preview and field",()=>{
 const textures=new Set();
 for(const style of catalogPropStyles){
  const preview=catalogProp(style,true),field=catalogProp(style,false);
  const collect=rig=>{const maps=[];rig.root.traverse(o=>{if(o.isMesh){if(o.material.map)maps.push(o.material.map);if(o.material.roughnessMap)maps.push(o.material.roughnessMap);}});return [...new Set(maps)];};
  const a=collect(preview),b=collect(field);
  assert.equal(a.length,2);assert.deepEqual(a,b);
  for(const t of a){const {data,width,height}=t.image;assert.equal(width,64);assert.equal(height,64);assert.equal(data.length,64*64*4);
   assert.ok(data[0]>=190&&data[0]<=255);assert.equal(data[3],255);
   assert.ok(data.some((v,i)=>i%4===0&&v!==data[0]));textures.add(t);}
  assert.equal(preview.setWorkshopLook({stock:{color:0x345678}}).palette,true);
  assert.deepEqual(collect(preview),a);
 }
 assert.equal(textures.size,catalogPropStyles.length*2);
});

import {catalogPresentation,poseGun} from "../src/firearm.js";
import {specialists} from "../src/specialists.js";
test("all candidate classes have bounded distinct arcade presentation profiles and stable idle poses",()=>{
 const classes=new Map();
 for(const [key,model] of Object.entries(specialists)){
  if(!model.prop)continue;
  const id=Number(key),motion=catalogPresentation(id),rig=catalogProp(model.prop,false);
  assert.ok(Object.isFrozen(motion));assert.ok(motion.every(n=>Number.isFinite(n)&&n>=.4&&n<=1.2));
  classes.set(model.classId,motion.join(","));
  const pose=(shot,reload,reduced=false)=>{
   poseGun(rig,id,0,shot,reload,0,2.16,reduced);
   const coords=[...rig.root.position.toArray(),...rig.root.quaternion.toArray()];
   assert.ok(coords.every(Number.isFinite));
   return rig.root.position.clone();
  };
  const idle=pose(1,0);
  const active=pose(0,0),quiet=pose(0,0,true);
  assert.ok(active.distanceTo(idle)>quiet.distanceTo(idle));
  assert.ok(pose(1,.5).distanceTo(idle)>.01);
  assert.deepEqual(pose(1,0).toArray(),idle.toArray());
 }
 assert.equal(classes.size,8);
 assert.equal(new Set(classes.values()).size,8);
 assert.equal(catalogPresentation(0),null);
});

import test from "node:test";
import assert from "node:assert/strict";
import {fieldAudioCue} from "../src/v4ImmersionKit.js";
test("field sounds follow lateral listener movement and actual facing",()=>{
 const source={x:10,z:-10};
 assert.ok(fieldAudioCue(source,{x:0,z:0,yaw:0}).pan>0);
 assert.ok(fieldAudioCue(source,{x:20,z:0,yaw:0}).pan<0);
 assert.equal(fieldAudioCue(source,{x:10,z:0,yaw:0}).pan,0);
 assert.ok(fieldAudioCue(source,{x:10,z:0,yaw:Math.PI/2}).pan>.99);
 assert.ok(fieldAudioCue(source,{x:10,z:0,yaw:-Math.PI/2}).pan<-.99);
});
test("distance attenuates calls and footfalls with different hearing ranges",()=>{
 const listener={x:0,z:0,yaw:0};
 const near={x:3,z:-4},far={x:0,z:-45};
 assert.ok(fieldAudioCue(near,listener).volume>fieldAudioCue(far,listener).volume);
 assert.equal(fieldAudioCue(far,listener,{kind:"step"}).volume,0);
 assert.ok(fieldAudioCue(far,listener,{kind:"call"}).volume>0);
 assert.equal(fieldAudioCue({x:0,z:-85},listener).volume,0);
});
test("precipitation masks footfall and call volume without changing direction",()=>{
 const source={x:6,z:-8},listener={x:0,z:0,yaw:.4};
 for(const kind of ["call","step","splash"]){
  const clear=fieldAudioCue(source,listener,{kind});
  for(const precipitation of ["Rain","Snow"]){
   const masked=fieldAudioCue(source,listener,{kind,sky:{precipitation}});
   assert.ok(masked.volume<clear.volume);
   assert.equal(masked.pan,clear.pan);
  }
 }
});
test("invalid audio coordinates are silent and coincident sources remain finite",()=>{
 const listener={x:0,z:0,yaw:0};
 assert.deepEqual(fieldAudioCue({x:NaN,z:0},listener),{volume:0,pan:0});
 assert.deepEqual(fieldAudioCue(null,listener),{volume:0,pan:0});
 assert.deepEqual(fieldAudioCue({x:0,z:0},listener),{volume:.6,pan:0});
});

import test from 'node:test';
import assert from 'node:assert/strict';
import {sampleCutoutAlpha,cutoutOccludes} from '../src/v4CutoutVisibility.js';
test('visual alpha cover samples the transparent and opaque texels, not whole tree cards',()=>{
 const mask={width:2,height:2,alpha:new Uint8Array([255,0,0,255])};
 assert.equal(sampleCutoutAlpha(mask,.25,.25),1);
 assert.equal(sampleCutoutAlpha(mask,.75,.25),0);
 assert.equal(sampleCutoutAlpha(mask,.25,.75),0);
 assert.equal(sampleCutoutAlpha(mask,.75,.75),1);
 assert.equal(sampleCutoutAlpha(mask,.5,.5),.5);
 assert.equal(sampleCutoutAlpha(mask,NaN,0),null);
 assert.equal(sampleCutoutAlpha({...mask,alpha:new Uint8Array(2)},.5,.5),null);
});
test('empty card collection stays on the existing physical terrain path',()=>{
 assert.equal(cutoutOccludes({intersectObjects(){throw Error('unnecessary')}},[]),false);
 assert.equal(cutoutOccludes({intersectObjects(){return [{object:{material:{}}}]}},[{}]),false);
});

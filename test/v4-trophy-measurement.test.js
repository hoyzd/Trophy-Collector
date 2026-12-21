import test from "node:test";
import assert from "node:assert/strict";
import {trophyMeasurement,captureBodyDimensions} from "../src/v4TrophyMeasurement.js";
const animal={identity:"cat",species:"Lion",bodyVersion:"lion-v2",storedWeightKg:200};
test("body-only animals need actual measured model geometry rather than DNA weight",()=>{
 assert.equal(trophyMeasurement(animal,"mature-male"),null);
 assert.equal(captureBodyDimensions(animal,{identity:"other",bodyVersion:"lion-v2",measured:true,lengthCm:180,heightCm:100,widthCm:50}),null);
 const body=captureBodyDimensions(animal,{identity:"cat",bodyVersion:"lion-v2",measured:true,lengthCm:180,heightCm:100,widthCm:50});
 const m=trophyMeasurement(body,"mature-male");
 assert.equal(m.method,"body-volume-proxy-v1");assert.equal(m.value,900000);
});
test("horn geometry remains a distinct method and malformed measurements fail",()=>{
 const p={...animal,species:"Elk",metrics:{total:100,spread:20,mass:10,difference:0}};
 assert.equal(trophyMeasurement(p,"mature-male").method,"geometry-raw-v1");
 assert.equal(trophyMeasurement({...p,metrics:{...p.metrics,total:NaN}},"mature-male"),null);
});

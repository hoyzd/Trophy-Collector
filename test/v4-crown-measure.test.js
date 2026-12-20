import test from "node:test";
import assert from "node:assert/strict";
import {measureCrownV1,crownBreakdown} from "../src/v4CrownMeasure.js";
import {measure} from "../src/trophy.js";
const part=(side,kind,length,broken=false)=>({side,kind,radius:1,broken,path:[[0,0,side*10],[0,length,side*10]]});
const parts=[part(-1,"Beam",50),part(1,"Beam",60),part(1,"Tine",10,true),part(-1,"Fused",7)];
test("frozen crown measurements match existing renderer measurement revision",()=>{
 assert.deepEqual(measureCrownV1(parts),measure(parts));
 assert.equal(measureCrownV1([]),null);
});
test("component detail excludes fused bridges from counted points and preserves damage",()=>{
 const d=crownBreakdown(parts);assert.equal(d.sides[0].points.length,0);
 assert.equal(d.sides[1].points[0].broken,true);assert.equal(d.sides[1].primary[0].lengthCm,60);
 assert.equal(d.summary.points,3);
});

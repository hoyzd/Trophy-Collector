import test from "node:test";
import assert from "node:assert/strict";
import {sabalPalmCrown,mangrovePropRoots} from "../src/v4WetlandTreeGeometry.js";
test("original sapling-independent fan leaf and mangrove root geometry is finite, varied and anatomically open",()=>{
 for(const fn of [sabalPalmCrown,mangrovePropRoots]){
  const a=fn(0),b=fn(1);
  for(const g of [a,b]){
   const p=g.getAttribute("position"),n=g.getAttribute("normal"),c=g.getAttribute("color");
   assert.ok(p.count>800&&p.count<9000);assert.equal(p.count,n.count);assert.equal(p.count,c.count);
   assert.ok(Array.from(p.array).every(Number.isFinite)&&Array.from(n.array).every(Number.isFinite));
   g.computeBoundingBox();assert.ok(g.boundingBox.min.x<-.12&&g.boundingBox.max.x>.12);
  }
  assert.notDeepEqual(Array.from(a.attributes.position.array),Array.from(b.attributes.position.array));
 }
 const fan=sabalPalmCrown();fan.computeBoundingBox();assert.ok(fan.boundingBox.max.y>.85&&fan.boundingBox.min.y<.75);
 const roots=mangrovePropRoots();roots.computeBoundingBox();assert.ok(roots.boundingBox.min.y<.02&&roots.boundingBox.max.y>.20&&roots.boundingBox.max.y<.31);
});

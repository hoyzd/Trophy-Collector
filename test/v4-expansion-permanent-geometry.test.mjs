import test from "node:test";
import assert from "node:assert/strict";
import {expansionPermanentPart,expansionPermanentPair} from "../src/v4ExpansionPermanentGeometry.js";
import {measure,boneRadius} from "../src/trophy.js";
const roots={"-1":[-3,4,-5],"1":[-3,4,5]};
test("sheep, goat and boar use distinct measured paths, not a resized generic horn",()=>{
 const names=["Bighorn sheep","Dall sheep","Mountain goat","Wild boar"];
 const parts=names.map(name=>expansionPermanentPart(name,{side:1,root:roots[1],length:60}));
 assert.equal(new Set(parts.map(p=>JSON.stringify(p.path))).size,4);
 for(const p of parts){
  assert.deepEqual(p.path[0],roots[1]);assert.equal(measure([p]).length,60);
  assert.ok(boneRadius(p,0)>boneRadius(p,1));
  assert.ok(p.path.flat().every(Number.isFinite));
 }
 assert.equal(parts[3].kind,"Tusk");
 assert.ok(parts[0].radius>parts[1].radius);
});
test("independent left and right geometry retains inherited asymmetry and exact measurements",()=>{
 const g={development:90,symmetry:.88,girth:1.1,curve:1.1,width:1.15};
 const p=expansionPermanentPair("Bighorn sheep",g,roots);
 assert.equal(p.length,2);assert.equal(measure(p).total,169.2);
 assert.equal(measure(p).difference,10.8);assert.deepEqual(p[0].path[0],roots[-1]);
 assert.deepEqual(p[1].path[0],roots[1]);
 assert.deepEqual(expansionPermanentPair("Bighorn sheep",g,{"1":roots[1]}),[]);
 assert.equal(expansionPermanentPart("Wild boar",{side:1,root:[NaN,0,0],length:12}),null);
});

test("staged sheep crowns taper and flare outside measured temple roots before curling",()=>{
 for(const name of ["Dall sheep","Bighorn sheep"]){
  const p=expansionPermanentPart(name,{side:1,root:[-4,13,6],length:75});
  assert.equal(measure([p]).length,75);
  assert.ok(boneRadius(p,0)<5.1);
  assert.ok(p.path[7][2]>p.path[0][2]+4);
  assert.ok(p.path[7][1]>p.path[0][1]-2);
  assert.ok(p.path.at(-1)[2]>p.path[0][2]+6);
 }
});

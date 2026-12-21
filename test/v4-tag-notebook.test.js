import test from "node:test";
import assert from "node:assert/strict";
import {notebookTagHistory,residentTagPreview} from "../src/v4TagNotebook.js";
const seed="a".repeat(32);
const study=(tick,rack=[80,100],stage="Hard")=>({tick,age:[5,7],rack,stage});
const buck={seed,sex:"Male",born:0,studies:[study(8),study(20)]};
const seen={identity:seed,species:"Whitetail",sex:"Male",ageYears:{low:5,high:7}};
test("existing notebook qualifies consecutive hunting years without a new save field",()=>{
 const before=JSON.stringify(buck);
 assert.deepEqual(notebookTagHistory(buck,20).map(v=>v.season),[1,2]);
 assert.equal(residentTagPreview(seen,buck,[],20).kind,"management");
 assert.equal(JSON.stringify(buck),before);
});
test("multiple observations in one year count once and latest higher estimate wins",()=>{
 const b={...buck,studies:[study(8),study(11),study(20),study(23,[100,125])]};
 const h=notebookTagHistory(b,23);
 assert.equal(h.length,2);assert.equal(h[1].rackInches.high,125);
 assert.equal(residentTagPreview(seen,b,[],23).kind,"trophy");
 assert.equal(residentTagPreview(seen,{...buck,studies:[study(20),study(23)]},[],23).kind,"trophy");
});
test("future, duplicate-quarter and malformed notebook data cannot grant management tags",()=>{
 for(const studies of [[study(8),study(21)],[study(8),study(9)],[study(8),study(20,[110,90])],[study(8),study(20,[80,100],"Unknown")]]){
  const b={...buck,studies};
  assert.deepEqual(notebookTagHistory(b,20),[]);
  assert.equal(residentTagPreview(seen,b,[],20).kind,"trophy");
 }
});
test("velvet, another resident and expired observations cannot qualify",()=>{
 assert.equal(residentTagPreview(seen,{...buck,studies:[study(8),study(20,[80,100],"Velvet")]},[],20).kind,"trophy");
 assert.equal(residentTagPreview(seen,{...buck,seed:"b".repeat(32)},[],20).kind,"trophy");
 assert.equal(residentTagPreview(seen,buck,[],32).kind,"trophy");
 assert.equal(residentTagPreview(null,null,[],20).status,"unconfirmed");
});

test("founding bucks born before the farm clock retain their mature observations",()=>{
  const founder={...buck,born:-63,studies:[study(9),study(21)]};
  assert.deepEqual(notebookTagHistory(founder,21).map(s=>s.season),[1,2]);
  assert.equal(residentTagPreview(seen,founder,[],21).kind,"management");
});

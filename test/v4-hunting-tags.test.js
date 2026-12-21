import test from "node:test";
import assert from "node:assert/strict";
import {huntingYear,tagBalance,tagPreview,prepareTagReceipt,validTagReceipt} from "../src/v4HuntingTags.js";
const seed=n=>n.toString(16).padStart(32,"0");
const animal=(n,sex="Male",low=5,high=6)=>({identity:seed(n),species:"Whitetail",sex,ageYears:{low,high}});
const report=(a,tag)=>({c:7,genes:{seed:a.identity,sex:a.sex},tag});
const claim=(a,reports,tick=8,history=[])=>report(a,prepareTagReceipt(a,history,reports,tick));
test("annual balance renews at the September boundary, not on every season",()=>{
 assert.equal(huntingYear(7),0);assert.equal(huntingYear(8),1);
 const r=claim(animal(1),[],8);
 assert.equal(tagBalance([r],8).remaining.trophy,1);
 assert.equal(tagBalance([r],19).remaining.trophy,1);
 assert.equal(tagBalance([r],20).remaining.trophy,2);
 assert.equal(tagBalance([r],7),null);
});
test("read-only preview and receipt use the same balance and stop at quota",()=>{
 const a=animal(1),b=animal(2),c=animal(3),r=[];
 assert.equal(tagPreview(a,[],r,8).remaining,2);
 const first=claim(a,r);assert.equal(r.length,0);r.push(first);
 assert.equal(tagPreview(a,[],r,8).status,"restricted");
 r.push(claim(b,r));
 assert.equal(tagPreview(c,[],r,8).status,"exhausted");
 assert.equal(prepareTagReceipt(c,[],r,8),null);
 assert.equal(tagBalance(r,8).remaining.management,4);
});
test("management needs repeated mature observations of the same buck",()=>{
 const a=animal(1),hist=[0,1].map((season)=>({identity:a.identity,species:"Whitetail",sex:"Male",season,ageYears:4.5+season,stage:"Hard",measured:true,grossInches:90+season}));
 assert.equal(tagPreview(a,hist,[],8).kind,"management");
 assert.equal(tagPreview(a,hist.slice(0,1),[],8).kind,"trophy");
 assert.equal(tagPreview(animal(2),hist,[],8).kind,"trophy");
 assert.equal(tagPreview({...a,stage:"Shed"},[],[],8).kind,"trophy");
 assert.equal(tagPreview(animal(3,"Female"),hist,[],8).kind,"antlerless");
});
test("unknown identity or age and young deer cannot be silently classified",()=>{
 assert.equal(tagPreview({species:"Whitetail"},[],[],8).status,"unconfirmed");
 assert.equal(tagPreview(animal(1,"Male",0,.8),[],[],8).status,"restricted");
 assert.equal(tagPreview(animal(1,"Male",.5,1.5),[],[],8).status,"unconfirmed");
});
test("legacy reports remain intact; invalid, duplicate and overspent receipts fail closed",()=>{
 const a=animal(1),r=claim(a,[]),legacy={c:7,genes:{seed:seed(20),sex:"Male"}};
 assert.equal(tagBalance([legacy],8).remaining.trophy,2);
 assert.equal(validTagReceipt(r),true);
 assert.equal(tagBalance([r,r],8),null);
 assert.equal(tagBalance([{...r,tag:{...r.tag,identity:seed(2)}}],8),null);
 assert.equal(tagBalance([{...r,tag:{...r.tag,kind:"antlerless"}}],8),null);
 assert.equal(tagBalance([r,claim(animal(2),[]),claim(animal(3),[])],20),null);
 assert.equal(tagBalance([{...r,legend:"white"}],8),null);
});

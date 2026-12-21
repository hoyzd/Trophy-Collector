import test from "node:test";
import assert from "node:assert/strict";
import {huntingYear,tagBalance,tagPreview,prepareTagReceipt,validTagReceipt,taggedOhioRecovery} from "../src/v4HuntingTags.js";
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

test("confirmed Ohio recovery attaches one receipt without mutating the original report",()=>{
 const a=animal(1),genes={seed:a.identity,sex:"Male",age:5.5};
 const actor={mode:"down",spec:{name:"Whitetail"},record:{seed:a.identity},genes};
 const h={free:true,ohio:true,c:7,started:true},r={c:7,genes,reward:300},reports=[];
 const tagged=taggedOhioRecovery(h,actor,r,a,[],reports,8);
 assert.equal(tagged.tag.kind,"trophy");assert.equal(tagged.reward,300);
 assert.equal(Object.hasOwn(r,"tag"),false);assert.equal(reports.length,0);
 reports.push(tagged);
 assert.equal(taggedOhioRecovery(h,actor,r,a,[],reports,8),null);
});
test("recovery guards reject live, paid, protected, mismatched and story targets",()=>{
 const a=animal(1),genes={seed:a.identity,sex:"Male",age:5.5};
 const actor={mode:"down",spec:{name:"Whitetail"},record:{seed:a.identity},genes};
 const h={free:true,ohio:true,c:7,started:true},r={c:7,genes};
 for(const patch of [{mode:"flee"},{paid:true},{record:{seed:seed(2)}},{genes:{...genes,age:.5}}])
  assert.equal(taggedOhioRecovery(h,{...actor,...patch},r,a,[],[],8),null);
 for(const patch of [{ghost:true},{regional:true},{trial:true},{survey:true},{started:false}])
  assert.equal(taggedOhioRecovery({...h,...patch},actor,r,a,[],[],8),null);
 assert.equal(taggedOhioRecovery(h,actor,r,animal(2),[],[],8),null);
});

test("exact management evidence must end in the current hunting year",()=>{
 const a=animal(1),hist=[0,1].map(season=>({identity:a.identity,species:"Whitetail",sex:"Male",season,ageYears:5+season,stage:"Hard",measured:true,grossInches:90}));
 assert.equal(tagPreview(a,hist,[],8).kind,"management");
 assert.equal(tagPreview(a,hist,[],20).kind,"trophy");
 assert.equal(tagPreview(a,hist,[],7).kind,"trophy");
 const fresh=hist.map(v=>({...v,season:v.season+1}));
 assert.equal(tagPreview(a,fresh,[],20).kind,"management");
 assert.equal(tagPreview(a,fresh,[],8).kind,"trophy");
});

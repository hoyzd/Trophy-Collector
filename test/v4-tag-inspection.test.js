import test from "node:test";
import assert from "node:assert/strict";
import {observedTagFacts,managementObservation,tagInspection,campTagSummary} from "../src/v4TagInspection.js";
import {prepareTagReceipt} from "../src/v4HuntingTags.js";
const hunt={free:true,ohio:true,c:7},id="1".repeat(32),profile={species:"Whitetail",sex:"Male",ageYears:{low:5,high:7},rackInches:{low:85,high:100},hiddenScore:999};
test("completed visible observation supplies only known tag facts",()=>{
 assert.equal(observedTagFacts(hunt,id,profile,1),null);
 assert.equal(observedTagFacts(hunt,id,{...profile,sex:undefined},3),null);
 const facts=observedTagFacts(hunt,id,profile,3);
 assert.equal(Object.hasOwn(facts,"hiddenScore"),false);
 assert.equal(Object.hasOwn(facts,"rackInches"),false);
 assert.equal(facts.ageYears.low,5);
 assert.equal(tagInspection(hunt,id,profile,3,[],[],20).label,"Trophy buck tag");
});
test("management evidence uses two distinct years and bounded visible measurements",()=>{
 const a=managementObservation(hunt,id,profile,3,8,"Hard");
 const b=managementObservation(hunt,id,profile,3,20,"Hard");
 assert.equal(managementObservation(hunt,id,profile,3,20,"Velvet"),null);
 assert.equal(tagInspection(hunt,id,profile,3,[a,b],[],20).kind,"management");
 assert.equal(tagInspection(hunt,id,profile,3,[b,b],[],20).kind,"trophy");
 assert.equal(tagInspection(hunt,id,profile,3,[a,{...b,rackInches:{low:85,high:115}}],[],20).kind,"trophy");
});
test("stale inspection cannot imply live eligibility or leak changed balances",()=>{
 const p=tagInspection(hunt,id,profile,3,[],[],20,{live:false});
 assert.equal(p.status,"last-seen");
 assert.equal(Object.hasOwn(p,"remaining"),false);
 assert.equal(tagInspection({...hunt,ghost:true},id,profile,3,[],[],20),null);
});
test("camp and binocular tag counts share the harvest receipt ledger",()=>{
 const facts=observedTagFacts(hunt,id,profile,3);
 const receipt=prepareTagReceipt(facts,[],[],20);
 const reports=[{c:7,genes:{seed:id,sex:"Male"},tag:receipt}];
 const other="2".repeat(32);
 assert.equal(tagInspection(hunt,other,profile,3,[],reports,20).remaining,1);
 assert.equal(campTagSummary(hunt,reports,20).rows.find(x=>x.kind==="trophy").remaining,1);
 assert.equal(campTagSummary(hunt,reports,32).rows.find(x=>x.kind==="trophy").remaining,2);
});

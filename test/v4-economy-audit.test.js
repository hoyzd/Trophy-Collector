import test from "node:test";
import assert from "node:assert/strict";
import {auditChapterEconomy} from "../src/v4EconomyAudit.js";
const contracts=Array.from({length:8},(_,i)=>({id:"c"+i,reward:100}));
test("required gear affordability uses only guaranteed contract income",()=>{
 const a=auditChapterEconomy({contracts,gear:[{id:"bow",price:700,afterContracts:8,required:true}]});
 assert.equal(a.affordable,true);assert.equal(a.endingCredits,100);
 const b=auditChapterEconomy({contracts,gear:[{id:"bow",price:700,afterContracts:4,required:true}]});
 assert.equal(b.affordable,false);assert.equal(b.deficits[0].shortfall,300);
});
test("optional upgrades and already owned equipment do not create a mandatory gate",()=>{
 const a=auditChapterEconomy({contracts,gear:[{id:"scope",price:9999,afterContracts:0,required:false},{id:"bow",price:900,afterContracts:0,required:true,owned:true}]});
 assert.equal(a.affordable,true);assert.equal(a.endingCredits,800);
 assert.equal(auditChapterEconomy({contracts:[contracts[0],contracts[0]]}),null);
});

import test from "node:test";
import assert from "node:assert/strict";
import {beginContract,recordContractEvent,finishContract,missionCatalogValid} from "../src/v4MissionSession.js";
import {migrateCampaignSave} from "../src/v4CampaignSave.js";
const defs=[{id:"ohio",gates:Array.from({length:5},(_,i)=>({contracts:Array.from({length:8},(_,j)=>"c"+i+"-"+j),trophy:"t"+i}))}];
const catalog=[{id:"c0-0",regionId:"ohio",region:7,objective:{requirements:[{kind:"sighting",count:1,where:{site:0}}]}},{id:"c1-0",regionId:"ohio",region:7,objective:{requirements:[{kind:"sighting",count:1}]}}];
const save=migrateCampaignSave({version:2,freeHunt:{}},defs);
const start=()=>beginContract(save,defs,catalog,"ohio","c0-0","session");
const sight={id:"e",kind:"sighting",region:7,sessionId:"session",site:0};
test("mission starts only when catalog and gate allow it",()=>{
 assert.equal(missionCatalogValid(defs,catalog),true);
 assert.equal(beginContract(save,defs,catalog,"ohio","c1-0","session"),null);
 assert.equal(beginContract(save,defs,catalog,"ohio","unknown","session"),null);
 assert.equal(missionCatalogValid(defs,[...catalog,catalog[0]]),false);
});
test("session evidence is scoped and duplicate IDs cannot be inserted",()=>{
 const s=start();assert.equal(recordContractEvent(s,{...sight,sessionId:"old"}),null);
 const n=recordContractEvent(s,sight);assert.equal(s.events.length,0);
 assert.equal(recordContractEvent(n,sight),null);assert.equal(n.events.length,1);
});
test("only the canonical objective can award completion, once",()=>{
 const s=start();assert.equal(finishContract(save,defs,catalog,s),null);
 const wrong=recordContractEvent(s,{...sight,site:1});
 assert.equal(finishContract(save,defs,catalog,{...wrong,objective:{}}),null);
 const done=recordContractEvent(s,sight),next=finishContract(save,defs,catalog,done);
 assert.deepEqual(next.v4Campaign.receipts.ohio.contracts,["c0-0"]);
 assert.equal(finishContract(next,defs,catalog,done),null);
 assert.deepEqual(save.v4Campaign.receipts,{});
});

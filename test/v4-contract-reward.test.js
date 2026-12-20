import test from "node:test";
import assert from "node:assert/strict";
import {settleContractReward} from "../src/v4ContractReward.js";
import {migrateCampaignSave} from "../src/v4CampaignSave.js";
import {beginContract,recordContractEvent} from "../src/v4MissionSession.js";
const defs=[{id:"ohio",gates:Array.from({length:5},(_,i)=>({contracts:Array.from({length:8},(_,j)=>"c"+i+"-"+j),trophy:"t"+i}))}];
const catalog=[{id:"c0-0",regionId:"ohio",region:7,reward:120,xp:40,objective:{requirements:[{kind:"sighting",count:1,where:{site:1}}]}}];
const original=migrateCampaignSave({version:2,credits:3000,freeHunt:{credits:50,xp:7,gear:[{}]}},defs);
const session=beginContract(original,defs,catalog,"ohio","c0-0","session");
const done=recordContractEvent(session,{id:"sight",sessionId:"session",region:7,kind:"sighting",site:1,animalId:"buck"});
test("receipt and canonical field payment are atomic, immutable and once only",()=>{
 const r=settleContractReward(original,defs,catalog,{...done,reward:999999});
 assert.equal(r.save.freeHunt.credits,170);assert.equal(r.save.freeHunt.xp,47);
 assert.equal(r.save.credits,3000);assert.equal(r.save.freeHunt.gear,original.freeHunt.gear);
 assert.deepEqual(r.save.v4Campaign.receipts.ohio.contracts,["c0-0"]);
 assert.equal(original.freeHunt.credits,50);
 assert.equal(settleContractReward(r.save,defs,catalog,done),null);
});
test("incomplete objectives and overflow do not alter either wallet",()=>{
 assert.equal(settleContractReward(original,defs,catalog,session),null);
 const tooRich={...original,freeHunt:{...original.freeHunt,credits:Number.MAX_SAFE_INTEGER}};
 assert.equal(settleContractReward(tooRich,defs,catalog,done),null);
 assert.equal(tooRich.freeHunt.credits,Number.MAX_SAFE_INTEGER);
});

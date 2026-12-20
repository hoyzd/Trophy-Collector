import test from "node:test";
import assert from "node:assert/strict";
import {startContractController} from "../src/v4ContractController.js";
import {migrateCampaignSave} from "../src/v4CampaignSave.js";
function fixture(){
 const definitions=[{id:"ohio",gates:Array.from({length:5},(_,i)=>({contracts:Array.from({length:8},(_,j)=>"c"+i+"-"+j),trophy:"t"+i}))}];
 const catalog=[{id:"c0-0",regionId:"ohio",region:7,reward:100,xp:20,objective:{protect:["Whitetail"],requirements:[{kind:"sighting",count:2,distinctBy:"animalId",where:{species:"Whitetail",site:1}}]}}];
 let save=migrateCampaignSave({version:2,freeHunt:{credits:20,xp:0}},definitions),accept=true;
 const ctl=startContractController({getSave:()=>save,publish:(next,before)=>{if(!accept||before!==save)return false;save=next;return true},definitions,catalog,regionId:"ohio",contractId:"c0-0",sessionId:"s"});
 const sight=(animalId,id=animalId)=>({id,animalId,kind:"sighting",region:7,site:1,sessionId:"s",species:"Whitetail"});
 return {ctl,sight,get:()=>save,accept:v=>accept=v,earn:n=>{save={...save,freeHunt:{...save.freeHunt,credits:save.freeHunt.credits+n}}}};
}
test("protected harvest is not silently discarded by a sighting filter",()=>{
 const f=fixture();f.ctl.submit(f.sight("one"));
 assert.equal(f.ctl.submit({...f.sight("shot"),kind:"harvest"}).failed,true);
 assert.equal(f.ctl.status(),"failed");assert.equal(f.ctl.submit(f.sight("two")),null);assert.equal(f.get().freeHunt.credits,20);
});
test("different animals count, foreign events and repeated identity do not",()=>{
 const f=fixture();assert.equal(f.ctl.submit({...f.sight("one"),sessionId:"old"}),null);
 assert.equal(f.ctl.submit(f.sight("one")).requirements[0].completed,1);
 assert.equal(f.ctl.submit(f.sight("one","second-look")).complete,false);
 assert.equal(f.ctl.submit(f.sight("two")).complete,true);
 assert.equal(f.get().freeHunt.credits,120);assert.equal(f.ctl.submit(f.sight("three")),null);
});
test("failed publication can retry with the latest wallet without doubling payment",()=>{
 const f=fixture();f.ctl.submit(f.sight("one"));f.accept(false);
 assert.equal(f.ctl.submit(f.sight("two")).pending,true);assert.equal(f.get().freeHunt.credits,20);
 f.earn(50);f.accept(true);assert.equal(f.ctl.retry().complete,true);
 assert.equal(f.get().freeHunt.credits,170);assert.equal(f.ctl.retry(),null);
});

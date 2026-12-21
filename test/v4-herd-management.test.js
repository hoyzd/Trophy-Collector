import {confirmAdult} from "./tag-fixture.js";
import test from "node:test";
import assert from "node:assert/strict";
import {whitetailManagement} from "../src/v4HerdManagement.js";
const identity="a".repeat(32);
const sample=(season,ageYears,grossInches,overrides={})=>({identity,species:"Whitetail",sex:"Male",stage:"Hard",measured:true,season,ageYears,grossInches,...overrides});
test("young deer are not classified as low development from a small rack",()=>{
 assert.equal(whitetailManagement([sample(0,.5,0)]).kind,"young");
 assert.equal(whitetailManagement([sample(0,2,65),sample(1,3,70)]).kind,"grow");
});
test("management review requires two consecutive comparable mature observations",()=>{
 assert.equal(whitetailManagement([sample(0,4.5,90),sample(1,5.5,100)]).kind,"management-review");
 assert.equal(whitetailManagement([sample(0,4.5,90),sample(2,6.5,100)]).kind,"observe");
 assert.equal(whitetailManagement([sample(0,4.5,90),sample(1,5.5,100,{measured:false})]).kind,"observe");
 assert.equal(whitetailManagement([sample(0,4.5,90),sample(1,5.5,100,{stage:"Velvet"})]).kind,"observe");
});
test("mature trophy and herd guidance remain optional and read only",()=>{
 const a=[sample(0,6.5,155)],before=JSON.stringify(a);
 assert.equal(whitetailManagement(a).kind,"mature-trophy");
 assert.equal(JSON.stringify(a),before);
 assert.equal(whitetailManagement([sample(0,5,0,{sex:"Female"})]).kind,"herd");
 assert.equal(whitetailManagement([sample(0,5,90),sample(1,6,100,{identity:"b".repeat(32)})]),null);
});

import {study,stewardship,validStudies} from "../src/v4HerdManagement.js";
import {fresh,restore,regions} from "../src/game.js";
import {habitat,express} from "../src/population.js";
import {deploy,harvest,plan} from "../src/free.js";
test("only consecutive mature, hard and conservatively low field estimates qualify",()=>{
 const a={born:-90,seed:identity,sex:"Male"};
 const look={stage:"Hard",age:[5,7],rack:[60,105]};
 assert.ok(study(a,9,look));
 assert.equal(stewardship(a,9).bonus,0);
 assert.ok(!study(a,10,look));
 study(a,15,{...look,stage:"Velvet"});
 assert.equal(stewardship(a,15).bonus,0);
 study(a,21,{...look,rack:[60,120]});
 assert.equal(stewardship(a,21).bonus,0);
 study(a,21,look);
 assert.equal(stewardship(a,21).bonus,260);
 assert.equal(stewardship(a,24).bonus,0);
 for(let tick=24;tick<90;tick+=3)study(a,tick,look);
 assert.equal(a.studies.length,12);
 assert.ok(validStudies(a,90));
 a.studies[0].age=[8,4];
 assert.ok(!validStudies(a,90));
});
test("optional doe survey credit requires accepted matching recovery and pays once after reload",()=>{
 const s=fresh(),w=habitat(s.freeHunt,7,regions[7],"7".repeat(32));
 const a=w.regions[7].Whitetail[1];
 a.born=-70;
 study(a,9,{age:[5,8],stage:"None"});
 a.orderTick=9;
 const settle=accept=>{
   const saved=restore(JSON.stringify(s)),wallet=saved.freeHunt,world=wallet.wildlife;
   const record=world.regions[7].Whitetail[1];
   if(!accept)delete record.orderTick;
   const h=plan(saved,"ohio",[],0);
   assert.ok(deploy(wallet,h));
   const spec=h.species[0],hit={spec,record,genes:express(world,spec,record),zones:["Lungs"]};
   confirmAdult(wallet,hit);
   const result=harvest(wallet,h,hit,37);
   assert.ok(!harvest(wallet,h,{...hit,paid:false},37));
   assert.equal(wallet.credits,result.reward);
   assert.deepEqual(restore(JSON.stringify(saved)),saved);
   return result;
 };
 const normal=settle(false),bonus=settle(true);
 assert.equal(bonus.reward-normal.reward,120);
 assert.equal(bonus.stewardship,120);
});

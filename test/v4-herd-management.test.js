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

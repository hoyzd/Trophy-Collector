import test from "node:test";
import assert from "node:assert/strict";
import {fresh,rifles,buy} from "../src/game.js";
import {equipmentClassModels,equipmentClasses,equipmentClassCatalog} from "../src/v4EquipmentReadiness.js";
test("explicit class identity covers each registered model without inventing missing classes",()=>{
 assert.deepEqual(equipmentClassModels("lever-action"),[5,13]);assert.deepEqual(equipmentClassModels("bow"),[9,11,12]);
 assert.deepEqual(equipmentClassModels("double-rifle"),[14]);assert.deepEqual(equipmentClasses("13"),[]);
 assert.ok(rifles.every((_,i)=>equipmentClasses(i).length));
 const copy=equipmentClassCatalog();copy.bow.length=0;assert.equal(equipmentClassModels("bow").length,3);
});
import {equipmentOffer} from "../src/v4EquipmentReadiness.js";
test("wallet offers distinguish locked, owned, credits purchase and optional collectible",()=>{
 const a=fresh().freeHunt,before=JSON.stringify(a);
 assert.equal(equipmentOffer(a,0).status,"owned");assert.equal(equipmentOffer(a,5).status,"collectible");
 assert.equal(equipmentOffer(a,13).status,"xp-required");assert.equal(equipmentOffer(a,99),null);
 assert.equal(equipmentOffer(fresh(),0),null);assert.equal(JSON.stringify(a),before);
 a.xp=1000;assert.equal(equipmentOffer(a,13).status,"credits-required");a.credits=1950;
 assert.equal(equipmentOffer(a,13).status,"available");
});
import {equipmentFieldEligible,equipmentClassOffers} from "../src/v4EquipmentReadiness.js";
test("owned bows do not silently clear regional campaign gates",()=>{
 const a=fresh().freeHunt;a.credits=5000;a.xp=1000;assert.ok(buy(a,9));
 assert.equal(equipmentFieldEligible(9,7),true);assert.equal(equipmentFieldEligible(9,7,{story:true}),false);
 assert.equal(equipmentFieldEligible(9,6),false);assert.equal(equipmentFieldEligible(0,-1),false);
 assert.ok(equipmentClassOffers(a,"bow",7,{story:true}).every(o=>!o.fieldEligible));
});
import {reviewedClassModels,contractEquipmentStatus} from "../src/v4EquipmentReadiness.js";
test("contract status accepts no inferred substitute or duplicate review",()=>{
 const a=fresh().freeHunt;
 assert.deepEqual(reviewedClassModels("lever-action",7,[5,13]),[5,13]);
 assert.deepEqual(reviewedClassModels("lever-action",7,[0]),[]);
 assert.deepEqual(reviewedClassModels("lever-action",7,[13,13]),[]);
 assert.deepEqual(reviewedClassModels("bow",7,[9]),[]);
 assert.equal(contractEquipmentStatus(a,"rifle",7,[0]).status,"owned");
 assert.equal(contractEquipmentStatus(a,"lever-action",7,[13]).status,"blocked");
});
import {campaignEquipmentKinds,equipmentCoverage} from "../src/v4EquipmentReadiness.js";
test("coverage includes every mandatory class without promoting any unreviewed hunt",()=>{
 const a=fresh().freeHunt,rows=equipmentCoverage(a,7,{rifle:[0]});
 assert.equal(rows.length,17);assert.equal(new Set(campaignEquipmentKinds).size,17);
 assert.equal(rows.find(x=>x.kind==="rifle").status,"owned");
 assert.deepEqual(rows.find(x=>x.kind==="muzzleloader").registered,[15,39,40]);
 assert.equal(rows.find(x=>x.kind==="bow").status,"unreviewed");
});

test("double-rifle equipment identity is independent of region approval",()=>{const a=fresh().freeHunt;a.xp=4000;a.credits=5000;assert.equal(contractEquipmentStatus(a,"double-rifle",7,[14]).status,"available");assert.equal(contractEquipmentStatus(a,"double-rifle",7,[]).status,"unreviewed");assert.deepEqual(reviewedClassModels("double-rifle",7,[7]),[]);});

test("an expansion slot is not reported as an available ordinary Free Hunt destination",()=>{assert.equal(equipmentFieldEligible(14,19),false);assert.equal(equipmentFieldEligible(14,19,{story:true}),true);assert.equal(equipmentFieldEligible(14,20,{story:true}),false);});

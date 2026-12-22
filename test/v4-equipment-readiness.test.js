import test from "node:test";
import assert from "node:assert/strict";
import {fresh,rifles,buy} from "../src/game.js";
import {equipmentClassModels,equipmentClasses,equipmentClassCatalog} from "../src/v4EquipmentReadiness.js";
test("explicit class identity covers each registered model without inventing missing classes",()=>{
 assert.deepEqual(equipmentClassModels("lever-action"),[5,13]);assert.deepEqual(equipmentClassModels("bow"),[9,11,12]);
 assert.deepEqual(equipmentClassModels("double-rifle"),[]);assert.deepEqual(equipmentClasses("13"),[]);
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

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

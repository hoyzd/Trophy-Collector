import test from "node:test";
import assert from "node:assert/strict";
import {createRarityReceipt,validRarityReceipt,rarityDisplay} from "../src/v4RarityReceipt.js";
const report={genes:{seed:"buck",tier:4,score:200}},measurement={identity:"buck",species:"Whitetail",method:"geometry-raw-v1",cohort:"mature",value:105};
const calibration={species:"Whitetail",method:"geometry-raw-v1",cohort:"mature",thresholds:[10,20,40,60,80,100],recordFloor:110,recordSource:"fixture"};
test("natural rarity snapshots keep the old report and calibrated method unchanged",()=>{
 const r=createRarityReceipt({report,measurement,calibration,calibrationId:"cal-1"});
 assert.equal(r.tier,5);assert.equal(report.genes.tier,4);
 const saved={...report,v4Rarity:r};assert.equal(rarityDisplay(saved).name,"Mythical");
 assert.equal(validRarityReceipt(JSON.parse(JSON.stringify(r)),saved),true);
 assert.equal(createRarityReceipt({report:saved,measurement,calibration,calibrationId:"cal-2"}),null);
});
test("named bosses and mismatched identities cannot receive natural rarity credit",()=>{
 for(const change of [{legend:"white"},{namedIdentity:"survivor"}])
   assert.equal(createRarityReceipt({report:{...report,...change},measurement,calibration,calibrationId:"cal-1"}),null);
 assert.equal(createRarityReceipt({report,measurement:{...measurement,identity:"other"},calibration,calibrationId:"cal-1"}),null);
 const r=createRarityReceipt({report,measurement:{...measurement,value:115},calibration,calibrationId:"cal-1"});
 assert.equal(r.tier,6);assert.equal(validRarityReceipt({...r,recordSource:undefined},report),false);
});

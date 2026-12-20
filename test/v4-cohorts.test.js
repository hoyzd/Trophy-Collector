import test from "node:test";
import assert from "node:assert/strict";
import {maturityCohort} from "../src/v4Cohorts.js";
const genes={age:5,sex:"Male",feature:"Antler",stage:"Hard",form:"Typical"};
test("young or seasonal sheds are excluded from mature rarity cohorts",()=>{
 assert.equal(maturityCohort("Whitetail",{...genes,age:1}),null);
 assert.equal(maturityCohort("Whitetail",{...genes,stage:"Velvet"}),null);
 assert.equal(maturityCohort("Whitetail",{...genes,stage:"Shed"}),null);
});
test("form, species identity, subspecies and generation stay separate",()=>{
 const a=maturityCohort("Whitetail",genes,{subspecies:"standard"});
 const b=maturityCohort("Whitetail",{...genes,form:"Non-typical"},{subspecies:"standard"});
 assert.equal(a.key===b.key,false);
 assert.equal(a.key===maturityCohort("Whitetail",genes,{subspecies:"standard",generatorVersion:1}).key,false);
 assert.equal(maturityCohort("Moose",{...genes,age:2}),null);
});

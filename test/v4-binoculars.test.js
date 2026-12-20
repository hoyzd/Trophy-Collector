import test from "node:test";
import assert from "node:assert/strict";
import {binocularProfile} from "../src/v4Binoculars.js";
const animal={identity:"buck",species:"Whitetail",sex:"Male",age:5,storedWeightKg:90,surface:{coat:"Natural"},marks:["scar"],metrics:{length:54,spread:49,points:10}};
const observation={identified:true,distanceM:70,seconds:1,optics:1,visibility:1,visible:["sex","age","weight","length","points","distance"]};
test("same animal and observation produce identical estimates",()=>{
 const a=binocularProfile(animal,observation),b=binocularProfile(animal,observation);
 assert.deepEqual(a,b);assert.equal(a.sex,"Male");
 assert.equal(a.coat,undefined);assert.equal(a.marks,undefined);
 assert.equal(a.spreadCm,undefined);assert.equal(a.age,undefined);
});
test("longer glassing narrows uncertainty and preserves plausible bounds",()=>{
 const a=binocularProfile(animal,observation),b=binocularProfile(animal,{...observation,seconds:5});
 assert.equal(b.weightKg.high-b.weightKg.low<=a.weightKg.high-a.weightKg.low,true);
 assert.equal(b.weightKg.low<=90&&b.weightKg.high>=90,true);
 assert.equal(b.points.low<=10&&b.points.high>=10,true);
 assert.deepEqual(binocularProfile(animal,{...observation,rangefinder:true}).distanceM,{low:70,high:70});
});
test("missing, hidden or unidentified traits are not fabricated",()=>{
 assert.equal(binocularProfile(animal,{...observation,identified:false}),null);
 const p=binocularProfile({...animal,metrics:null,age:null},observation);
 assert.equal(p.ageYears,undefined);assert.equal(p.points,undefined);
});

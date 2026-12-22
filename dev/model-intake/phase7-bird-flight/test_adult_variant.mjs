import test from "node:test";
import assert from "node:assert/strict";
import {genome} from "../../../src/dna.js";
import {reviewAdultFlightVariant} from "./adult_variant.mjs";
const seed="ab".repeat(16),dna=genome(seed);
const i=(sex,months)=>({seed,dna,sex,months,condition:1});
test("candidate adult mallard review selects distinct correct-sex models",()=>{
 const female=reviewAdultFlightVariant("mallard-duck",i("Female",12));
 const male=reviewAdultFlightVariant("mallard-duck",i("Male",12));
 assert.equal(female.id,"mallard-hen");assert.equal(male.id,"mallard-drake");
 assert.notEqual(male.path,female.path);assert.equal(male.identity,seed);
 assert.equal(female.dna,dna);assert.equal(female.forward,"+Z");
 assert.deepEqual(male,reviewAdultFlightVariant("mallard-duck",i("Male",12)));
 assert.ok(female.scale.every(Number.isFinite));
 assert.equal(female.releaseReady,false);assert.equal(female.pigmentVerified,false);
 assert.equal(female.trophyScore,null);assert.equal(female.rarity,null);
});
test("juvenile, invalid and unrelated animals have no adult stand-in",()=>{
 for(const sex of ["Male","Female"])for(const species of ["mallard-duck","canada-goose"]){
  assert.equal(reviewAdultFlightVariant(species,i(sex,0)),null);
  assert.equal(reviewAdultFlightVariant(species,{...i(sex,36),dna:"missing"}),null);
 }
 assert.equal(reviewAdultFlightVariant("wild-turkey",i("Female",36)),null);
 assert.equal(reviewAdultFlightVariant("mallard-duck",{}),null);
 assert.equal(reviewAdultFlightVariant("canada-goose",i("Male",24)).id,"canada-goose");
});

test("winter male rock ptarmigan is never an all-season, female, or immature substitute",()=>{
 for(const m of [11,0,1])assert.equal(reviewAdultFlightVariant("rock-ptarmigan",i("Male",12),m).id,"rock-ptarmigan");
 for(const m of [2,3,4,5,6,7,8,9,10,-1,12,undefined])assert.equal(reviewAdultFlightVariant("rock-ptarmigan",i("Male",12),m),null);
 assert.equal(reviewAdultFlightVariant("rock-ptarmigan",i("Female",12),0),null);
 assert.equal(reviewAdultFlightVariant("rock-ptarmigan",i("Male",4),0),null);
});

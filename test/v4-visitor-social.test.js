import test from "node:test";
import assert from "node:assert/strict";
import {visitorCompanions,claimCompanion} from "../src/population.js";
import {visitorHabitat,companionEntry} from "../src/v4Habitat.js";
import {visitorDecision} from "../src/v4WildlifeFoundation.js";
const seed=n=>String(n).padStart(32,"0");
const resident=(n,born,sex,herd=0,parents=[])=>({seed:seed(n),born,sex,herd,parents,seen:-1});
test("groups use existing family and herd identities without marking them seen early",()=>{
 const mom=resident(1,0,"Female"),young=resident(2,39,"Male",0,[mom.seed,seed(9)]),peer=resident(3,2,"Female"),other=resident(4,0,"Female",1);
 const spec={name:"Elk",type:"deer"},w={seconds:1200,regions:{6:{Elk:[mom,young,peer,other]}}},active=new Set([mom.seed]);
 assert.deepEqual(visitorCompanions(w,6,spec,mom,active,2,()=>0),[young,peer]);
 assert.equal(young.seen,-1);assert.equal(claimCompanion(w,6,spec,young,active),true);
 assert.equal(claimCompanion(w,6,spec,young,active),false);
 assert.deepEqual(visitorCompanions(w,6,spec,mom,new Set([mom.seed,peer.seed]),2,()=>0),[]);
});
test("existing bachelor groups are seasonal, solitary species remain solitary",()=>{
 const a=resident(1,0,"Male"),b=resident(2,0,"Male"),doe=resident(3,0,"Female"),w={seconds:1200,regions:{6:{Elk:[a,b,doe],Okapi:[a,b]}}};
 const elk={name:"Elk",type:"deer"};
 assert.deepEqual(visitorCompanions(w,6,elk,a,new Set(),2,()=>0),[b]);
 assert.deepEqual(visitorCompanions(w,6,elk,a,new Set([b.seed]),2,()=>0),[]);
 w.seconds=30*45;
 assert.deepEqual(visitorCompanions(w,6,elk,a,new Set(),2,()=>0),[]);
 assert.deepEqual(visitorCompanions(w,6,{name:"Okapi",type:"horse"},a,new Set(),2,()=>0),[]);
});
test("companion placements respect physical bounds and unavailable space",()=>{
 const p=visitorHabitat(5),leader={x:p.half,z:-p.far};
 const entry=companionEntry(p,leader,()=>true);
 assert.ok(entry&&Math.abs(entry.x)<=p.half&&entry.z>=-p.far&&entry.z<=-10);
 assert.equal(companionEntry(p,leader,()=>false),null);
});
test("sheltered resting and drinking last for sustained intervals",()=>{
 const base={seed:"a".repeat(32),type:"deer",position:{x:0,z:-16},at:100,lastMeal:99,lastDrink:99,lastRest:0,obstacles:[{x:2,z:-16,r:.3,tree:true}]};
 const rest=visitorDecision(base);assert.equal(rest.mode,"rest");assert.ok(rest.duration>=14);
 const drink=visitorDecision({...base,lastDrink:0,water:()=>true});assert.equal(drink.mode,"drink");assert.ok(drink.duration>=6);
});

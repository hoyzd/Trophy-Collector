import test from "node:test";
import assert from "node:assert/strict";
import {fieldSubject,fieldVisibility,createFieldProfileObserver,formatFieldProfile} from "../src/v4FieldProfile.js";
const actor={spec:{name:"Whitetail"},genes:{seed:"a",sex:"Male",age:5,kg:90,coat:"Natural",feature:"Antler",metrics:{points:10,length:54,spread:48}}};
const context={clear:true,distanceM:45,optics:12,weather:"Clear",hour:12,site:0,bodyVisible:true,trophyVisible:true};
test("scan adapter reads existing geometry measurements, not new genes or score",()=>{
 const s=fieldSubject(actor);assert.equal(s.metrics,actor.genes.metrics);assert.equal(s.identity,"a");
 assert.equal(s.score,undefined);assert.equal(fieldSubject({...actor,mode:"down"}),null);
});
test("continuous clear observation is required and target or site change resets focus",()=>{
 const o=createFieldProfileObserver();assert.equal(o.observe(actor,context,0).searching,true);
 o.observe(actor,context,.3);
 assert.equal(o.observe(actor,context,.6).searching,undefined);
 assert.equal(o.observe(actor,{...context,site:1},.7).searching,true);
 assert.equal(o.observe(actor,{...context,clear:false},.9),null);
 assert.equal(o.observe(actor,context,1).searching,true);
});
test("weather, range and visible feature flags constrain the displayed information",()=>{
 assert.equal(fieldVisibility({...context,weather:"Mist"})<fieldVisibility(context),true);
 const o=createFieldProfileObserver();const c={...context,trophyVisible:false};
 o.observe(actor,c,0);o.observe(actor,c,.3);const p=o.observe(actor,c,.6);
 assert.equal(p.points,undefined);assert.equal(p.lengthCm,undefined);
 assert.equal(formatFieldProfile(p).includes("Whitetail"),true);
 assert.equal(formatFieldProfile(p).includes("lb"),true);
 assert.equal(formatFieldProfile(p).includes("score"),false);
});

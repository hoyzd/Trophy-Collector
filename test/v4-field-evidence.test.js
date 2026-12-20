import test from "node:test";
import assert from "node:assert/strict";
import {createFieldEvidence} from "../src/v4FieldEvidence.js";
function fixture(){
 const world={seconds:100,farm:{site:1},sheds:[]},account={harvests:[]},events=[];
 const sky={hour:8,weather:"Mist"};
 const actor={record:{seed:"buck"},genes:{seed:"buck",age:5,sex:"Male",metrics:{points:10}},spec:{name:"Whitetail"},mode:"watch"};
 const field=createFieldEvidence({world,account,region:7,sessionId:"s",species:[actor.spec],readConditions:()=>sky,emit:e=>{events.push(e);return e}});
 const glass=(time,distance=100)=>field.observe(actor,distance,time,true);
 return {world,account,events,sky,actor,field,glass};
}
test("real sustained observation supplies authenticated weather and game time",()=>{
 const x=fixture();
 assert.equal(x.glass(0),null);assert.equal(x.glass(.35),null);
 assert.equal(x.glass(.7).weather,"Mist");assert.equal(x.events[0].hour,8);
 assert.equal(x.events[0].points,10);assert.equal(x.events[0].distanceM,100);
 assert.equal(x.glass(.8),null);
});
test("interruption, changed site, mismatched resident and blocked ray reset identification",()=>{
 const x=fixture();x.glass(0);x.glass(.3);x.world.farm.site=2;
 assert.equal(x.glass(.6),null);assert.equal(x.glass(.9),null);
 assert.equal(x.glass(1.3).site,2);
 x.field.observe(x.actor,100,1.4,false);assert.equal(x.glass(1.5),null);
 x.actor.record.seed="other";assert.equal(x.glass(1.8),null);
 assert.equal(x.events.length,1);
});
test("only stored natural recoveries supply contract proof",()=>{
 const x=fixture(),r={id:0,c:7,site:1,genes:{seed:"buck",sex:"Male"},zones:["Heart"],distance:20,gun:0};
 assert.equal(x.field.recover(r),null);x.account.harvests.push(r);
 assert.equal(x.field.recover(r).animalId,"buck");assert.equal(x.field.recover(r),null);
 const boss={...r,legend:"named",genes:{seed:"boss"}};x.account.harvests.push(boss);
 assert.equal(x.field.recover(boss),null);
});
test("shed and track events require the exact active viewpoint",()=>{
 const x=fixture(),item={genes:{seed:"buck"},species:"Whitetail",side:-1,season:1,c:7,site:1};
 assert.equal(x.field.shed(item),null);x.world.sheds.push({...item,date:1});
 assert.equal(x.field.shed(item).evidenceId,"shed/buck/1/-1");
 assert.equal(x.field.trackReader.submit({id:"track/one",kind:"track",site:2,region:7,sessionId:"s"}),null);
 assert.equal(x.field.trackReader.submit({id:"track/two",kind:"track",site:1,region:7,sessionId:"s"}).weather,"Mist");
});

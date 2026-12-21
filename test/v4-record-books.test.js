import test from "node:test";
import assert from "node:assert/strict";
import {speciesRecords,regionalRecords,collectionBook,trophyTraits,hallOfFame,antlerHistory} from "../src/v4RecordBooks.js";
const seed=n=>n.toString(16).padStart(32,"0");
const e=(n,species="Whitetail",patch={},r={})=>({key:"f"+n,spec:{name:species},g:{seed:seed(n),age:5,kg:100,score:140,tier:2,coat:"Natural",feature:"Antler",form:"Typical",farmRack:2,year:4,metrics:{spread:40,points:8,segments:[]},...patch},r:{c:7,date:n,...r},mode:"Free Hunt"});
test("species records separate trophy units and typical categories and exclude legends",()=>{
 const a=e(1),b=e(2,"Whitetail",{score:300,form:"Non-typical"}),c=e(3,"Whitetail",{score:500,farmRack:undefined}),legend=e(4,"Whitetail",{kg:900},{legend:true});
 const rows=speciesRecords([a,b,c,legend]).get("Whitetail");
 assert.equal(rows.get("Typical score · inches").entry.key,"f1");assert.equal(rows.get("Non-typical score · inches").value,300);assert.equal(rows.get("Typical score · points").value,500);assert.equal(rows.get("Weight").value,100);
});
test("regional records cannot mix species or regions and keep deterministic ties",()=>{
 const a=e(1),b=e(2,"Whitetail",{kg:200},{c:6}),c=e(3,"Elk",{kg:600});
 const rows=regionalRecords([c,b,a],x=>x.r.c);assert.equal(rows.size,3);assert.equal(rows.get("7/Whitetail").get("Weight").value,100);assert.equal(rows.get("6/Whitetail").get("Weight").value,200);
});
test("collection entries only use actual eligible trophies and physical traits",()=>{
 const a=e(1,"Whitetail",{coat:"Albino",form:"Non-typical",metrics:{segments:[[1,"Drop",4,false],[-1,"Tine",3,true]]}});
 const row=collectionBook([a,a,e(2,"Whitetail",{}, {legend:true})],[{name:"Whitetail"},{name:"Elk"}]);
 assert.equal(row[0].harvests,1);assert.deepEqual(row[0].coats,["Albino"]);assert.deepEqual(trophyTraits(a),["Albino","Broken antler","Drop tine","Non-typical"]);assert.equal(row[1].harvests,0);
});
test("hall of fame is bounded and distinct; no legend or mixed-unit score ranking",()=>{
 const all=Array.from({length:15},(_,i)=>e(i+1));all.push(all[0],e(99,"Elk",{tier:4},{legend:true}),e(100,"Elk",{tier:4,score:1}));
 const hall=hallOfFame(all);assert.equal(hall.length,10);assert.equal(hall[0].key,"f100");assert.equal(new Set(hall.map(x=>x.g.seed)).size,10);
});
test("antler history uses same animal recorded sheds only, never future or another deer",()=>{
 const target=e(1),shed=(n,side,year,identity=seed(1))=>e(n,"Whitetail",{seed:identity,age:3},{side,season:year,score:52});
 const rows=antlerHistory(target,[shed(2,-1,2),shed(3,1,2),shed(4,-1,2),shed(5,1,5),shed(6,1,1,seed(9))]);
 assert.equal(rows.length,2);assert.equal(rows[0].sides.length,2);assert.equal(rows[0].source,"Collected sheds");assert.equal(rows[1].source,"Recovered trophy");assert.equal(rows[1].score,140);
});

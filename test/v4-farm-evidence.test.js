import test from "node:test";
import assert from "node:assert/strict";
import {archiveRelative,validFarmPedigree,pedigreeLimit,familyOf,cameraActivity,farmCensus,beginFarmYear,recordFarmEvent,validFarmReports,farmReportView} from "../src/v4FarmEvidence.js";
const key=n=>n.toString(16).padStart(32,"0");
const a=(n,sex,born,parents=[])=>({seed:key(n),sex,born,parents});
test("actual parents, half siblings, offspring and unresolved references",()=>{
 const herd=[a(1,"Female",-40),a(3,"Male",2,[key(1),key(2)]),a(4,"Female",3,[key(1),key(2)]),a(5,"Female",4,[key(1),key(9)]),a(6,"Male",10,[key(3),key(8)])];
 const tree=familyOf(herd,{},key(3),12);
 assert.equal(tree.parents[0].status,"resident");assert.equal(tree.parents[1].status,"unknown");
 assert.deepEqual(tree.siblings.map(x=>x.sharedParents),[2,1]);assert.deepEqual(tree.offspring.map(x=>x.seed),[key(6)]);
 assert.equal(familyOf(herd,{},key(90),12),null);
});
test("bounded archived relatives survive reload and retain referenced parents",()=>{
 const w={},mother=a(1,"Female",-40),herd=[a(2,"Male",1,[key(1),key(9)])];
 assert.equal(archiveRelative(w,mother,"harvested",2,herd),true);assert.equal(archiveRelative(w,mother,"departed",3,herd),false);
 for(let n=10;n<10+pedigreeLimit+2;n++)archiveRelative(w,a(n,"Male",-30),"departed",3,herd);
 const h=JSON.parse(JSON.stringify(w.farmPedigree));
 assert.equal(Object.keys(h).length,pedigreeLimit);assert.equal(validFarmPedigree(h,herd,3),true);assert.equal(validFarmPedigree(h,[mother,...herd],3),false);
 assert.equal(familyOf(herd,h,key(2),3).parents[0].status,"harvested");
});
test("camera activity uses unique retained visits in time window",()=>{
 const v=(site,tick,at)=>({site,tick,at,entered:at-1});
 const history={[key(1)]:{visits:[v(0,1,3),v(0,12,20),v(0,12,20),v(1,13,21),v(2,14,22)]},[key(2)]:{visits:[v(0,13,23)]}};
 assert.deepEqual(cameraActivity(history,3,13,2),[{site:0,visits:2,individuals:2,latest:23},{site:1,visits:1,individuals:1,latest:21},{site:2,visits:0,individuals:0,latest:null}]);
});
test("census counts sex, age and held recoveries without mutation",()=>{
 const herd=[a(1,"Female",3),a(2,"Male",-20),{...a(3,"Male",-50),injury:{pendingTag:{}}}],before=JSON.stringify(herd);
 assert.deepEqual(farmCensus(herd,10),{total:3,male:2,female:1,young:1,developing:1,mature:1,pending:1});
 assert.equal(JSON.stringify(herd),before);assert.equal(farmCensus([...herd,herd[0]],10),null);
});
test("annual ledger records actual events and partial first year, bounded across years",()=>{
 const w={},herd=[a(1,"Female",-30),a(2,"Male",-40)];
 assert.equal(validFarmReports(undefined,9),true);beginFarmYear(w,9,herd);
 recordFarmEvent(w,9,herd,"harvests");herd.pop();recordFarmEvent(w,10,herd,"births");herd.push(a(3,"Male",10));
 beginFarmYear(w,12,herd);recordFarmEvent(w,12,herd,"arrivals");herd.push(a(4,"Male",-20));recordFarmEvent(w,13,herd,"departures");herd.shift();
 const rows=JSON.parse(JSON.stringify(w.farmReports)),view=farmReportView(rows,herd,13);
 assert.equal(validFarmReports(rows,13),true);assert.equal(view[0].balanced,true);assert.equal(view[1].partial,true);assert.equal(view[1].harvests,1);assert.equal(view[1].births,1);assert.equal(view[1].balanced,true);
 assert.equal(farmReportView(rows,[],13)[0].balanced,false);assert.equal(validFarmReports(rows,11),false);
 for(let t=24;t<=180;t+=12)beginFarmYear(w,t,herd);
 assert.equal(w.farmReports.length,12);assert.equal(validFarmReports(w.farmReports,180),true);
});

test("clock jumps preserve earlier reports but label missing year boundaries",()=>{
 const w={},herd=[a(1,"Female",-40)];beginFarmYear(w,9,herd);beginFarmYear(w,17,herd);
 assert.equal(validFarmReports(w.farmReports,17),true);const view=farmReportView(w.farmReports,herd,17);
 assert.equal(view[0].partial,true);assert.equal(view[1].partial,true);assert.equal(view[1].balanced,false);
 beginFarmYear(w,48,herd);assert.equal(validFarmReports(w.farmReports,48),true);
});

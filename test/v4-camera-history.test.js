import test from "node:test";
import assert from "node:assert/strict";
import {recordCameraVisit,validCameraHistory,cameraHistoryEntries,cameraAge,cameraVisitLimit,cameraHistoryLimit} from "../src/v4CameraHistory.js";
const seed=n=>n.toString(16).padStart(32,"0");
const animal=(n=1)=>({seed:seed(n),sex:"Male",born:-24});
const farm=()=>({plots:Array.from({length:6},()=>({camera:true,log:[]}))});
test("legacy save is valid without generating historical evidence",()=>{
  const f=farm();assert.equal(validCameraHistory(f.cameraHistory,100,3,6),true);
  assert.deepEqual(cameraHistoryEntries(f),[]);assert.equal(f.cameraHistory,undefined);
});
test("deduplicates one exposure even if a camera ring has forgotten it",()=>{
  const f=farm(),a=animal();assert.equal(recordCameraVisit(f,a,2,100,90,3),true);
  assert.equal(recordCameraVisit(f,a,2,110,90,3),false);
  assert.equal(recordCameraVisit(f,a,1,120,115,4),true);
  assert.equal(cameraHistoryEntries(f)[0].visits.length,2);
});
test("ages and dates are captured, not regenerated from current residents",()=>{
  const f=farm(),a=animal();recordCameraVisit(f,a,0,100,90,3);
  recordCameraVisit(f,a,1,500,490,15);
  const copy=JSON.parse(JSON.stringify(f));
  assert.ok(validCameraHistory(copy.cameraHistory,500,15,6));
  const list=cameraHistoryEntries(copy);assert.deepEqual(list[0].visits.map(v=>v.ageMonths),[39,27]);
  assert.equal(cameraAge(39),"3 yr 3 mo");list[0].visits[0].ageMonths=0;
  assert.equal(cameraHistoryEntries(copy)[0].visits[0].ageMonths,39);
});
test("keeps first and recent exposures within a per-deer bound",()=>{
  const f=farm(),a=animal();for(let i=0;i<40;i++)recordCameraVisit(f,a,i%6,100+i*30,90+i*30,3+i);
  const events=cameraHistoryEntries(f)[0].visits;assert.equal(events.length,cameraVisitLimit);
  assert.equal(events.at(-1).at,100);assert.equal(events[0].at,1270);
  assert.ok(validCameraHistory(f.cameraHistory,1270,42,6));
});
test("archive is bounded and preserves watched identity under eviction",()=>{
  const f=farm();f.watch=seed(1);
  for(let i=1;i<=cameraHistoryLimit+10;i++)recordCameraVisit(f,animal(i),0,i,i,0);
  assert.equal(Object.keys(f.cameraHistory).length,cameraHistoryLimit);
  assert.ok(f.cameraHistory[seed(1)]);assert.equal(f.cameraHistory[seed(2)],undefined);
  assert.ok(validCameraHistory(f.cameraHistory,1000,0,6));
});
test("rejects future, malformed, duplicate and inconsistent birth records",()=>{
  const f=farm();recordCameraVisit(f,animal(),0,100,90,3);
  assert.equal(recordCameraVisit(f,animal(),7,101,100,3),false);
  assert.equal(recordCameraVisit(f,{...animal(),born:-25},1,110,100,3),false);
  assert.equal(validCameraHistory(f.cameraHistory,99,3,6),false);
  assert.equal(validCameraHistory(f.cameraHistory,100,2,6),false);
  f.cameraHistory[seed(1)].visits.push({...f.cameraHistory[seed(1)].visits[0]});
  assert.equal(validCameraHistory(f.cameraHistory,100,3,6),false);
});

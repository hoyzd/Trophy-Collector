import test from "node:test";
import assert from "node:assert/strict";
import {expansionRegionIds,expansionSite} from "../src/v4ExpansionTerrain.js";
import {skylineRidges} from "../src/v4ExpansionSkyline.js";
test("mountain scenery has distinct bounded continuous profiles and snowlines",()=>{
 const crests=new Set();
 for(const id of expansionRegionIds)for(let site=0;site<6;site++){
  const p=expansionSite(id,site),ridge=skylineRidges(p);
  assert.deepEqual(ridge,skylineRidges(p));
  if(!ridge.length)continue;
  assert.equal(ridge.length,3);
  for(const layer of ridge){
   assert.equal(layer.rows.length,13);
   for(const row of layer.rows){
    assert.equal(row.length,289);
    for(const [i,v] of row.entries()){
     assert.ok(Object.values(v).every(Number.isFinite)&&v.snow>=0&&v.snow<=1);
     assert.ok(v.z<-p.far&&(!i||v.x>row[i-1].x));
    }
   }
   const crest=layer.rows.at(-1);assert.ok(layer.rows[0].every((v,i)=>v.z-crest[i].z>20));const max=Math.max(...crest.map(v=>v.y));
   assert.ok(crest.every((v,i)=>!i||Math.abs(v.y-crest[i-1].y)<max*.14));
   crests.add(JSON.stringify(crest.map(v=>v.y.toFixed(3))));
  }
 }
 assert.ok(crests.size>80);
 const alaska=skylineRidges(expansionSite("alaska",0)),montana=skylineRidges(expansionSite("montana",0));
 const snow=rows=>rows.flatMap(l=>l.rows.flat()).reduce((n,v)=>n+v.snow,0);
 assert.ok(snow(alaska)>snow(montana));
 assert.deepEqual(skylineRidges(expansionSite("louisiana",0)),[]);
});

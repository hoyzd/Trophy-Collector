import test from "node:test";
import assert from "node:assert/strict";
import {capturePhenotype} from "../src/v4Phenotype.js";
const spec={name:"Whitetail"},genes={seed:"id",sex:"Male",age:5,kg:90};
const beam={side:1,kind:"Beam",path:[[0,0,0],[0,50,1]],radius:2,palm:true};
const tine={side:1,kind:"Sticker",path:[[0,10,0],[0,20,1]],radius:.5,tip:.55,broken:true};
const snap=parts=>capturePhenotype(spec,genes,{bodyVersion:"buck-v3",parts});
test("geometry snapshot retains renderer taper, palm and unusual tine geometry",()=>{
 const p=snap([beam,tine]);assert.equal(p.parts[0].palm,true);assert.equal(p.parts[1].tip,.55);
 assert.equal(p.parts[1].broken,true);assert.equal(p.parts[1].kind,"Sticker");
});
test("invalid or oversized geometry is rejected instead of silently changing the model",()=>{
 for(const change of [{kind:"fake"},{tip:2},{radius:0},{palm:"yes"},{path:Array(513).fill([0,0,0])}])
   assert.equal(snap([{...beam,...change}]),null);
 assert.equal(snap(Array(101).fill(beam)),null);
});

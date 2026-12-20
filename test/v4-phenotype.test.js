import test from "node:test";
import assert from "node:assert/strict";
import {capturePhenotype,measuredIndex} from "../src/v4Phenotype.js";
const spec={name:"Whitetail"},genes={seed:"individual",kg:90,age:5,coat:"Albino",score:999};
const part=(side,length)=>({side,kind:"Beam",radius:2,path:[[0,0,side*5],[0,length,side*5]]});
const rendered={bodyVersion:"buck-v3",parts:[part(-1,40),part(1,50)],coat:"Natural"};
test("measurements come from actual paths, not stored claims or a rarity label",()=>{
 const p=capturePhenotype(spec,genes,rendered);
 assert.equal(p.metrics.total,90);assert.equal(p.metrics.difference,10);
 assert.equal(p.surface.coat,"Natural");assert.equal(p.identity,"individual");
 assert.equal(p.score,undefined);assert.equal(genes.score,999);
 const larger=capturePhenotype(spec,genes,{...rendered,parts:[part(-1,60),part(1,70)]});
 const ref={species:"Whitetail",method:"geometry-index-v1",normalizerCm:100};
 assert.equal(measuredIndex(larger,ref).value>measuredIndex(p,ref).value,true);
 assert.equal(measuredIndex(p,{...ref,species:"Elk"}),null);
});
test("snapshot copies geometry and missing traits stay unknown",()=>{
 const input={bodyVersion:"v",parts:[part(-1,40)]};
 const p=capturePhenotype(spec,genes,input);input.parts[0].path[1][1]=10;
 assert.equal(p.parts[0].path[1][1],40);assert.equal(p.surface.coat,undefined);
 assert.equal(capturePhenotype(spec,genes,{bodyVersion:"v",parts:[]}).metrics,null);
 assert.equal(capturePhenotype(spec,genes,{bodyVersion:"v",parts:[{...part(-1,40),radius:NaN}]}),null);
});

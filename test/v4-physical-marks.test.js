import test from "node:test";
import assert from "node:assert/strict";
import {createMarkRegistry,validMark} from "../src/v4PhysicalMarks.js";
const mark={id:"eye",type:"missing-eye",site:"eye",side:"left",anchor:[.1,.2,.3],label:"Left eye missing"};
test("a named mark requires actual renderer attachment and correct model identity",()=>{
 const r=createMarkRegistry("maneater","lion-v2",[mark]);
 assert.deepEqual(r.visible(["eye"]),[]);assert.equal(r.ready(),false);
 assert.equal(r.confirm({id:"eye",identity:"other",bodyVersion:"lion-v2",attached:true}),false);
 assert.equal(r.confirm({id:"eye",identity:"maneater",bodyVersion:"lion-v2",attached:true}),true);
 assert.deepEqual(r.visible(["eye"]),["Left eye missing"]);
 assert.deepEqual(r.visible([]),[]);assert.equal(r.ready(),true);
});
test("snapshots cannot mutate authored anchors and bad geometry definitions are rejected",()=>{
 const r=createMarkRegistry("a","v",[mark]);r.confirm({id:"eye",identity:"a",bodyVersion:"v",attached:true});
 const p=r.snapshot();p.marks[0].anchor[0]=999;
 assert.equal(r.snapshot().marks[0].anchor[0],.1);
 assert.equal(validMark({...mark,anchor:[NaN,0,0]}),false);
 assert.equal(createMarkRegistry("a","v",[mark,mark]),null);
});

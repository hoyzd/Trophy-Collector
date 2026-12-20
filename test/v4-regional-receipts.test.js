import test from "node:test";
import assert from "node:assert/strict";
import {emptyRegionalReceipt,validRegionalReceipt,awardRegionalCompletion,validateRegion} from "../src/v4RegionalProgression.js";
const region=id=>({id,gates:Array.from({length:5},(_,i)=>({contracts:Array.from({length:8},(_,j)=>"c"+i+"-"+j),trophy:"t"+i}))});
const ohio=region("ohio"),reserve=region("reserve"),defs=[ohio,reserve];
const award=(receipts,kind,id,region="ohio")=>awardRegionalCompletion(defs,receipts,region,kind,id);

test("new receipt is versioned and independently allocated",()=>{
  const a=emptyRegionalReceipt(),b=emptyRegionalReceipt();
  a.contracts.push("c0-0");
  assert.deepEqual(b,{version:1,contracts:[],trophies:[]});
  assert.equal(validRegionalReceipt(ohio,b),true);
});
test("unknown, duplicate, sparse, future or wrong-version receipts fail validation",()=>{
  for(const receipt of [
    {version:2,contracts:[],trophies:[]},
    {version:1,contracts:["unknown"],trophies:[]},
    {version:1,contracts:["c0-0","c0-0"],trophies:[]},
    {version:1,contracts:Array(1),trophies:[]},
    {version:1,contracts:["c1-0"],trophies:[]},
    {version:1,contracts:[],trophies:["t0"]}
  ]) assert.equal(validRegionalReceipt(ohio,receipt),false);
  assert.equal(validateRegion({...ohio,gates:Array(5)}),false);
  assert.equal(validateRegion({...ohio,gates:ohio.gates.map((g,i)=>i?g:{...g,contracts:Array(8)})}),false);
});
test("awards reject locked regions, future gates, wrong kinds and unknown IDs",()=>{
  for(const [kind,id,region] of [
    ["contract","c0-0","reserve"],["contract","c1-0","ohio"],
    ["trophy","t0","ohio"],["contract","unknown","ohio"],
    ["optional","c0-0","ohio"]
  ]) assert.equal(award({},kind,id,region),null);
});
test("all 45 legitimate awards unlock next region without duplicate awards or mutations",()=>{
  let receipts={};
  for(const gate of ohio.gates){
    for(const [kind,id] of [...gate.contracts.map(id=>["contract",id]),["trophy",gate.trophy]]){
      const before=JSON.stringify(receipts);
      const next=award(receipts,kind,id);
      assert.ok(next);
      assert.equal(JSON.stringify(receipts),before);
      receipts={ohio:next};
      assert.equal(award(receipts,kind,id),null);
    }
  }
  assert.equal(validRegionalReceipt(ohio,receipts.ohio),true);
  assert.equal(receipts.ohio.contracts.length,40);
  assert.equal(receipts.ohio.trophies.length,5);
  assert.ok(award(receipts,"contract","c0-0","reserve"));
});
test("malformed existing receipt is rejected, not silently overwritten",()=>{
  const receipts={ohio:{version:99,contracts:[],trophies:[]}};
  assert.equal(award(receipts,"contract","c0-0"),null);
  assert.equal(receipts.ohio.version,99);
});

test("matching IDs in an invalid predecessor receipt cannot authorize awards",()=>{
  const ohioReceipt={version:99,contracts:ohio.gates.flatMap(g=>g.contracts),trophies:ohio.gates.map(g=>g.trophy)};
  assert.equal(award({ohio:ohioReceipt},"contract","c0-0","reserve"),null);
});

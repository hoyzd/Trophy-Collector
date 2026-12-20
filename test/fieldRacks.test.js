import test from "node:test";
import assert from "node:assert/strict";
import {fieldRacks} from "../src/buck/fieldRacks.js";

function setup(t){
  const saved=globalThis.Worker;
  const sent=[];
  let worker;
  globalThis.Worker=class {
    constructor(){worker=this}
    postMessage(job){sent.push(job)}
    terminate(){this.dead=true}
  };
  t.after(()=>{if(saved)globalThis.Worker=saved;else delete globalThis.Worker});
  const w={seconds:0}, racks=fieldRacks(w);
  const a={sex:"Male",health:1,nutrition:.92};
  const submit=()=>racks.request(a,()=>({...a,development:1}));
  const finish=(index,surfaces)=>worker.onmessage({data:{id:sent[index].id,surfaces}});
  return {w,racks,a,sent,submit,finish,stopped:()=>worker.dead};
}

test("Ohio travel and season changes discard late meshes even for the same deer",t=>{
  const {racks,a,sent,submit,finish}=setup(t);
  submit();
  submit();
  assert.equal(sent.length,1);
  racks.clear();
  submit();
  finish(0,"old");
  assert.equal(racks.ready(a),false);
  finish(1,"current");
  assert.equal(racks.ready(a),true);
  assert.equal(racks.take(a).surfaces,"current");
  assert.equal(racks.take(a),undefined);
});

test("Ohio injury and changes in condition invalidate a staged rack",t=>{
  const {racks,a,submit,finish}=setup(t);
  for(const [key,value] of [["nutrition",1],["health",.6],["injury",{}]]){
    submit();
    a[key]=value;
    assert.equal(racks.ready(a),true);
    assert.equal(racks.take(a),undefined);
  }
  finish(2,"late");
  assert.equal(racks.take(a),undefined);
});

test("Ohio worker timeout reverts to synchronous builds for the hunt",t=>{
  const {w,racks,a,submit,stopped,sent}=setup(t);
  submit();
  w.seconds=.3;
  assert.equal(racks.ready(a),false);
  w.seconds=.6;
  assert.equal(racks.ready(a),true);
  assert.equal(stopped(),true);
  assert.equal(racks.take(a),undefined);
  submit();
  assert.equal(sent.length,1);
});

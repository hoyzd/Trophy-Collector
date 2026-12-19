import test from "node:test";
import assert from "node:assert/strict";
import * as T from "../vendor/three.module.min.js";
import {feedingSign} from "../src/episodes.js";
import {cases} from "../src/story.js";

for(const [region,slot,kind] of [[1,2,"salt"],[4,0,"fruit"]]){
  test(kind+" evidence follows terrain and releases all scene resources",()=>{
    const entry=cases(region)[slot];
    assert.equal(entry.sign,kind);
    const scene=new T.Scene(),actor={head:new T.Group()};
    actor.head.position.set(1,.14,-14);
    const height=(x,z)=>.02*x+.003*z;
    const watch=feedingSign(scene,actor,kind,height);
    assert.equal(scene.children.length,1);
    const batch=scene.children[0];
    let disposed=0;
    for(const item of [batch,batch.material,batch.geometry])
      item.addEventListener("dispose",()=>disposed++);
    const pos=()=>{
      const m=new T.Matrix4();
      batch.getMatrixAt(0,m);
      const p=new T.Vector3().setFromMatrixPosition(m);
      assert.ok(p.y>height(p.x,p.z));
      return p;
    };
    const start=pos();
    watch.update(.4,false);
    assert.equal(actor.mode,"graze");
    assert.deepEqual(pos(),start);
    for(let i=0;i<13;i++)watch.update(.08,false);
    assert.equal(actor.mode,"alert");
    assert.equal(pos().x>start.x+.5,kind==="fruit");
    watch.update(1,false);
    assert.equal(actor.mode,kind==="fruit"?"flee":"walk");
    watch.dispose();
    assert.equal(disposed,3);
    assert.equal(scene.children.length,0);
    const reduced=feedingSign(scene,actor,kind,height);
    reduced.update(1.5,true);
    assert.deepEqual(scene.children[0].instanceMatrix.array.slice(12,15),Float32Array.from(start.toArray()));
    reduced.dispose();
  });
}

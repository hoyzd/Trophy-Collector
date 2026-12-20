import test from "node:test";
import assert from "node:assert/strict";
import * as T from "../vendor/three.module.min.js";
import {bellSign,collarSign,feedingSign,reserveEvidence,shedSign,strapSign} from "../src/episodes.js";
import {regions} from "../src/game.js";
import {cases,champion} from "../src/story.js";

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

test("Night Watch drops the missing bell before fleeing and respects reduced motion",()=>{
  const scene=new T.Scene(),root=new T.Group(),neck=new T.Group();
  scene.add(root);
  root.add(neck);
  root.position.set(-2,1,-18);
  const actor={root,neck,bodyVersion:"lion-1",mode:"watch"};
  const sign=bellSign(scene,actor,()=>.26);
  const bell=neck.children[0];
  sign.update(.45,false);
  assert.equal(bell.parent,neck);
  sign.update(.15,false);
  assert.equal(bell.parent,scene);
  sign.update(.8,false);
  assert.equal(actor.mode,"watch");
  assert.equal(bell.position.y,.4);
  const final=bell.position.clone();
  sign.update(.6,false);
  assert.equal(actor.mode,"flee");
  root.position.x-=3;
  sign.update(.1,false);
  assert.deepEqual(bell.position,final);
  sign.dispose();
  assert.equal(scene.children.length,1);
  const still=bellSign(scene,actor,()=>0);
  still.update(2,true);
  assert.equal(neck.children.length,1);
  still.dispose();
  assert.equal(neck.children.length,0);
});

test("The Streak survey requires the transmitter, with a steady lamp in reduced motion",()=>{
  const scene=new T.Scene(),actor={mode:"watch"};
  const collar=collarSign(scene,actor,()=>.03);
  const ray=new T.Raycaster(new T.Vector3(0,1.45,0),new T.Vector3(0,0,-1));
  const lamp=scene.children[0].children.at(-1);
  collar.pulse(0,true);
  const size=lamp.scale.clone();
  collar.pulse(.54,true);
  assert.deepEqual(size,lamp.scale);
  assert.equal(collar.locate(ray,()=>false),false);
  ray.ray.direction.copy(lamp.getWorldPosition(new T.Vector3())).sub(ray.ray.origin).normalize();
  assert.equal(collar.locate(ray,()=>true),false);
  assert.equal(collar.acquired,false);
  assert.ok(collar.locate(ray,()=>false));
  assert.equal(collar.acquired,true);
  collar.update(1.2,true);
  assert.equal(actor.mode,"watch");
  collar.update(.1,false);
  assert.equal(actor.mode,"flee");
  collar.dispose();
  assert.equal(scene.children.length,0);
});

test("Red Earth roots through the clay, scatters it uphill and bolts",()=>{
  const scene=new T.Scene(),actor={root:new T.Group(),mode:"watch"};
  actor.root.position.set(2,0,-15);
  const height=x=>.2*x;
  const watch=feedingSign(scene,actor,"clay",height);
  const batch=scene.children[0],v=new T.Vector3(),m=new T.Matrix4();
  const clearance=()=>{
    batch.getMatrixAt(5,m);
    v.setFromMatrixPosition(m);
    return v.y-height(v.x);
  };
  const base=clearance();
  watch.update(1.35,true);
  assert.equal(clearance(),base);
  watch.dispose();
  const active=feedingSign(scene,actor,"clay",height);
  active.update(.8,false);
  assert.equal(actor.mode,"graze");
  active.update(.55,false);
  scene.children[0].getMatrixAt(5,m);
  v.setFromMatrixPosition(m);
  assert.ok(v.y-height(v.x)>.3);
  active.update(1.2,false);
  scene.children[0].getMatrixAt(5,m);
  v.setFromMatrixPosition(m);
  assert.ok(Math.abs(v.y-height(v.x)-base)<1e-6);
  assert.equal(actor.mode,"flee");
  active.dispose();
  assert.equal(scene.children.length,0);
});

test("the missing strap travels with Dust Bell's horn, then lands independently",()=>{
  const spec=regions[0].find(s=>s.name==="Wildebeest");
  const actor={spec,genes:champion(spec,0,2),crownRoot:new T.Group()};
  actor.crownRoot.scale.setScalar(.01);
  actor.crownRoot.position.set(0,1.5,-19);
  const scene=new T.Scene(),watch=strapSign(scene,actor,()=>.15);
  const strap=scene.children[0],start=strap.position.clone();
  actor.crownRoot.position.x+=.4;
  watch.pulse(.2,false);
  assert.ok(Math.abs(strap.position.x-start.x-.4)<1e-6);
  watch.update(1,false);
  actor.crownRoot.position.x+=8;
  watch.pulse(2,false);
  watch.update(1.3,false);
  assert.ok(strap.position.x<start.x+2);
  assert.ok(Math.abs(strap.position.y-.236)<1e-6);
  assert.equal(actor.mode,"walk");
  watch.dispose();
  assert.equal(scene.children.length,0);
});

test("the Thicket Prince shed is grounded and requires a clear binocular sightline",()=>{
  const scene=new T.Scene(),spec=regions[6][0];
  const sign=shedSign(scene,{spec,genes:champion(spec,6,0)},()=>.25);
  const box=new T.Box3().setFromObject(scene);
  assert.ok(Math.abs(box.min.y-.278)<1e-6);
  const origin=new T.Vector3(0,1.46,0);
  const center=box.getCenter(new T.Vector3());
  const ray=new T.Raycaster(origin,new T.Vector3(0,0,-1));
  assert.equal(sign.locate(ray,()=>false),false);
  ray.set(origin,center.sub(origin).normalize());
  assert.equal(sign.locate(ray,()=>true),false);
  assert.equal(sign.locate(ray,()=>false),true);
  assert.equal(sign.acquired,true);
  sign.dispose();
  assert.equal(scene.children.length,0);
});

test("Thunder Crown requires both fragments on unblocked sightlines",()=>{
  const scene=new T.Scene(),spec=regions[6].find(s=>s.name==="Elk");
  const clues=reserveEvidence(scene,{spec,genes:champion(spec,6,4)},"tines",()=>0);
  const origin=new T.Vector3(0,1.46,0);
  const ray=new T.Raycaster();
  const aim=mesh=>ray.set(origin,new T.Box3().setFromObject(mesh).getCenter(new T.Vector3()).sub(origin).normalize());
  const [left,right]=scene.children[0].children;
  aim(left);
  assert.equal(clues.locate(ray,()=>true),false);
  assert.match(clues.clue,/Find the tagged/);
  assert.equal(clues.locate(ray,()=>false),false);
  assert.match(clues.clue,/fresh tine on the right/);
  aim(right);
  assert.equal(clues.locate(ray,()=>false),true);
  clues.dispose();
  assert.equal(scene.children.length,0);
});

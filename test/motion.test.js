import assert from "node:assert/strict";
import test from "node:test";
import {Scene,Vector3} from "../vendor/three.module.min.js";
import {species} from "../src/game.js";
import {animal} from "../src/models.js";
import {genetics} from "../src/genetics.js";
import {pose,collapse} from "../src/motion.js";
test("articulated poses, sloped ground, collapse contact and sleep across species",()=>{
  const ctx=new Proxy({},{get:()=>()=>{}});
  globalThis.document={createElement:()=>({getContext:()=>ctx})};
  try{
    for(const spec of species){
      const genes=genetics(spec,"a".repeat(32));
      const a=animal(new Scene(),spec,false,genes);
      Object.assign(a,{spec,genes,phase:1,velocity:3});
      for(const mode of ["walk","rest","graze","watch","flee"]){
        a.mode=mode;
        for(let i=0;i<15;i++)pose(a,.05,mode==="walk"?1:mode==="flee"?4:0,x=>x*.035);
        for(const leg of a.legs){
          assert.ok(Math.abs(leg.joint.rotation.z)<2.6);
          assert.ok(leg.foot.getWorldPosition(new Vector3()).toArray().every(Number.isFinite));
        }
      }
      const ground=(x,z)=>.105*Math.sin(.51*x)*Math.cos(.4*z);
      a.root.rotation.y=-.39;
      a.impacts=[{direction:[0,0,-1],contact:[.2,.88,.15]}];
      const socket=a.crownRoot.position.clone();
      for(let i=0;i<30;i++)collapse(a,.05,ground);
      assert.ok(a.settled);
      a.root.updateMatrixWorld(true);
      let min=Infinity;
      const point=new Vector3();
      a.root.traverseVisible(o=>{
        if(!o.isMesh)return;
        const position=o.geometry.attributes.position;
        for(let i=0;i<position.count;i++){
          point.fromBufferAttribute(position,i).applyMatrix4(o.matrixWorld);
          min=Math.min(min,point.y-ground(point.x,point.z));
        }
      });
      assert.ok(min>0&&min<.01,spec.name+" clearance "+min);
      assert.deepEqual(a.crownRoot.position,socket);
      assert.ok(a.legs.every(l=>Math.abs(l.joint.rotation.z)<=2.5));
      const position=a.root.position.clone();
      collapse(a,.5);
      assert.deepEqual(a.root.position,position);
      a.dispose();
    }
  }finally{delete globalThis.document}
});
import {traceTorso} from "../src/impact.js";
test("fictional volumes distinguish angle and grazing at the same contact",()=>{
  const point=new Vector3(.38,-.23,.91);
  const direct=traceTorso(point,new Vector3(0,0,-1));
  assert.equal(direct.zone,"Heart");
  assert.ok(new Vector3(...direct.inside).distanceTo(new Vector3(.38,-.23,0))<1e-6);
  assert.equal(traceTorso(point,new Vector3(-.33,.17,-1)).zone,"Lungs");
  assert.equal(traceTorso(point,new Vector3(1,0,-.1)).zone,"Body");
  assert.equal(traceTorso(new Vector3(-.66,-.1,.7),new Vector3(0,0,-1)).zone,"Abdomen");
});

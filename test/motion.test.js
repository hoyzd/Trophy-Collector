import assert from "node:assert/strict";
import test from "node:test";
import {Scene,Box3,Vector3} from "../vendor/three.module.min.js";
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
      for(let i=0;i<30;i++)collapse(a,.05,x=>x*.035);
      assert.ok(a.settled);
      const min=new Box3().setFromObject(a.root,true).min.y;
      assert.ok(Math.abs(min-a.root.position.y)<.01,spec.name);
      const position=a.root.position.clone();
      collapse(a,.5);
      assert.deepEqual(a.root.position,position);
      a.dispose();
    }
  }finally{delete globalThis.document}
});

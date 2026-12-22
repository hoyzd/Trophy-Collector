import assert from "node:assert/strict";
import test from "node:test";
import {Scene,Vector3} from "../vendor/three.module.min.js";
import {species} from "../src/game.js";
import {animal} from "../src/models.js";
import {genetics} from "../src/genetics.js";
import {pose,collapse,visitorGait,visitorFoot,importedGaitDelay} from "../src/motion.js";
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

test("ordinary wildlife moves through continuous walk, trot and run profiles",()=>{
 const walk=visitorGait("deer",.6),trot=visitorGait("deer",1.5),run=visitorGait("deer",5);
 assert.equal(walk.run,0);assert.ok(trot.trot>walk.trot&&trot.run===0);
 assert.equal(run.run,1);assert.ok(run.stride>trot.stride&&run.stance<trot.stance);
 const heavy=visitorGait("elephant",5);assert.ok(heavy.run<run.run&&heavy.stance>run.stance);
 for(const type of ["deer","cat","bird","rhino","croc"]){
  for(let i=0;i<=60;i++){
   const a=visitorGait(type,i/10);
   assert.ok(a.stance>0&&a.stance<1&&a.stride>=1&&a.lift>0);
   if(i){const b=visitorGait(type,(i-1)/10);assert.ok(Math.abs(a.stride-b.stride)<.1);}
  }
 }
});
test("visitor foot return is continuous, grounded during stance and lifted during swing",()=>{
 for(const stance of [.24,.45,.64]){
  assert.equal(visitorFoot(0,stance).lift,0);
  assert.equal(visitorFoot(stance*.5,stance).lift,0);
  assert.ok(visitorFoot((1+stance)/2,stance).lift>.99);
  assert.ok(Math.abs(visitorFoot(1-1e-7,stance).reach-visitorFoot(0,stance).reach)<1e-5);
  assert.ok(Math.abs(visitorFoot(stance-1e-7,stance).reach-visitorFoot(stance+1e-7,stance).reach)<1e-5);
 }
});
test("procedural visitors retain finite articulated poses during variable-speed transitions",()=>{
 const ctx=new Proxy({},{get:()=>()=>{}});
 globalThis.document={createElement:()=>({getContext:()=>ctx})};
 try{
  for(const spec of species){
   const genes=genetics(spec,"b".repeat(32)),a=animal(new Scene(),spec,false,genes);
   Object.assign(a,{spec,genes,routine:{},phase:1});
   for(let i=0;i<45;i++){
    a.mode=i<8?"watch":i<20?"walk":i<35?"flee":"rest";
    const speed=i<8||i>=35?0:(i-8)*.15;
    pose(a,.033,speed,x=>x*.035);
    assert.ok(a.legs.every(l=>Math.abs(l.joint.rotation.z)<2.6&&l.foot.getWorldPosition(new Vector3()).toArray().every(Number.isFinite)));
   }
   a.dispose();
  }
 }finally{delete globalThis.document;}
});

test("species families retain distinct support, stride and gait timing at the same travel speed",()=>{
 const deer=visitorGait("deer",4.5),elephant=visitorGait("elephant",4.5),bird=visitorGait("bird",4.5),cat=visitorGait("cat",4.5),bull=visitorGait("bull",4.5);
 assert.ok(elephant.stance>.5&&elephant.run<.2);
 assert.ok(bird.stride>deer.stride&&bird.lift>deer.lift);
 assert.ok(bull.stance>cat.stance);
 assert.ok(cat.stride>bull.stride);
 assert.ok(visitorGait("tall",2.2).pace>.5);
 assert.equal(visitorGait("lyre",5).run,1);
 for(const spec of species){
  for(let i=0;i<=60;i++){
   const g=visitorGait(spec.type,i/10,spec.name);
   assert.ok(g.stance>.2&&g.stance<.9&&g.stride>=1&&Number.isFinite(g.lift));
   for(let j=0;j<4;j++)assert.ok(Number.isFinite(importedGaitDelay(j,g,spec.type)));
  }
 }
});

test("wounded reactions and terminal motion vary deterministically without changing damage",async()=>{
 const {woundStyle,woundPace,collapseStyle}=await import("../src/motion.js");
 const a=woundStyle("abcdef","Lungs"),b=woundStyle("abcdef","Abdomen"),c=woundStyle("abcdef","Neck");
 assert.deepEqual(a,woundStyle("abcdef","Lungs"));
 assert.notEqual(a.kind,b.kind);assert.notEqual(b.kind,c.kind);
 assert.ok(woundPace(c,.25)<woundPace(a,.25));
 for(const profile of [a,b,c])for(let t=0;t<2;t+=.025)assert.ok(woundPace(profile,t)>=.3&&woundPace(profile,t)<=1);
 assert.equal(woundPace(b,10),1);
 assert.ok(collapseStyle({genes:{seed:"abcdef"},impacts:[{zone:"Neck"}]}).duration<collapseStyle({genes:{seed:"abcdef"},impacts:[{zone:"Abdomen"}]}).duration);
});

import test from "node:test";
import assert from "node:assert/strict";
import {Matrix4,Euler,BufferAttribute} from "../vendor/three.module.min.js";
import {clearsGround} from "../src/buck/clearance.js";
import {skin} from "../src/bone.js";
import {formation} from "../src/trophy.js";
import {genetics} from "../src/genetics.js";
import {deer} from "../src/reserve.js";

function height(p,e){
  let min=Infinity;
  for(let i=0;i<p.length;i+=3)
    min=Math.min(min,e[1]*p[i]+e[5]*p[i+1]+e[9]*p[i+2]+e[13]);
  return min;
}

test("grazing clearance agrees at the contact threshold for both sides of real crowns",()=>{
  for(const seed of [1245,158877]){
    const genes=genetics(deer[0],seed.toString(16).padStart(32,"0"),0,false,{months:72,farmRack:1});
    const paths=formation(deer[0],genes);
    for(const side of [-1,1]){
      const geo=skin(paths.filter(p=>p.side===side),false,false,false,genes.shade);
      const p=geo.attributes.position;
      assert.ok(p.count>96);
      for(let i=0;i<48;i++){
        const e=new Matrix4().makeRotationFromEuler(new Euler(.3*Math.sin(i),i/3,-i/13)).elements;
        e[13]=Math.sin(2*i);
        const y=height(p.array,e);
        assert.ok(clearsGround(p,e,y));
        assert.ok(!clearsGround(p,e,y+1e-10));
      }
      geo.dispose();
    }
  }
});

test("tail vertices and buffer changes invalidate cached clearance",()=>{
  const a=new BufferAttribute(new Float32Array(97*3),3),e=new Matrix4().elements;
  assert.ok(clearsGround(a,e,0));
  a.setY(96,-1);
  a.needsUpdate=true;
  assert.ok(!clearsGround(a,e,0));
  a.array=a.array.slice().fill(0);
  assert.ok(clearsGround(a,e,0));
});

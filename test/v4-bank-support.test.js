import test from "node:test";
import assert from "node:assert/strict";
import * as T from "../vendor/three.module.min.js";
import {visitorHabitat,visitorTerrain,visitorGround} from "../src/v4Habitat.js";

test("regional grounding follows both triangles of the visible banks",()=>{
 const ray=new T.Raycaster(new T.Vector3(),new T.Vector3(0,-1,0));
 for(let region=0;region<7;region++){
  const profile=visitorHabitat(region),raw=(x,z)=>visitorTerrain(profile,region,x,z);
  const plane=new T.PlaneGeometry(280,280,180,180),pos=plane.attributes.position;
  for(let i=0;i<pos.count;i++)pos.setZ(i,raw(pos.getX(i),-pos.getY(i)));
  const mesh=new T.Mesh(plane),height=visitorGround(plane,raw);
  mesh.rotation.x=-Math.PI/2;mesh.updateMatrixWorld();
  for(const [x,z] of [[-11.75,-22.5],[-15.35,-31.8],[10.2,-26],[-.74,-32.9],
                     [2.86,-32.55],[.2,-26],[.9,-22],[42.05,-67.3],[0,0],[140,0],[-140,0]]){
   ray.ray.origin.set(x,10,z);
   const y=ray.intersectObject(mesh)[0].point.y;
   assert.ok(Math.abs(y-height(x,z))<1e-6,JSON.stringify({region,x,z,y,actual:height(x,z)}));
  }
  for(const x of [-141,141])assert.equal(height(x,2),raw(x,2));
  plane.dispose();mesh.material.dispose();
 }
});

// Phase 5 geometry audit. Compare a field actor to an independently loaded
// model before extending the archive format. This does not enable replay.
import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import * as T from "../vendor/three.module.min.js";
import {GLTFLoader} from "../src/buck/loaders/GLTFLoader.js";
import {species} from "../src/game.js";
import {genetics} from "../src/genetics.js";
import {leopard} from "../src/leopard.js";
import {rhino} from "../src/rhino.js";

async function load(file,spec,genes,create){
 const loader=new GLTFLoader();
 loader.register(()=>({name:"geometryOnly",loadTexture:async()=>new T.Texture()}));
 const data=await readFile(new URL("../src/assets/"+file+".glb",import.meta.url));
 const asset=await loader.parseAsync(data.buffer.slice(data.byteOffset,data.byteOffset+data.byteLength),"");
 const a=create(asset,new T.Scene(),spec,false,genes);
 return Object.assign(a,{spec,genes,dir:1,hurt:0,phase:0});
}
const round=x=>Math.round(x*1e5)/1e5;
function nodes(actor){
 const list=[];
 actor.root.traverse(n=>{if(n!==actor.root)list.push(n)});
 return list;
}
// Independent actor-local surface comparison. World yaw, position and root
// scale do not belong in the recovered animal's local frame.
function deviation(a,b){
 const v=new T.Vector3(),w=new T.Vector3();
 let error=0;
 for(const [i,mesh] of a.meshes.entries()){
  const other=b.meshes[i],count=mesh.geometry.attributes.position.count;
  const relative=(actor,m)=>actor.root.matrixWorld.clone().invert().multiply(m.matrixWorld);
  const ma=relative(a,mesh),mb=relative(b,other);
  assert.ok(count>0);
  assert.equal(other.geometry.attributes.position.count,count);
  for(let j=0;j<count;j++){
   mesh.getVertexPosition(j,v).applyMatrix4(ma);
   other.getVertexPosition(j,w).applyMatrix4(mb);
   error=Math.max(error,v.distanceTo(w));
  }
 }
 return error;
}
for(const [name,file,create] of [["Rhino","rhino",rhino],["Leopard","leopard-v2",leopard]]){
 test(name+" animated skin can be reproduced on a freshly loaded rig",async t=>{
  const spec=species.find(s=>s.name===name);
  const genes=genetics(spec,"1".repeat(32),0,false,{sex:"Male",months:84});
  const field=await load(file,spec,genes,create),copy=await load(file,spec,genes,create);
  t.after(()=>{field.dispose();copy.dispose()});
  const source=nodes(field),target=nodes(copy);
  assert.deepEqual(source.map(n=>n.name),target.map(n=>n.name));
  const bind=target.map(n=>({position:n.position.clone(),scale:n.scale.clone(),rotation:n.quaternion.clone()}));
  const bones=source.filter(n=>n.isBone);
  assert.ok(field.meshes.length>0);
  assert.equal(bones.length,name==="Rhino"?79:47);
  assert.equal(new Set(bones.map(b=>b.name)).size,bones.length);
  field.root.position.set(-6,0,-31);
  field.root.rotation.y=-.44;
  let time=0,offset=0,scaleDelta=0,worst=0,bonesOnly=0;
  for(const [mode,velocity] of [["watch",0],["drink",0],["walk",.9],["flee",6]]){
   Object.assign(field,{mode,velocity});
   for(let i=0;i<20;i++)field.fieldPose(field,.05,{step(){}},time+=.05,x=>.03*x);
   // Emulate the original position/quaternion precision, first without
   // moving parent frames or scale. Do not relax any real save limits.
   for(const [i,n] of source.entries()){
    const out=target[i],home=bind[i];
    out.scale.copy(home.scale);
    if(n.isBone){
     offset=Math.max(offset,...n.position.toArray().map(Math.abs));
     scaleDelta=Math.max(scaleDelta,n.scale.distanceTo(home.scale));
     out.position.fromArray(n.position.toArray().map(round));
     out.quaternion.fromArray(n.quaternion.toArray().map(round)).normalize();
    }else{
     out.position.copy(home.position);
     out.quaternion.copy(home.rotation);
    }
   }
   copy.root.updateMatrixWorld(true);
   bonesOnly=Math.max(bonesOnly,deviation(field,copy));
   assert.ok(Number.isFinite(bonesOnly));
   for(const [i,n] of source.entries()){
    target[i].scale.copy(n.scale);
    if(!n.isBone){
     target[i].position.copy(n.position);
     target[i].quaternion.copy(n.quaternion);
    }
   }
   copy.root.updateMatrixWorld(true);
   const error=deviation(field,copy);
   assert.ok(error<.0001,mode+" surface displacement "+error);
   worst=Math.max(worst,error);
  }
  t.diagnostic(JSON.stringify({name,joints:bones.length,offset,scaleDelta,bonesOnly,worst}));
 });
}

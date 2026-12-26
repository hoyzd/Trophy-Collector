import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import * as T from "../vendor/three.module.min.js";
import {GLTFLoader} from "../src/buck/loaders/GLTFLoader.js";
import {species,regions} from "../src/game.js";
import {genetics} from "../src/genetics.js";
import {visitorGround,visitorHabitat,visitorTerrain} from "../src/v4Habitat.js";
import {authoredWildlife} from "../src/authoredWildlife.js";

// Geometry only. The browser herd test also decodes the textures, renders
// the full transition and checks the support contact against raycasts.
async function loadRig(name){
 const data=await readFile(new URL("../src/assets/"+name.toLowerCase()+"-v2.glb",import.meta.url));
 const loader=new GLTFLoader();
 loader.register(()=>({name:"geometryOnly",loadTexture:async()=>new T.Texture()}));
 return loader.parseAsync(data.buffer.slice(data.byteOffset,data.byteOffset+data.byteLength),"");
}
function bank(spec){
 const c=regions.findIndex(r=>r.includes(spec)),profile=visitorHabitat(c);
 const raw=(x,z)=>visitorTerrain(profile,c,x,z);
 const plane=new T.PlaneGeometry(280,280,180,180),pos=plane.attributes.position;
 for(let i=0;i<pos.count;i++)pos.setZ(i,raw(pos.getX(i),-pos.getY(i)));
 return visitorGround(plane,raw);
}

function gaps(mesh,height){
 const {skinIndex,skinWeight}=mesh.geometry.attributes;
 const p=new T.Vector3(),lows=new Map();
 for(let j=0;j<skinIndex.count;j++){
  let k=0;
  for(let h=1;h<4;h++)if(skinWeight.getComponent(j,h)>skinWeight.getComponent(j,k))k=h;
  const bone=mesh.skeleton.bones[skinIndex.getComponent(j,k)].name;
  if(!bone.endsWith("Foot")&&bone!=="Head")continue;
  mesh.getVertexPosition(j,p).applyMatrix4(mesh.matrixWorld);
  lows.set(bone,Math.min(lows.get(bone)??Infinity,p.y-height(p.x,p.z)));
 }
 return lows;
}

for(const name of ["Buffalo","Bushpig","Ostrich"])test(name+" keeps its feet under it at the pool edge",async()=>{
 const asset=await loadRig(name),spec=species.find(s=>s.name===name),height=bank(spec);
 const genes=genetics(spec,"1".repeat(32),0,false,{sex:"Male",months:84});
 const a=authoredWildlife(asset,new T.Scene(),spec,false,genes);
 Object.assign(a,{spec,genes,phase:0,hurt:0,dir:1,velocity:0});
 const mesh=a.meshes[0],legs=mesh.skeleton.bones.filter(b=>/Knee$|Foot$/.test(b.name));
 const lengths=legs.map(b=>b.position.length());
 // Final position of the first actor in low_pose_herds.py.
 const yaw=-.44;
 a.root.position.set(-8.5+2.235*Math.cos(yaw),0,-32-2.235*Math.sin(yaw));
 a.root.rotation.y=yaw;
 try{
  for(const [mode,surface] of [["watch",height],["drink",height],["drink",()=>0],["watch",()=>0]]){
   a.mode=mode;
   for(let f=0;f<5;f++)a.fieldPose(a,.5,null,.5*f,surface);
   const lows=gaps(mesh,surface);
   assert.ok(lows.get("Head")>=-.0001);
   lows.delete("Head");
   assert.equal(lows.size,name==="Ostrich"?2:4);
   assert.ok(Math.abs(Math.min(...lows.values()))<.001,"supported by a foot");
   for(const [bone,gap] of lows)assert.ok(gap<(surface===height?.025:.005),mode+" "+bone+" "+gap);
   assert.deepEqual(legs.map(b=>b.position.length()),lengths);
   if(surface!==height)assert.ok(Math.abs(a.root.rotation.x)+Math.abs(a.root.rotation.z)<1e-6);
  }
 }finally{a.dispose()}
});

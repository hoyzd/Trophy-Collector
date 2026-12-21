// Candidate-only donor adapter. No live model registration.
// Original: renceed, Crocodile, CC Attribution (publisher page).
// https://sketchfab.com/3d-models/crocodile-a1477140d1b94982bf37de25c76b9ede
// Changes: custom skeletal rig, animation, grounded scaling and coat shading.
import * as T from "../../vendor/three.module.min.js";
import {rigInstance,releaseSkin,groundRig,rollRig} from "../../src/rig.js";
import {crocodileMotion,applyCrocodilePose} from "./crocodile-motion.mjs";
export function candidateCrocodile(asset,scene,spec,boss,g){
 const root=new T.Group();
 const body=rigInstance(asset.scene,new T.Sphere(new T.Vector3(0,.16,0),1.5),scene);
 const length=.53+.47*g.frame,width=.45+.55*g.chest;
 const unit=g.unit;
 if(![length,width,unit].every(v=>Number.isFinite(v)&&v>0))throw Error("Invalid candidate dimensions");
 body.scale.set(length,1,width);root.scale.setScalar(unit);root.add(body);scene.add(root);
 const meshes=[];body.traverse(o=>{if(o.isSkinnedMesh)meshes.push(o)});
 if(meshes.length!==3||meshes.some(m=>m.skeleton.bones.length!==19))throw Error("Unexpected crocodile donor revision");
 const joint=n=>body.getObjectByName(n);
 const head=joint("Head"),neck=joint("Neck"),jaw=joint("Jaw"),coat=joint("Body");
 const legs=["ForeL","ForeR","HindL","HindR"].map(n=>joint(n+"Foot"));
 if(!head||!neck||!jaw||!coat?.isSkinnedMesh||legs.some(n=>!n))throw Error("Missing candidate anatomy");
 for(const m of meshes)m.castShadow=m.receiveShadow=true;
 const tint={Pale:0xd8d6a0,Leucistic:0xd5c8a3,Albino:0xe8d6bd,Melanistic:0x414344};
 coat.material.color.set(tint[g.coat]??0xffffff).multiplyScalar(.88+.16*(g.shade??.5));
 const motion=crocodileMotion(),point=new T.Vector3();
 let disposed=false;
 function updatePose(a,dt,trail,t,height){
   const speed=Math.max(0,a.velocity??0)/unit;
   applyCrocodilePose(body,motion(dt,speed,a.mode));
   groundRig(a,height);
   // The multi-mesh donor is low and sprawled; use actual deformed geometry
   // to keep the body on terrain rather than guessing a leg-root offset.
   // Sample only during active animation, not in the static archive preview.
   let min=Infinity;
   for(const m of meshes){m.skeleton.update();const count=m.geometry.attributes.position.count;
     for(let i=0;i<count;i+=12){m.getVertexPosition(i,point).applyMatrix4(m.matrixWorld);min=Math.min(min,point.y-height(point.x,point.z));}
   }
   if(!Number.isFinite(min))throw Error("Invalid candidate ground pose");
   root.position.y-=min;root.updateMatrixWorld(true);
 }
 root.updateMatrixWorld(true);
 return {root,head,neck,meshes,torso:{position:new T.Vector3(0,.17,0),scale:new T.Vector3(.36*length,.14,.17*width)},
   fieldPose:updatePose,skinZone(part){return part===head||part===jaw?"Head":part===neck?"Neck":"Body";},
   collapse:rollRig,
   dispose(){if(disposed)return;disposed=true;for(const m of meshes)releaseSkin(m);root.removeFromParent();}
 };
}

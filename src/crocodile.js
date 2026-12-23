// Independently rigged crocodile revision; archived bodies remain unchanged.
// Original: renceed, Crocodile, CC Attribution (publisher page).
// https://sketchfab.com/3d-models/crocodile-a1477140d1b94982bf37de25c76b9ede
// Changes: custom skeletal rig, animation, grounded scaling and coat shading.
import * as T from "../vendor/three.module.min.js";
import {crocodilianCoat} from "./crocodilianCoat.js";
import {rigInstance,releaseSkin,groundRig,rollRig} from "./rig.js";
import {crocodileMotion,applyCrocodilePose} from "./crocodileMotion.js";
export function crocodile(asset,scene,spec,boss,g){
 const root=new T.Group();
 const body=rigInstance(asset.scene,new T.Sphere(new T.Vector3(0,.16,0),1.5),scene);
 const length=.53+.47*g.frame,width=.45+.55*g.chest;
 const unit=g.unit;
 if(![length,width,unit].every(v=>Number.isFinite(v)&&v>0))throw Error("Invalid candidate dimensions");
 // The donor root rotates local -Z into game +X. Scale in the game frame,
 // not the rotated donor frame, so inherited length affects actual nose-to-tail.
 const proportions=new T.Group();proportions.scale.set(length,1,width);proportions.add(body);root.scale.setScalar(unit);root.add(proportions);scene.add(root);
 const meshes=[];body.traverse(o=>{if(o.isSkinnedMesh)meshes.push(o)});
 if(meshes.length!==3||meshes.some(m=>m.skeleton.bones.length!==19))throw Error("Unexpected crocodile donor revision");
 const joint=n=>body.getObjectByName(n);
 const head=joint("Head"),neck=joint("Neck"),jaw=joint("Jaw"),coat=joint("Body");
 const legs=["ForeL","ForeR","HindL","HindR"].map(n=>joint(n+"Foot"));
 if(!head||!neck||!jaw||!coat?.isSkinnedMesh||legs.some(n=>!n))throw Error("Missing candidate anatomy");
 for(const m of meshes)m.castShadow=m.receiveShadow=true;
 crocodilianCoat(coat.material,g);
 const motion=crocodileMotion(),point=new T.Vector3();
 applyCrocodilePose(body,motion(0,0,"watch"));
 // Measure the visible trunk in game-local coordinates using the vertices
 // predominantly controlled by the spine. Preserve individual dimensions.
 root.updateMatrixWorld(true);coat.skeleton.update();
 const trunk=new T.Box3(),weights=coat.geometry.attributes.skinWeight,indices=coat.geometry.attributes.skinIndex;
 for(let i=0;i<weights.count;i++){
  let k=0;for(let j=1;j<4;j++)if(weights.getComponent(i,j)>weights.getComponent(i,k))k=j;
  if(coat.skeleton.bones[indices.getComponent(i,k)]?.name!=="Spine")continue;
  coat.getVertexPosition(i,point).applyMatrix4(coat.matrixWorld);trunk.expandByPoint(root.worldToLocal(point));
 }
 const torso={position:trunk.getCenter(new T.Vector3()),scale:trunk.getSize(new T.Vector3()).multiplyScalar(.5)};
 if(!torso.scale.toArray().every(v=>Number.isFinite(v)&&v>.001))throw Error("Invalid crocodile trunk envelope");
 let disposed=false,stepClock=0,previousStep=-1;
 function updatePose(a,dt,trail,t,height){
   const speed=Math.max(0,a.velocity??0)/unit;
   if(!Number.isFinite(dt)||dt<0||dt>1)throw Error("Invalid crocodile field interval");
   const steps=Math.max(1,Math.ceil(dt/.125));
   for(let i=0;i<steps;i++)applyCrocodilePose(body,motion(dt/steps,speed,a.mode));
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
   if(speed>.05&&["walk","trot","charge","flee"].includes(a.mode)){
    stepClock+=dt*speed/.62;const step=Math.floor(stepClock*4);
    if(step!==previousStep&&trail?.step)trail.step(a,legs[step%4].getWorldPosition(point),t);
    previousStep=step;
   }else previousStep=-1;
 }
 root.updateMatrixWorld(true);
 return {root,head,neck,meshes,torso,
   fieldPose:updatePose,skinZone(part,p){return part===head||part===jaw?"Head":part===neck?"Neck":part?.name==="Spine"&&p&&trunk.containsPoint(p)?"Torso":"Body";},
   collapse:rollRig,
   dispose(){if(disposed)return;disposed=true;for(const m of meshes)releaseSkin(m);root.removeFromParent();}
 };
}

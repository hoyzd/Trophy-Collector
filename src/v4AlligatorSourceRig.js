// Separate authentic American alligator source. Shared crocodilian motion,
// pigment and pose/ground helpers; deliberately no live registry or bodyVersion.
import * as T from "../vendor/three.module.min.js";
import {rigInstance,releaseSkin,groundRig,groundSkinnedSupport,rollRig} from "./rig.js";
import {crocodileMotion,applyCrocodilePose} from "./crocodileMotion.js";
import {crocodilianCoat} from "./crocodilianCoat.js";
import {alligatorReviewSourceSha,alligatorNeutralSha} from "./v4AlligatorReview.js";
export function alligatorSourceReview(asset,scene,genes){
 const extra=asset?.parser?.json?.asset?.extras;
 if(extra?.sourceSha256!==alligatorReviewSourceSha||extra.neutralSha256!==alligatorNeutralSha||extra.reviewOnly!==true||!["alligator-rig-3","alligator-rig-4"].includes(extra.candidateRevision))throw Error("Invalid alligator source");
 const root=new T.Group(),body=rigInstance(asset.scene,new T.Sphere(new T.Vector3(0,.22,0),2.15),scene);
 body.rotation.y=-Math.PI/2;
 const shape=new T.Group(),length=.53+.47*genes.frame,width=.45+.55*genes.chest;
 shape.scale.set(length,1,width);shape.add(body);root.scale.setScalar(genes.unit);root.add(shape);scene.add(root);
 const mesh=body.getObjectByName("Coat"),head=body.getObjectByName("Head"),neck=body.getObjectByName("Neck"),jaw=body.getObjectByName("Jaw");
 if(!mesh?.isSkinnedMesh||mesh.skeleton.bones.length!==19||!head||!neck||!jaw)throw Error("Invalid alligator rig");
 const bone=n=>body.getObjectByName(n),legs=["ForeL","ForeR","HindL","HindR"].map(x=>bone(x+"Foot"));
 if(legs.some(x=>!x?.isBone))throw Error("Missing source limbs");mesh.castShadow=true;mesh.receiveShadow=true;
 crocodilianCoat(mesh.material,genes,"American alligator");
 const contacts=[Array.from({length:mesh.geometry.attributes.position.count},(_,i)=>i).filter(i=>mesh.geometry.attributes.position.getY(i)<.055)];
 const pose=crocodileMotion({closedDonor:true,aquatic:true}),p=new T.Vector3();let disposed=false,clock=0,prior=-1;
 const torso={position:new T.Vector3(-.10,.27,0),scale:new T.Vector3(.65,.22,.27)};
 function fieldPose(a,dt,trail,t,height){
  if(disposed)return;const speed=Math.max(0,a.velocity??0)/genes.unit,steps=Math.max(1,Math.ceil(dt/.125));
  for(let i=0;i<steps;i++)applyCrocodilePose(body,pose(dt/steps,speed,a.mode));
  if(a.mode==="swim"&&Number.isFinite(a.waterHeight)){root.position.y=a.waterHeight-.34*genes.unit;root.updateMatrixWorld(true);}
  else {groundRig(a,height);groundSkinnedSupport(a,height,contacts);}
  if(speed>.05&&["walk","trot","charge","flee"].includes(a.mode)){clock+=dt*speed/.62;const k=Math.floor(clock*4);if(k!==prior&&trail?.step)trail.step(a,legs[k%4].getWorldPosition(p),t);prior=k;}else prior=-1;
 }
 Object.assign(root,{name:"American alligator (review)"});
 root.updateMatrixWorld(true);
 return {root,head,neck,bone,meshes:[mesh],torso,genes,fieldPose,reviewOnly:true,collapse:rollRig,
  skinZone(part){return part===head||part===jaw?"Head":part===neck?"Neck":"Body";},
  dispose(){if(disposed)return;disposed=true;releaseSkin(mesh);root.removeFromParent();}
 };
}

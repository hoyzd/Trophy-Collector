// Candidate only. Original "Leopard Animation Run" by GremorySaiyan, CC BY 4.0.
// https://sketchfab.com/3d-models/leopard-animation-run-5a36868106f843d4a24d87334f1550fe
// Uses the actual authored gallop clip and original bind pose; not a walk animation.
import * as T from "../../vendor/three.module.min.js";
import {rigInstance,releaseSkin} from "../../src/rig.js";
export function leopardGaitClock(duration){
 if(!Number.isFinite(duration)||duration<=0)throw Error("Invalid run clip");
 let time=0,weight=0;
 return (dt,speed,mode)=>{
  if(!Number.isFinite(dt)||dt<0||dt>.25||!Number.isFinite(speed)||speed<0)throw Error("Invalid gait input");
  const run=["run","flee","charge","sprint"].includes(mode);
  const wanted=run?T.MathUtils.smoothstep(speed,.4,1.2):0;
  weight=wanted+(weight-wanted)*Math.exp(-8*dt);
  if(weight>1e-5)time=(time+dt*T.MathUtils.clamp(speed/2,.65,1.65))%duration;
  return {time,weight};
 };
}
// Build an initial weight-bearing stance from actual bone lengths. Directions
// are measured in the donor's +X forward, +Y up, Z lateral frame. No mesh
// resizing or alteration of inverse bind matrices.
function standingPose(root){
 const joint=n=>root.getObjectByName(n);
 function aim(name,childName,direction){
  const bone=joint(name),child=joint(childName);
  if(!bone?.isBone||!child?.isBone)throw Error("Missing stance joint "+name);
  root.updateMatrixWorld(true);
  const from=child.getWorldPosition(new T.Vector3()).sub(bone.getWorldPosition(new T.Vector3())).normalize();
  const to=new T.Vector3(...direction).normalize();
  const q=new T.Quaternion().setFromUnitVectors(from,to);
  const world=bone.getWorldQuaternion(new T.Quaternion()).premultiply(q);
  bone.quaternion.copy(bone.parent.getWorldQuaternion(new T.Quaternion()).invert().multiply(world)).normalize();
 }
 for(const [side,ids] of [["L",[20,21,22,23,33,34,35,36]],["R",[25,26,27,28,37,38,39,40]]]){
  const suffix=i=>"_"+String(i).padStart(3,"0");
  const b=(name,i)=>"Bip01_"+side+"_"+name+suffix(i);
  const z=side==="L"?1:-1;
  aim(b("UpperArm",ids[0]),b("Forearm",ids[1]),[-.22,-1,z*.04]);
  aim(b("Forearm",ids[1]),b("Hand",ids[2]),[.12,-1,0]);
  aim(b("Hand",ids[2]),b("Finger0",ids[3]),[.87,-.30,0]);
  aim(b("Thigh",ids[4]),b("Calf",ids[5]),[.62,-.82,z*.05]);
  aim(b("Calf",ids[5]),b("HorseLink",ids[6]),[-.68,-.86,0]);
  aim(b("HorseLink",ids[6]),b("Foot",ids[7]),[.31,-1,0]);
 }
 root.updateMatrixWorld(true);
}

export function candidateLeopard(asset,scene){
 const outer=new T.Group(),root=rigInstance(asset.scene,new T.Sphere(new T.Vector3(),150));
 outer.add(root);scene.add(outer);
 const meshes=[];root.traverse(o=>{if(o.isSkinnedMesh)meshes.push(o)});
 if(meshes.length!==1||meshes[0].skeleton.bones.length!==47)throw Error("Unexpected leopard donor rig");
 const clip=asset.animations.find(a=>a.name==="CINEMA_4D_Principal");
 if(!clip?.tracks.length)throw Error("Missing authored run");
 // Establish neutral pose from actual inverse bind matrices rather than the
 // stretched first frame exported from the run action. Cache independent bones.
 meshes[0].skeleton.pose();root.updateMatrixWorld(true);standingPose(root);
 const joints=meshes[0].skeleton.bones,neutral=joints.map(b=>({p:b.position.clone(),q:b.quaternion.clone(),s:b.scale.clone()}));
 const neutralBox=new T.Box3().setFromObject(root,true),neutralSize=neutralBox.getSize(new T.Vector3());
 if(!Number.isFinite(neutralSize.length())||neutralSize.length()<=0)throw Error("Invalid leopard bounds");
 const scale=1.6/Math.max(neutralSize.x,neutralSize.z);outer.scale.setScalar(scale);
 const pelvis=root.getObjectByName("Bip01_Pelvis_05");
 if(!pelvis)throw Error("Missing pelvis");
 outer.updateMatrixWorld(true);
 const origin=outer.worldToLocal(pelvis.getWorldPosition(new T.Vector3())),rootHome=root.position.clone();
 const mixer=new T.AnimationMixer(root),action=mixer.clipAction(clip);action.play();action.paused=true;
 const clock=leopardGaitClock(clip.duration),point=new T.Vector3();
 function pose(dt,speed,mode){
  const g=clock(dt,speed,mode);
  // Reset to bind first; mixer owns only authored tracks, then blend the
  // resulting sampled pose against the neutral. Avoid previous-frame drift.
  for(const [i,b] of joints.entries()){b.position.copy(neutral[i].p);b.quaternion.copy(neutral[i].q);b.scale.copy(neutral[i].s)}
  action.time=g.time;mixer.update(0);
  for(const [i,b] of joints.entries()){b.position.lerp(neutral[i].p,1-g.weight);b.quaternion.slerp(neutral[i].q,1-g.weight);b.scale.lerp(neutral[i].s,1-g.weight)}
  root.position.copy(rootHome);outer.position.y=0;outer.updateMatrixWorld(true);
  const drift=outer.worldToLocal(pelvis.getWorldPosition(new T.Vector3())).sub(origin);
  root.position.x-=drift.x;root.position.z-=drift.z;
  outer.updateMatrixWorld(true);meshes[0].skeleton.update();
  let min=Infinity;
  for(let i=0;i<meshes[0].geometry.attributes.position.count;i++){
    meshes[0].getVertexPosition(i,point).applyMatrix4(meshes[0].matrixWorld);
    if(![point.x,point.y,point.z].every(Number.isFinite))throw Error("Nonfinite leopard skin");
    min=Math.min(min,point.y);
  }
  outer.position.y=-min;outer.updateMatrixWorld(true);
  return g;
 }
 pose(0,0,"watch");
 return {root:outer,meshes,pose,neutralSize,clipDuration:clip.duration,dispose(){mixer.stopAllAction();mixer.uncacheRoot(root);for(const m of meshes)releaseSkin(m);outer.removeFromParent();}};
}

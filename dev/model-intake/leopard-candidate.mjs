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
export function candidateLeopard(asset,scene){
 const outer=new T.Group(),root=rigInstance(asset.scene,new T.Sphere(new T.Vector3(),150));
 outer.add(root);scene.add(outer);
 const meshes=[];root.traverse(o=>{if(o.isSkinnedMesh)meshes.push(o)});
 if(meshes.length!==1||meshes[0].skeleton.bones.length!==47)throw Error("Unexpected leopard donor rig");
 const clip=asset.animations.find(a=>a.name==="CINEMA_4D_Principal");
 if(!clip?.tracks.length)throw Error("Missing authored run");
 // Establish neutral pose from actual inverse bind matrices rather than the
 // stretched first frame exported from the run action. Cache independent bones.
 meshes[0].skeleton.pose();root.updateMatrixWorld(true);
 const joints=meshes[0].skeleton.bones,neutral=joints.map(b=>({p:b.position.clone(),q:b.quaternion.clone(),s:b.scale.clone()}));
 const neutralBox=new T.Box3().setFromObject(root,true),neutralSize=neutralBox.getSize(new T.Vector3());
 if(!Number.isFinite(neutralSize.length())||neutralSize.length()<=0)throw Error("Invalid leopard bounds");
 const scale=1.6/Math.max(neutralSize.x,neutralSize.z);outer.scale.setScalar(scale);
 const mixer=new T.AnimationMixer(root),action=mixer.clipAction(clip);action.play();action.paused=true;
 const clock=leopardGaitClock(clip.duration),point=new T.Vector3();
 function pose(dt,speed,mode){
  const g=clock(dt,speed,mode);
  // Reset to bind first; mixer owns only authored tracks, then blend the
  // resulting sampled pose against the neutral. Avoid previous-frame drift.
  for(const [i,b] of joints.entries()){b.position.copy(neutral[i].p);b.quaternion.copy(neutral[i].q);b.scale.copy(neutral[i].s)}
  action.time=g.time;mixer.update(0);
  for(const [i,b] of joints.entries()){b.position.lerp(neutral[i].p,1-g.weight);b.quaternion.slerp(neutral[i].q,1-g.weight);b.scale.lerp(neutral[i].s,1-g.weight)}
  outer.position.y=0;outer.updateMatrixWorld(true);meshes[0].skeleton.update();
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

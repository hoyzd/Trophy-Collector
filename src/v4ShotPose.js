import * as T from "../vendor/three.module.min.js";

// Fictional game-space coordinates only. The normalized classifier frame
// follows the animated Spine joint rather than the stationary actor root.
export function bindShotFrame(root,spine,torso){
 root.updateMatrixWorld(true);
 return spine.matrixWorld.clone().invert().multiply(root.matrixWorld)
  .multiply(new T.Matrix4().compose(torso.position,new T.Quaternion(),torso.scale));
}
export function shotFrameMatrix(model){
 const spine=model.shotSpine??model.bone?.("Spine");
 if(!spine||!model.shotFrame)return null;
 model.root.updateMatrixWorld(true);
 return spine.matrixWorld.clone().multiply(model.shotFrame);
}
const rounded=x=>Math.round(x*100000)/100000;
const nameOK=x=>typeof x==="string"&&/^[A-Za-z0-9_.-]{1,40}$/.test(x);
const finite=(x,n)=>typeof x==="number"&&Number.isFinite(x)&&Math.abs(x)<=n;
const vec=(v,n)=>Array.isArray(v)&&v.length===3&&v.every(x=>finite(x,n));
function bonesOf(model){
 const bones=[];model.root.traverse(o=>{if(o.isBone)bones.push(o)});
 return bones;
}
export const deerShotRig=rig=>["buck-1","mule-1","antelope-1"].includes(rig);
// Explicit model revisions only. Archived contacts with no recorded pose
// stay on the original inspection path, even if the species is supported now.
const importedRigs=new Set([
 "zebra-1","wildebeest-1","warthog-1","lion-1","cheetah-1",
 "okapi-1","giraffe-1","elk-1","moose-1","elephant-1","buffalo-2","bushpig-2","ostrich-2","crocodile-2","hippo-1"
]);
export const sharedShotRig=rig=>deerShotRig(rig)||importedRigs.has(rig);
export function validShotPose(p){
 if(!p||p.version!==1||!sharedShotRig(p.rig)||!Array.isArray(p.bones)||p.bones.length<1||p.bones.length>48||
    !finite(p.range,900)||p.range<=0||(p.interior!==undefined&&!vec(p.interior,10))||
    (p.damage!==undefined&&(!finite(p.damage,10000)||p.damage<0)))return false;
 const seen=new Set();
 for(const r of p.bones){
  if(!Array.isArray(r)||r.length!==8||!nameOK(r[0])||seen.has(r[0])||
     !r.slice(1,4).every(x=>finite(x,10))||!r.slice(4).every(x=>finite(x,1.001))||
     Math.abs(r.slice(4).reduce((sum,x)=>sum+x*x,0)-1)>.002)return false;
  seen.add(r[0]);
 }
 // The hippo clip has a segmented back. Its forward torso joint drives
 // the classifier and must survive a round trip along with the jaw.
 if(p.rig==="hippo-1")return seen.size===33&&seen.has("Body1_010")&&seen.has("HeadJaw_019");
 if(p.rig==="crocodile-2")return seen.size===19&&seen.has("Spine")&&seen.has("Jaw");
 return seen.has("Spine");
}
export function captureShotPose(model,range,interior,rig=model.bodyVersion??"buck-1"){
 const bones=bonesOf(model).map(b=>[b.name,...b.position.toArray().map(rounded),...b.quaternion.toArray().map(rounded)]);
 const p={version:1,rig,range:rounded(range),bones,...(interior?{interior:interior.toArray().map(rounded)}:{})};
 return validShotPose(p)?p:null;
}
// The classifier stores the internal point relative to the hit joint.
// Freeze it in the same actor-local coordinates as the surface contact
// before any subsequent animation, collapse or travel can move that joint.
export function recordShotPose(model,part,impact,range){
 if(!sharedShotRig(model.bodyVersion)||!model.shotFrame)return;
 const inside=impact.inside?model.root.worldToLocal(part.localToWorld(new T.Vector3(...impact.inside))):null;
 const pose=captureShotPose(model,range,inside);
 if(pose)impact.shotPose=pose;
}
export function restoreShotPose(model,p,rig=model.bodyVersion??"buck-1"){
 if(!validShotPose(p)||p.rig!==rig)return false;
 const bones=bonesOf(model),byName=new Map(bones.map(b=>[b.name,b]));
 if(bones.length!==p.bones.length||byName.size!==bones.length||p.bones.some(r=>!byName.has(r[0])))return false;
 // Validate all joints before modifying any; never partly apply a pose.
 for(const [name,x,y,z,qx,qy,qz,qw] of p.bones){
  const b=byName.get(name);b.position.set(x,y,z);b.quaternion.set(qx,qy,qz,qw).normalize();
 }
 model.root.updateMatrixWorld(true);
 return true;
}
export function shotRigLinks(model,rig=model.bodyVersion){
 model.root.updateMatrixWorld(true);
 // Keep helper joints in the saved pose, but never draw lines from
 // the feet to the animation origin, or present the tongue as a bone.
 const visible=b=>{
  if(rig==="hippo-1")return !/^(?:_rootJoint|Root_|Back_|[BF]FeetIK_|Tongue|Eye_)/.test(b.name);
  // These controls run above the tail. Its visible curve follows
  // offset points in each moving joint's local frame instead.
  if(rig==="crocodile-2")return !["Tail","TailMid","Brush"].includes(b.name);
  return true;
 };
 return bonesOf(model).filter(b=>b.parent?.isBone&&visible(b)).map(b=>[
  model.root.worldToLocal(b.parent.getWorldPosition(new T.Vector3())),
  model.root.worldToLocal(b.getWorldPosition(new T.Vector3()))
 ]);
}

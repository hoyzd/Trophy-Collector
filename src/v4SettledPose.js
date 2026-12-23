// Field recovery appearance only. Never use this pose as contact, damage,
// trophy qualification or replay evidence; each recorded shot has its own pose.
import {captureShotPose,restoreShotPose,validShotPose} from "./v4ShotPose.js";
const orders=new Set(["XYZ","YXZ","ZXY","ZYX","YZX","XZY"]);
const bound=(n,m)=>Number.isFinite(n)&&Math.abs(n)<=m;
const yaw=n=>Math.atan2(Math.sin(n),Math.cos(n));
const asJointPose=p=>({version:1,rig:p.rig,range:1,bones:p.bones});
export function validSettledPose(p,rig,anchor){
 return !!p&&typeof p==="object"&&!Array.isArray(p)&&Object.keys(p).every(k=>["version","rig","y","rotation","bones"].includes(k))&&
  p.version===1&&p.rig===rig&&bound(p.y,200)&&Array.isArray(p.rotation)&&p.rotation.length===4&&
  p.rotation.slice(0,3).every(n=>bound(n,Math.PI*2))&&orders.has(p.rotation[3])&&
  Number.isFinite(anchor?.yaw)&&Math.abs(yaw(p.rotation[1]-anchor.yaw))<.00001&&validShotPose(asJointPose(p));
}
export function captureSettledPose(actor){
 if(actor?.mode!=="down"||actor.settled!==true||!(actor.hp<=0)||!actor.root?.traverse)return null;
 const r=actor.root.rotation;
 const jointPose=captureShotPose(actor,1);
 if(!jointPose)return null;
 const p={version:1,rig:actor.bodyVersion,y:actor.root.position.y,rotation:[r.x,yaw(r.y),r.z,r.order],bones:jointPose.bones};
 return validSettledPose(p,actor.bodyVersion,{yaw:r.y})?p:null;
}
export function restoreSettledPose(actor,p,anchor){
 if(actor?.mode!=="down"||!(actor.hp<=0)||!actor.root?.traverse||
   !validSettledPose(p,actor.bodyVersion,anchor)||!bound(anchor.x,1000)||!bound(anchor.z,1000))return false;
 if(!restoreShotPose(actor,asJointPose(p)))return false;
 actor.root.position.set(anchor.x,p.y,anchor.z);
 actor.root.rotation.set(...p.rotation);actor.root.updateMatrixWorld(true);
 actor.settled=true;
 return true;
}
// Normalizing a five-decimal quaternion on restore can shift its re-capture
// by one least-significant digit. Keep the original immutable snapshot when
// the rendered transforms remain equivalent at the capture precision.
export function equivalentSettledPose(a,b){
 const near=(x,y)=>Math.abs(x-y)<=.00002;
 return !!a&&!!b&&a.version===b.version&&a.rig===b.rig&&near(a.y,b.y)&&
  a.rotation[3]===b.rotation[3]&&a.rotation.slice(0,3).every((n,i)=>Math.abs(yaw(n-b.rotation[i]))<=.00002)&&
  a.bones.length===b.bones.length&&a.bones.every((r,i)=>r[0]===b.bones[i][0]&&r.slice(1).every((n,j)=>near(n,b.bones[i][j+1])));
}

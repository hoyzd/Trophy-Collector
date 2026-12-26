import test from "node:test";
import assert from "node:assert/strict";
import * as T from "../vendor/three.module.min.js";
import {bindShotFrame,shotFrameMatrix,captureShotPose,restoreShotPose,validShotPose,shotRigLinks,recordShotPose} from "../src/v4ShotPose.js";
import {validContact} from "../src/impact.js";
function fixture(){
 const root=new T.Group(),spine=new T.Bone(),neck=new T.Bone();
 spine.name="Spine";neck.name="Neck";spine.position.set(0,.7,0);neck.position.set(.3,.1,0);
 root.add(spine);spine.add(neck);root.scale.setScalar(1.7);root.rotation.y=.8;
 const torso={position:new T.Vector3(0,.75,0),scale:new T.Vector3(.5,.24,.19)};
 return {root,bone:n=>root.getObjectByName(n),shotFrame:bindShotFrame(root,spine,torso),torso,spine,neck};
}
test("classifier frame follows spine pose and actor transform",()=>{
 const m=fixture(),world=shotFrameMatrix(m),origin=new T.Vector3().applyMatrix4(world);
 assert.ok(origin.distanceTo(m.root.localToWorld(m.torso.position.clone()))<1e-9);
 m.spine.rotation.z=.23;m.spine.position.y-=.12;
 const rotated=shotFrameMatrix(m);
 assert.ok(origin.distanceTo(new T.Vector3().applyMatrix4(rotated))>.1);
 const p=new T.Vector3(.2,.1,.3);assert.ok(p.clone().applyMatrix4(rotated).applyMatrix4(rotated.clone().invert()).distanceTo(p)<1e-9);
});
test("saved rig pose round trips and wrong rig cannot partly modify the viewer",()=>{
 const m=fixture();m.spine.rotation.z=.3;m.neck.rotation.y=.4;
 const pose=captureShotPose(m,42,new T.Vector3(.1,.7,0));assert.ok(validShotPose(pose));
 const copy=JSON.parse(JSON.stringify(pose));const original=m.neck.quaternion.clone();
 m.neck.rotation.y=0;assert.ok(restoreShotPose(m,copy));assert.ok(m.neck.quaternion.angleTo(original)<.0001);
 const bad={...copy,bones:copy.bones.map(r=>r[0]==="Neck"?["Missing",...r.slice(1)]:r)};
 const before=m.neck.quaternion.clone();assert.equal(restoreShotPose(m,bad),false);assert.ok(before.angleTo(m.neck.quaternion)<1e-7);
 assert.equal(shotRigLinks(m).length,1);
});
test("legacy contacts remain valid and malformed optional shot records fail closed",()=>{
 const m=fixture(),hit={path:[0],point:[0,0,0],contact:[0,.7,0],direction:[0,0,1]};
 assert.ok(validContact(hit));const shotPose=captureShotPose(m,42,null);assert.ok(validContact({...hit,shotPose}));
 for(const p of [{...shotPose,version:2},{...shotPose,range:-1},{...shotPose,bones:[...shotPose.bones,...shotPose.bones]},{...shotPose,interior:[Infinity,0,0]},{...shotPose,damage:-1}])assert.equal(!!validContact({...hit,shotPose:p}),false);
});

test("shared rig replays require the exact saved model revision",()=>{
 for(const rig of ["buck-1","mule-1","antelope-1"]){
  const m=fixture();m.bodyVersion=rig;m.neck.rotation.z=.37;
  const pose=captureShotPose(m,31,new T.Vector3(.2,.6,0));
  assert.ok(validShotPose(pose));assert.equal(pose.rig,rig);
  m.neck.rotation.z=0;
  assert.equal(restoreShotPose(m,pose,rig==="buck-1"?"mule-1":"buck-1"),false);
  assert.equal(m.neck.rotation.z,0);
  assert.equal(restoreShotPose(m,JSON.parse(JSON.stringify(pose))),true);
  assert.ok(Math.abs(m.neck.rotation.z-.37)<.0001);
 }
 const m=fixture();m.bodyVersion="lion-future";assert.equal(captureShotPose(m,30,null),null);
});

test("imported rig replays preserve their own named joints and animated torso frame",()=>{
 for(const rig of ["zebra-1","wildebeest-1","warthog-1","lion-1","cheetah-1","okapi-1","giraffe-1","elk-1","moose-1","buffalo-2","bushpig-2","elephant-1","ostrich-2"]){
  const m=fixture();m.bodyVersion=rig;m.shotSpine=m.spine;delete m.bone;
  const before=shotFrameMatrix(m);
  m.spine.position.y+=.2;m.neck.rotation.z=.4;
  assert.ok(new T.Vector3().applyMatrix4(before).distanceTo(new T.Vector3().applyMatrix4(shotFrameMatrix(m)))>.1);
  const pose=captureShotPose(m,32,new T.Vector3(.1,.2,0));
  assert.ok(validShotPose(pose));assert.equal(pose.rig,rig);
  m.neck.rotation.z=0;
  assert.equal(restoreShotPose(m,pose,"buck-1"),false);
  assert.equal(m.neck.rotation.z,0);
  assert.ok(restoreShotPose(m,JSON.parse(JSON.stringify(pose))));
  assert.ok(Math.abs(m.neck.rotation.z-.4)<.0001);
  assert.equal(shotRigLinks(m).length,1);
 }
});

test("recorded interior stays in actor space after movement, unsupported revisions stay legacy",()=>{
 const m=fixture();
 m.bodyVersion="moose-1";
 m.root.position.set(-27,4,6);
 m.neck.rotation.y=.55;
 const hit={inside:[.1,.01,-.05]};
 const expected=m.root.worldToLocal(m.neck.localToWorld(new T.Vector3(...hit.inside)));
 recordShotPose(m,m.neck,hit,27);
 m.neck.rotation.y=-1;
 m.root.position.x+=3;
 assert.ok(expected.distanceTo(new T.Vector3(...hit.shotPose.interior))<1e-5);
 const external={};
 recordShotPose(m,m.neck,external,26);
 assert.equal(external.shotPose.interior,undefined);
 for(const bodyVersion of ["buffalo-1","bushpig-1","ostrich-1","ostrich-3","moose-2",undefined]){
  const legacy={};m.bodyVersion=bodyVersion;
  recordShotPose(m,m.neck,legacy,26);
  assert.deepEqual(legacy,{});
 }
});

test("river rigs require the complete pose, including jaw and hidden controls",()=>{
 for(const [rig,count,torso,jaw] of [["crocodile-2",19,"Spine","Jaw"],["hippo-1",33,"Body1_010","HeadJaw_019"]]){
  const m=fixture();
  m.bodyVersion=rig;m.shotSpine=m.spine;m.spine.name=torso;m.neck.name=jaw;
  const controls=["FFeetIK_l_029","BFeetIK_r_031","Eye_l_024","Tongue1_020","Back_02","Root_01"];
  for(let i=0;i<count-2;i++){
   const b=new T.Bone();
   b.name=rig==="hippo-1"&&controls[i]||"Joint"+i;
   m.spine.add(b);
  }
  const hit={};
  m.neck.rotation.x=.41;
  recordShotPose(m,m.neck,hit,25);
  const p=hit.shotPose;
  assert.equal(p.bones.length,count);
  assert.equal(shotRigLinks(m).length,count-1-(rig==="hippo-1"?controls.length:0));
  assert.equal(validShotPose({...p,bones:p.bones.slice(0,-1)}),false);
  const corrupted=structuredClone(p);
  corrupted.bones[1][0]="UnknownJaw";
  assert.equal(validShotPose(corrupted),false);
  m.neck.rotation.x=0;
  const mismatch=structuredClone(p);
  mismatch.bones.at(-1)[0]="UnknownJoint";
  assert.equal(restoreShotPose(m,mismatch),false);
  assert.equal(m.neck.rotation.x,0);
  assert.ok(restoreShotPose(m,JSON.parse(JSON.stringify(p))));
  assert.ok(Math.abs(m.neck.rotation.x-.41)<.0001);
  for(const old of ["crocodile-1","hippo-2"])assert.equal(validShotPose({...p,rig:old}),false);
 }
});

import * as T from "../vendor/three.module.min.js";
import {deerShotRig,shotRigLinks} from "./v4ShotPose.js";

// Decorative, game-rig-aligned skeleton. These meshes are not additional
// damage volumes. The classifier remains the single source of hit results.
export function xraySkeleton(model,frame,group,rig="buck-1"){
 const root=model.root,inverse=root.matrixWorld.clone().invert();
 const local=inverse.clone().multiply(frame),up=new T.Vector3(0,1,0);
 const joint=name=>{const b=model.bone?.(name);return b?b.getWorldPosition(new T.Vector3()).applyMatrix4(inverse):null};
 const point=(x,y,z)=>new T.Vector3(x,y,z).applyMatrix4(local);
 let count=0;
 function mesh(geometry,opacity=.76){
  const o=new T.Mesh(geometry,new T.MeshBasicMaterial({color:0xe6e2ce,transparent:true,opacity,depthTest:false,depthWrite:false}));
  o.renderOrder=7;group.add(o);count++;return o;
 }
 function link(a,b,r=.012){
  if(!a||!b)return;
  const d=b.clone().sub(a),length=d.length();if(length<.001)return;
  const o=mesh(new T.CylinderGeometry(r*.72,r,length,7,1));
  o.position.copy(a).lerp(b,.5);o.quaternion.setFromUnitVectors(up,d.normalize());
 }
 function ball(p,r){if(!p)return;const o=mesh(new T.SphereGeometry(r,8,6));o.position.copy(p)}
 function curve(points,r=.006,opacity=.66){
  if(points.length<2)return;
  mesh(new T.TubeGeometry(new T.CatmullRomCurve3(points),Math.max(8,points.length*2),r,5,false),opacity);
 }
 if(deerShotRig(rig)){
 for(const side of ["Left","Right"])for(const front of [true,false]){
  const base=front?"Front":"Rear",names=[base+"Upper",base+(front?"Elbow":"Stifle"),base+"Lower",base+"Foot"];
  const p=names.map(n=>joint(n+side));
  for(let i=0;i<p.length-1;i++){link(p[i],p[i+1],i===0?.018:.010);ball(p[i],i===0?.022:.014)}
  ball(p.at(-1),.012);
 }
 link(joint("Spine"),joint("Neck"),.022);
 link(joint("Neck"),joint("Skull"),.018);
 link(joint("Spine"),joint("Tail"),.012);
 }else{
  for(const [a,b] of shotRigLinks(model,rig)){link(a,b,.012);ball(a,.016);}
 }
 // Lengths below are local to the archived mesh revisions. Anchor both
 // jaws independently so opening the mouth does not move the snout.
 const at=(name,x,y,z)=>new T.Vector3(x,y,z).applyMatrix4(root.getObjectByName(name).matrixWorld).applyMatrix4(inverse);
 if(rig==="crocodile-2"){
  for(const side of [-1,1]){
   curve([at("Head",.048*side,0,0),at("Head",.054*side,.003,-.15),at("Head",.023*side,-.01,-.33)],.009);
   curve([at("Jaw",.058*side,0,0),at("Jaw",.045*side,-.038,-.18),at("Jaw",.018*side,-.044,-.37)],.007);
  }
  const tail=[at("Tail",0,-.083,0),at("TailMid",0,-.098,0),at("Brush",0,-.105,0)];
  curve([at("Spine",0,-.039,0),...tail,at("Brush",0,-.12,.205)],.007);
  for(const p of tail)ball(p,.011);
 }
 if(rig==="hippo-1"){
  for(const side of [-1,1]){
   curve([at("Head_018",.36*side,.3,0),at("HeadTop_023",.49*side,.45,0),at("HeadTop_023",.47*side,1.18,0)],.022);
   curve([at("HeadJaw_019",.38*side,.05,0),at("HeadJaw_019",.52*side,.65,.24),at("HeadJaw_019",.4*side,1.17,.17)],.017);
  }
 }
 if(rig==="ostrich-2"){
  // Follow the articulated neck, wing and two-toed foot transforms from
  // the second revision. Offsets are in that mesh's local bind units.
  const skull=at("Head",.027,.01,0);
  ball(skull,.051);
  link(skull,at("Head",.242,-.015,0),.022);
  for(const side of [-1,1]){
   const suffix=side===1?"L":"R",foot="Hind"+suffix+"Foot",wing="Wing"+suffix;
   const toe=at(foot,.01,-.031,0);
   link(at(foot,0,0,0),toe,.015);
   link(toe,at(foot,.205,-.043,.008*side),.013);
   link(toe,at(foot,.134,-.04,.074*side),.009);
   curve([at(wing,0,0,0),at(wing,-.14,.025,side*.042),at(wing,-.32,-.04,side*.025)],.009);
  }
 }
 // Stylized vertebrae and ribs in the same virtual torso frame.
 const spine=Array.from({length:11},(_,i)=>point(-.79+i*.15,.61+.06*Math.sin(i*.34),0));
 for(let i=0;i<spine.length;i++){ball(spine[i],.018);if(i)link(spine[i-1],spine[i],.011)}
 for(let rib=0;rib<8;rib++){
  const x=-.44+rib*.135,shape=.78+.14*Math.sin(rib*Math.PI/8);
  for(const side of [-1,1])curve(Array.from({length:10},(_,i)=>{
    const a=i*Math.PI*.86/9;return point(x-.09*Math.sin(a),.12+.53*Math.cos(a),side*shape*.68*Math.sin(a));
   }),.0058);
 }
 curve([point(-.32,-.39,0),point(.04,-.43,0),point(.49,-.37,0)],.008);
 const head=deerShotRig(rig)?model.bone?.("Skull"):null;
 if(head){
  const headLocal=inverse.clone().multiply(head.matrixWorld);
  const hp=(x,y,z)=>new T.Vector3(x,y,z).applyMatrix4(headLocal);
  const o=mesh(new T.SphereGeometry(1,12,8),.68);
  o.matrixAutoUpdate=false;o.matrix.copy(headLocal).multiply(new T.Matrix4().compose(new T.Vector3(.035,.008,0),new T.Quaternion(),new T.Vector3(.067,.057,.049)));
  for(const side of [-1,1])curve([hp(-.014,-.025,side*.032),hp(.048,-.046,side*.035),hp(.114,-.048,side*.021)],.008);
 }
 return count;
}

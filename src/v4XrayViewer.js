import * as T from "../vendor/three.module.min.js";
import {volumes} from "./impact.js";
import {captureShotPose,restoreShotPose,shotFrameMatrix,validShotPose,sharedShotRig} from "./v4ShotPose.js";
import {xraySkeleton} from "./v4XraySkeleton.js";

// Replay the saved game rig, not an invented anatomical or ballistic video.
// The only drawn solid internal shapes are the game's existing damage volumes.
function contactTexture(){
 const canvas=document.createElement("canvas");
 canvas.width=canvas.height=64;
 const ctx=canvas.getContext("2d");
 for(const [radius,color] of [[31,"#281e13"],[27,"#ffcf58"],[17,null],[11,"#281e13"],[7,"#ffc24d"]]){
  ctx.globalCompositeOperation=color?"source-over":"destination-out";
  ctx.fillStyle=color??"#fff";
  ctx.beginPath();ctx.arc(32,32,radius,0,2*Math.PI);ctx.fill();
 }
 const map=new T.CanvasTexture(canvas);
 map.colorSpace=T.SRGBColorSpace;
 return map;
}
export function xrayViewer(view,report,spec){
 const model=view.model,root=model.root;
 const rig=report.bodyVersion;
 if(!sharedShotRig(rig)||!model.shotFrame||!model.meshes?.length)return null;
 const frames=(report.impacts??[]).flatMap((h,i)=>validShotPose(h.shotPose)&&h.shotPose.rig===rig?[{hit:h,index:i}]:[]);
 const normal=captureShotPose(model,1,null,rig);
 if(!frames.length||!normal)return null;
 const originals=model.meshes.map(m=>[m,m.material]);
 const skin=new T.MeshBasicMaterial({color:0xa8d5dd,transparent:true,opacity:.17,depthWrite:false,side:T.DoubleSide});
 const group=new T.Group();group.name="Recorded X-ray";root.add(group);group.visible=false;
 let index=0,active=false,marker;
 function clear(){
  for(const o of [...group.children]){
   group.remove(o);o.geometry?.dispose();o.material?.dispose();
  }
 }
 function hide(){
  if(!active)return;
  active=false;group.visible=false;clear();
  view.canvas.dataset.xray="normal";
  delete view.canvas.dataset.xrayBones;
  for(const [m,material] of originals)m.material=material;
  restoreShotPose(model,normal,rig);view.draw();
 }
 function line(points,color,opacity=1,segments=false){
  const geometry=new T.BufferGeometry().setFromPoints(points);
  const material=new T.LineBasicMaterial({color,transparent:true,opacity,depthTest:false,depthWrite:false});
  const object=segments?new T.LineSegments(geometry,material):new T.Line(geometry,material);
  object.renderOrder=8;group.add(object);
 }
 function show(next=index){
  const chosen=(next+frames.length)%frames.length,{hit,index:original}=frames[chosen];
  if(!restoreShotPose(model,hit.shotPose,rig)){hide();return null}
  const frame=shotFrameMatrix(model);
  if(!frame){hide();return null}
  const entering=!active;
  index=chosen;active=true;clear();group.visible=true;
  view.canvas.dataset.xray="active";
  for(const [m] of originals)m.material=skin;
  view.canvas.dataset.xrayBones=String(xraySkeleton(model,frame,group,rig));
  const local=root.matrixWorld.clone().invert().multiply(frame);
  for(const {zone,center,radii,color} of volumes){
   const selected=zone===hit.zone;
   const shape=new T.Mesh(new T.SphereGeometry(1,18,12),new T.MeshBasicMaterial({color,transparent:true,opacity:selected?.63:.19,depthWrite:false,depthTest:false}));
   shape.matrixAutoUpdate=false;
   shape.matrix.copy(local).multiply(new T.Matrix4().compose(new T.Vector3(...center),new T.Quaternion(),new T.Vector3(...radii)));
   shape.renderOrder=selected?6:5;group.add(shape);
  }
  const entry=new T.Vector3(...hit.contact),direction=new T.Vector3(...hit.direction).normalize();
  // A short incoming guide indicates saved direction, not an invented exit.
  line([entry.clone().addScaledVector(direction,-.2),entry],0xffd889,.8);
  if(hit.shotPose.interior)line([entry,new T.Vector3(...hit.shotPose.interior)],0xfff4bd);
  // Keep the contact legible above transparent bones on small displays.
  // A single screen-sized point stays anchored to the saved entry as we orbit.
  marker??=contactTexture();
  const dot=new T.Points(new T.BufferGeometry().setFromPoints([new T.Vector3()]),
    new T.PointsMaterial({map:marker,size:18,sizeAttenuation:false,transparent:true,depthTest:false,depthWrite:false}));
  dot.position.copy(entry);dot.renderOrder=10;group.add(dot);
  // Open on the entry flank and angle away from the incoming ray. Preserve
  // the player's orbit and zoom when stepping through subsequent contacts.
  if(entering){
   const flank=direction.z>0?Math.PI:0;
   const angle=direction.x*direction.z>0?-.48:.48;
   view.frame(flank+angle,.14,undefined,1);
  }else view.draw();
  const damage=hit.shotPose.damage;
  return "Recorded pose · Contact "+(original+1)+"/"+report.impacts.length+" · "+hit.zone+" · "+Math.round(hit.shotPose.range)+" m"+
   (damage===undefined?"":" · "+damage+" game damage (shot total)")+
   (hit.shotPose.interior?" · Recorded internal point":" · Surface contact only")+
   " · Virtual hit zones; no reconstructed exit.";
 }
 return {show,next:()=>show(index+1),previous:()=>show(index-1),hide,
  get active(){return active},dispose(){hide();clear();group.removeFromParent();marker?.dispose();skin.dispose()}};
}

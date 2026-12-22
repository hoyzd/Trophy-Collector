import {candidateMammalShape,candidateYouth} from "./v4ExpansionMammalShape.js";
import {bindShotFrame} from "./v4ShotPose.js";
import {expansionMammalModels} from "./v4ExpansionMammalModels.js";
import {candidateCoatShader} from "./v4ExpansionCandidateCoat.js";
import * as T from "../vendor/three.module.min.js";
import {rigInstance,releaseSkin,groundRig,rollRig} from "./rig.js";
// Actual imported and skinned GLBs, with four registered immutable revisions.
// Other entries are retained for review only until their morphology is complete.
const config=Object.freeze({
 "Bighorn sheep":{file:"bighorn-sheep",torso:[-.09,.56,.34,.22,.15]},
 "Dall sheep":{file:"dall-sheep",torso:[-.10,.56,.35,.21,.14]},
 "Mountain goat":{file:"mountain-goat",torso:[-.08,.61,.39,.23,.18]},
 "Mountain lion":{file:"mountain-lion",torso:[.03,.46,.36,.20,.13]},
 "Black bear":{file:"black-bear",torso:[-.09,.56,.55,.30,.24]},
 "Coyote":{file:"wild-coyote",torso:[.005,.37,.20,.13,.09]},
 "Red fox":{file:"red-fox",torso:[.025,.24,.15,.096,.067]},
 "Wild boar":{file:"wild-boar",torso:[-.08,.48,.41,.25,.20]},
 "Snowshoe hare":{file:"snowshoe-hare",torso:[-.025,.13,.10,.09,.07],hop:true},
 "Marmot":{file:"yellow-bellied-marmot",torso:[-.025,.20,.15,.15,.10],resting:true},
 "Gray wolf":{file:"gray-wolf",torso:[.02,.48,.32,.19,.14]},
 "Bobcat":{file:"bobcat",torso:[.01,.35,.21,.15,.12]},
 "Raccoon":{file:"raccoon",torso:[.03,.25,.16,.10,.105]},
 "Canada lynx":{file:"canada-lynx",torso:[.025,.39,.24,.17,.105]},
 "Wolverine":{file:"wild-wolverine",torso:[.01,.26,.16,.12,.11]},
 "Giant anteater":{file:"giant-anteater",torso:[.04,.49,.25,.18,.11]},
 "Black-tailed jackrabbit":{file:"black-tailed-jackrabbit",torso:[.018,.16,.105,.09,.08],hop:true},
 "Jaguar":{file:"jaguar",torso:[.018,.45,.34,.19,.14]},
 "Dingo":{file:"dingo",torso:[.016,.37,.24,.15,.10]}
});
export const expansionCandidateNames=Object.freeze(Object.keys(config));
export const expansionCandidateFile=name=>config[name]?.file??null;
const legs=["HindL","HindR","ForeL","ForeR"];
export function expansionCandidateModel(asset,scene,name,genes={},reviewRevision=null){
 const c=config[name];
 if(!c||!asset?.scene||!Array.isArray(asset.animations))throw Error("Missing candidate");
 const names=new Set(asset.animations.map(a=>a.name));
 if(!names.has("Idle")||!names.has("Alert")||(!c.resting&&(c.hop?!names.has("Hop"):!names.has("Walk")||!names.has("Run"))))throw Error("Missing required motion");
 const root=new T.Group(),body=rigInstance(asset.scene,new T.Sphere(new T.Vector3(0,.55,0),2),scene);
 root.add(body);scene.add(root);
 const bone=n=>body.getObjectByName(n),head=bone("Head"),neck=bone("Neck"),mesh=bone("Coat");
 if(!head||!neck||!mesh?.isSkinnedMesh||!bone("Spine"))throw Error("Invalid candidate skeleton");
 const shape=candidateMammalShape(name,genes),{unit,frame,chest}=shape;
 body.scale.set(frame,1,chest);root.scale.setScalar(unit);
 // Review-only Bighorn sexual dimorphism: rams have thick necks, ewes
 // and lambs slimmer. Counter-scale the head so its exact measured horn
 // socket geometry stays anchored in the physical reference frame.
 if(name==="Bighorn sheep"&&shape.neckWidth){neck.scale.z=shape.neckWidth;head.scale.set(shape.head[0],shape.head[1],shape.head[2]/shape.neckWidth);}
 else head.scale.set(...shape.head);
 if(name==="Mountain goat"&&mesh.morphTargetDictionary?.shortBeard!==undefined){
  const youth=candidateYouth(genes),short=genes.sex==="Female"?.47:0;
  mesh.morphTargetInfluences[mesh.morphTargetDictionary.shortBeard]=Math.min(1,short+(1-short)*youth);
 }
 for(const suffix of ["L","R"]){const ear=bone("Ear"+suffix);if(ear)ear.scale.setScalar(shape.ear);}
 mesh.castShadow=true;mesh.receiveShadow=true;
 // Real inherited coat variants share the source texture. Require separate
 // visual approval of the palette before permitting rare live phenotypes.
 mesh.geometry.computeBoundingBox();
 candidateCoatShader(mesh.material,genes,mesh.geometry.boundingBox.max.y,name);
 const [x,y,rx,ry,rz]=c.torso;
 const torso={position:new T.Vector3(x*frame,y,0),scale:new T.Vector3(rx*frame,ry,rz*chest)};
 const mixer=new T.AnimationMixer(body),actions=new Map(asset.animations.map(clip=>[clip.name,mixer.clipAction(clip)]));
 let active=null,phase=0,disposed=false;
 function setMode(name){
  const next=actions.get(name)??actions.get("Idle");
  if(active===next)return;
  if(active)active.fadeOut(.12);
  next.reset().setEffectiveWeight(1).fadeIn(.12).play();active=next;
 }
 setMode("Idle");mixer.update(.12);
 function fieldPose(a,dt,trail,t,height){
  if(disposed)return;
  const speed=Math.max(0,a.velocity??0)/unit;
  const mode=c.resting?(a.mode==="alert"||a.mode==="watch"?"Alert":"Idle"):a.mode==="alert"||a.mode==="watch"?"Alert":speed>.08&&c.hop?"Hop":speed>1.8?"Run":speed>.08?"Walk":"Idle";
  setMode(mode);active.timeScale=mode==="Walk"?T.MathUtils.clamp(speed/.9,.5,1.65):mode==="Run"?T.MathUtils.clamp(speed/2.6,.6,1.65):mode==="Hop"?T.MathUtils.clamp(speed/1.6,.65,1.5):1;
  mixer.update(Math.max(0,Math.min(dt,.15)));
  groundRig(a,height);
  if(mode==="Hop"){
   // Staged spring posture reads the actual Hop clip clock.
   const cycle=(active.time/active.getClip().duration)%1;
   const flight=cycle<.25?0:Math.sin(Math.PI*(cycle-.25)/.75)**2;
   root.position.y+=unit*.09*flight;root.updateMatrixWorld(true);
  }
  if((mode==="Walk"||mode==="Run"||mode==="Hop")&&trail?.step){
   const prior=phase;phase+=dt*active.timeScale/active.getClip().duration;
   legs.forEach((leg,i)=>{const delay=i*.25;if(Math.floor(prior+delay)!==Math.floor(phase+delay))trail.step(a,bone(leg+"Foot").getWorldPosition(new T.Vector3()),t);});
  }
 }
 function skinZone(part,point){
  if(part===head||part.name.startsWith("Ear"))return "Head";
  if(part===neck)return "Neck";
  const q=point.clone().sub(torso.position).divide(torso.scale);
  if(Math.abs(q.x)<=1.1&&Math.abs(q.y)<=1.2&&Math.abs(q.z)<=1.6)return "Torso";
  return "Body";
 }
 root.updateMatrixWorld(true);
 const bodyVersion=reviewRevision===expansionMammalModels[name]?.revision?reviewRevision:undefined;
 const shotFrame=bodyVersion?bindShotFrame(root,bone("Spine"),torso):undefined;
 return {root,head,neck,bone,meshes:[mesh],torso,fieldPose,skinZone,collapse:rollRig,bodyVersion,shotFrame,
  restOnly:!!c.resting,reviewOnly:true,genes,
  dispose(){if(disposed)return;disposed=true;mixer.stopAllAction();mixer.uncacheRoot(body);root.removeFromParent();releaseSkin(mesh);}};
}

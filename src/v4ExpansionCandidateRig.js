import {crown} from "./anatomy.js";
import {formation} from "./trophy.js";
import {isAlternateRangiferReview,mountAlternateRangiferCrown} from "./v4CaribouSourceReview.js";
import {candidateMammalShape,candidateYouth} from "./v4ExpansionMammalShape.js";
import {bindShotFrame} from "./v4ShotPose.js";
import {expansionMammalModels} from "./v4ExpansionMammalModels.js";
import {candidateCoatShader} from "./v4ExpansionCandidateCoat.js";
import * as T from "../vendor/three.module.min.js";
import {rigInstance,releaseSkin,groundRig,groundSkinnedSupport,rollRig} from "./rig.js";
// Actual imported and skinned GLBs, with four registered immutable revisions.
// Other entries are retained for review only until their morphology is complete.
const config=Object.freeze({
 "Caribou":{file:"caribou",torso:[.02,.78,.48,.30,.19],nativeRangifer:true},
 "Musk ox":{file:"muskox",torso:[-.14,.75,.65,.44,.34]},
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
// Donor-intake batch has separate exact asset manifests. Native Rangifer
// is validated by its dedicated source and physical field review.
export const expansionCandidateNames=Object.freeze(Object.keys(config).filter(name=>!config[name].nativeRangifer&&name!=="Musk ox"));
export const expansionCandidateFile=name=>config[name]?.file??null;
const legs=["HindL","HindR","ForeL","ForeR"];
export function expansionCandidateModel(asset,scene,name,genes={},reviewRevision=null){
 const c=config[name];
 if(!c||!asset?.scene||!Array.isArray(asset.animations))throw Error("Missing candidate");
 const names=new Set(asset.animations.map(a=>a.name));
 const muskox=name==="Musk ox";
 if(muskox&&(genes?.muskoxHornRevision!==1||asset.parser?.json?.asset?.extras?.sourceSha256!=="7594d959bf3198fde5a62007febee754357d91bc3e57f6b01f127fa1991178ba"||asset.parser.json.asset.extras.reviewOnly!==true))throw Error("Invalid private Ovibos candidate");
 const alternate=c.nativeRangifer&&isAlternateRangiferReview(asset);
 if(c.nativeRangifer&&!alternate? !["idle","walk","trot","graze"].every(n=>names.has(n)):!names.has("Idle")||!names.has("Alert")||(!c.resting&&(c.hop?!names.has("Hop"):!names.has("Walk")||!names.has("Run"))))throw Error("Missing required motion");
 const root=new T.Group(),body=rigInstance(asset.scene,new T.Sphere(new T.Vector3(0,.55,0),2),scene);
 root.add(body);scene.add(root);
 const native=c.nativeRangifer&&!alternate,annotations={Head:"head",Neck:"neck",Coat:"reindeer",Spine:"spine",EarL:"ear_L",EarR:"ear_R",ForeLFoot:"front_hoof_L",ForeRFoot:"front_hoof_R",HindLFoot:"hind_hoof_L",HindRFoot:"hind_hoof_R"};
 const bone=n=>body.getObjectByName(native?(annotations[n]??n):n),head=bone("Head"),neck=bone("Neck"),mesh=bone("Coat");
 if(!head||!neck||!mesh?.isSkinnedMesh||!bone("Spine"))throw Error("Invalid candidate skeleton");
 const shape=candidateMammalShape(name,genes),{unit,frame,chest}=shape;
 if(native){body.rotation.y=Math.PI/2;body.scale.set(chest,1,frame);}else body.scale.set(frame,1,chest);root.scale.setScalar(unit);
 // Review-only Bighorn sexual dimorphism: rams have thick necks, ewes
 // and lambs slimmer. Counter-scale the head so its exact measured horn
 // socket geometry stays anchored in the physical reference frame.
 if(name==="Bighorn sheep"&&shape.neckWidth){neck.scale.z=shape.neckWidth;head.scale.set(shape.head[0],shape.head[1],shape.head[2]/shape.neckWidth);}
 else if(!native)head.scale.set(...shape.head);
 if(muskox&&mesh.morphTargetDictionary?.juvenileShortSkirt!==undefined){
  mesh.morphTargetInfluences[mesh.morphTargetDictionary.juvenileShortSkirt]=candidateYouth(genes);
  mesh.morphTargetInfluences[mesh.morphTargetDictionary.femaleShoulder]=genes.sex==="Female"?1:0;
  if(mesh.morphTargetDictionary.juvenileMuzzle!==undefined)mesh.morphTargetInfluences[mesh.morphTargetDictionary.juvenileMuzzle]=candidateYouth(genes);
 }
 if(name==="Mountain goat"&&mesh.morphTargetDictionary?.shortBeard!==undefined){
  const youth=candidateYouth(genes),short=genes.sex==="Female"?.47:0;
  mesh.morphTargetInfluences[mesh.morphTargetDictionary.shortBeard]=Math.min(1,short+(1-short)*youth);
 }
 for(const suffix of ["L","R"]){const ear=bone("Ear"+suffix);if(ear&&!native)ear.scale.setScalar(shape.ear);}
 mesh.castShadow=true;mesh.receiveShadow=true;
 // Real inherited coat variants share the source texture. Require separate
 // visual approval of the palette before permitting rare live phenotypes.
 mesh.geometry.computeBoundingBox();
 candidateCoatShader(mesh.material,genes,native?2:mesh.geometry.boundingBox.max.y,name,{nativeCentered:!!native});
 let crownRoot,updateNativeCrown=()=>{},crownSeatProof;
 if(muskox){
  root.updateMatrixWorld(true);crownRoot=crown(head,{name:"Musk ox",type:"bull",size:1.32},genes);crownRoot.matrixAutoUpdate=false;
  updateNativeCrown=()=>{const world=new T.Matrix4().compose(head.getWorldPosition(new T.Vector3()),head.getWorldQuaternion(new T.Quaternion()),new T.Vector3().setScalar(.01));crownRoot.matrix.copy(head.matrixWorld.clone().invert().multiply(world));crownRoot.updateMatrixWorld(true);};updateNativeCrown();
  const hornParts=formation({name:"Musk ox"},genes),ray=new T.Raycaster();
  crownSeatProof=()=>{mesh.skeleton.update();const forward=new T.Vector3(1,0,0).applyQuaternion(head.getWorldQuaternion(new T.Quaternion()));
   return hornParts.map(p=>{const rootPoint=new T.Vector3(...p.path[0]).applyMatrix4(crownRoot.matrixWorld);ray.set(rootPoint.clone().addScaledVector(forward,.14),forward.clone().negate());const hit=ray.intersectObject(mesh,false)[0];return hit?rootPoint.distanceTo(hit.point):null;});};
 }
 if(alternate){
  if(genes.caribouAntlerRevision!==2)throw Error("Alternate source requires its own review phenotype");
  root.updateMatrixWorld(true);const mount=mountAlternateRangiferCrown(head,mesh,genes);crownRoot=mount.root;crownSeatProof=mount.update;updateNativeCrown=mount.update;
 }
 if(native){
  if(genes?.caribouAntlerRevision!==1||asset.parser?.json?.extras?.sourceSha256!=="790273bb5c7b9204bf9537013c201c2b233e90db2be15e337f2821f083338ce3"||asset.parser.json.extras.reviewOnly!==true)throw Error("Unapproved original Rangifer phenotype");
  root.updateMatrixWorld(true);
  crownRoot=crown(head,{name:"Caribou",size:1.15,type:"deer"},genes);
  const restRotation=head.getWorldQuaternion(new T.Quaternion()).invert().multiply(root.getWorldQuaternion(new T.Quaternion()));
  crownRoot.matrixAutoUpdate=false;
  updateNativeCrown=()=>{
   const orientation=head.getWorldQuaternion(new T.Quaternion()).multiply(restRotation);
   const world=new T.Matrix4().compose(head.getWorldPosition(new T.Vector3()),orientation,new T.Vector3().setScalar(.01));
   crownRoot.matrix.copy(head.matrixWorld.clone().invert().multiply(world));
   crownRoot.updateMatrixWorld(true);
  };updateNativeCrown();
 }
 const groundContacts=native||alternate||muskox?[Array.from({length:mesh.geometry.attributes.position.count},(_,i)=>i).filter(i=>mesh.geometry.attributes.position.getY(i)<(native?-.41:.075))]:null;
 const [x,y,rx,ry,rz]=c.torso;
 const torso={position:new T.Vector3(x*frame,y,0),scale:new T.Vector3(rx*frame,ry,rz*chest)};
 const mixer=new T.AnimationMixer(body),actions=new Map(asset.animations.map(clip=>[clip.name,mixer.clipAction(clip)]));
 let active=null,phase=0,disposed=false;
 function setMode(name){
  const next=actions.get(name)??actions.get(native?"idle":"Idle");
  if(active===next)return;
  if(active)active.fadeOut(.12);
  next.reset().setEffectiveWeight(1).fadeIn(.12).play();active=next;
 }
 setMode(native?"idle":"Idle");mixer.update(.12);
 function fieldPose(a,dt,trail,t,height){
  if(disposed)return;
  const speed=Math.max(0,a.velocity??0)/unit;
  const mode=native?(a.mode==="graze"?"graze":speed>1.8?"trot":speed>.08?"walk":"idle"):c.resting?(a.mode==="alert"||a.mode==="watch"?"Alert":"Idle"):a.mode==="alert"||a.mode==="watch"?"Alert":speed>.08&&c.hop?"Hop":speed>1.8?"Run":speed>.08?"Walk":"Idle";
  setMode(mode);active.timeScale=mode==="walk"?T.MathUtils.clamp(speed/1.2,.45,1.65):mode==="trot"?T.MathUtils.clamp(speed/3.2,.6,1.45):mode==="Walk"?T.MathUtils.clamp(speed/.9,.5,1.65):mode==="Run"?T.MathUtils.clamp(speed/2.6,.6,1.65):mode==="Hop"?T.MathUtils.clamp(speed/1.6,.65,1.5):1;
  mixer.update(Math.max(0,Math.min(dt,.15)));
  groundRig(a,height);if(groundContacts)groundSkinnedSupport(a,height,groundContacts);updateNativeCrown();
  if(mode==="Hop"){
   // Staged spring posture reads the actual Hop clip clock.
   const cycle=(active.time/active.getClip().duration)%1;
   const flight=cycle<.25?0:Math.sin(Math.PI*(cycle-.25)/.75)**2;
   root.position.y+=unit*.09*flight;root.updateMatrixWorld(true);
  }
  if((mode==="Walk"||mode==="Run"||mode==="Hop"||mode==="walk"||mode==="trot")&&trail?.step){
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
 root.updateMatrixWorld(true);updateNativeCrown();
 const bodyVersion=!alternate&&!muskox&&reviewRevision===expansionMammalModels[name]?.revision?reviewRevision:undefined;
 const shotFrame=bodyVersion?bindShotFrame(root,bone("Spine"),torso):undefined;
 return {root,head,neck,bone,meshes:[mesh],torso,crownRoot,crownSeatProof,fieldPose,skinZone,collapse:rollRig,bodyVersion,shotFrame,
  restOnly:!!c.resting,reviewOnly:true,genes,
  dispose(){if(disposed)return;disposed=true;mixer.stopAllAction();mixer.uncacheRoot(body);root.removeFromParent();for(const o of crownRoot?.children??[]){o.geometry?.dispose();o.material?.dispose();}releaseSkin(mesh);}};
}

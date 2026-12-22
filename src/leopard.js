// Candidate only. Original "Leopard Animation Run" by GremorySaiyan, CC BY 4.0.
// https://sketchfab.com/3d-models/leopard-animation-run-5a36868106f843d4a24d87334f1550fe
// Uses the actual authored gallop clip and original bind pose; not a walk animation.
import * as T from "../vendor/three.module.min.js";
import {rigInstance,releaseSkin,groundRig} from "./rig.js";
export function leopardGaitClock(duration){
 if(!Number.isFinite(duration)||duration<=0)throw Error("Invalid run clip");
 let time=0,weight=0,walkPhase=0,walkWeight=0,feeding=0,resting=0,attention=0;
 const approach=(x,y,k,dt)=>y+(x-y)*Math.exp(-k*dt);
 return (dt,speed,mode)=>{
  if(!Number.isFinite(dt)||dt<0||dt>.25||!Number.isFinite(speed)||speed<0)throw Error("Invalid gait input");
  const stopped=["rest","bed","bedding","drink","feed","graze","watch","alert","down"].includes(mode);
  const velocity=stopped?0:speed;
  const run=["run","flee","charge","sprint","trot"].includes(mode);
  const wanted=run?T.MathUtils.smoothstep(velocity,.4,1.2):0;
  weight=approach(weight,wanted,8,dt);
  walkWeight=approach(walkWeight,T.MathUtils.smoothstep(velocity,.02,.28),8,dt);
  feeding=approach(feeding,["feed","drink","graze"].includes(mode)?1:0,3,dt);
  resting=approach(resting,["rest","bed","bedding","down"].includes(mode)?1:0,mode==="down"?5:2,dt);
  attention=approach(attention,mode==="alert"?1:0,5,dt);
  if(weight>1e-5&&mode!=="down")time=(time+dt*T.MathUtils.clamp(velocity/2,.65,1.65))%duration;
  walkPhase=(walkPhase+velocity*dt/.34)%1;
  return {time,weight,walkPhase,walkWeight,feeding,resting,attention};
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
 // The donor's clavicles are children of Neck_09. Set head carriage
 // FIRST so turning the neck cannot rotate the finished front leg chains.
 aim("Bip01_Neck_09","Bip01_Neck1_010",[1,-.18,0]);
 aim("Bip01_Neck1_010","Bip01_Head_011",[1,-.16,0]);
 aim("Bip01_Head_011","Bip01_HeadNub_012",[1,-.12,0]);
 for(const [side,ids] of [["L",[20,21,22,23,33,34,35,36,19]],["R",[25,26,27,28,37,38,39,40,24]]]){
  const suffix=i=>"_"+String(i).padStart(3,"0");
  const b=(name,i)=>"Bip01_"+side+"_"+name+suffix(i);
  const z=side==="L"?-1:1;
  // Recenter shoulders after the parent neck has moved. The left shoulder
  // is at negative Z in the source asset, not positive Z.
  aim(b("Clavicle",ids[8]),b("UpperArm",ids[0]),[-.14,-1,z*.32]);
  aim(b("UpperArm",ids[0]),b("Forearm",ids[1]),[-.22,-1,z*.04]);
  aim(b("Forearm",ids[1]),b("Hand",ids[2]),[.12,-1,0]);
  aim(b("Hand",ids[2]),b("Finger0",ids[3]),[.72,-.69,0]);
  aim(b("Thigh",ids[4]),b("Calf",ids[5]),[.42,-1,z*.05]);
  aim(b("Calf",ids[5]),b("HorseLink",ids[6]),[-.37,-1,0]);
  aim(b("HorseLink",ids[6]),b("Foot",ids[7]),[.16,-1,0]);
 }

 root.updateMatrixWorld(true);
}

// Calibrate the toe direction using the actual visible, weighted surface.
// The donor's foot/finger local axes are not consistent across left/right
// limbs, so using identical Euler angles can curl a paw in the air.
function plantVisiblePaws(root,mesh){
 const weights=mesh.geometry.attributes.skinWeight,indices=mesh.geometry.attributes.skinIndex;
 const names=["Bip01_L_Finger0_023","Bip01_R_Finger0_028","Bip01_L_Foot_036","Bip01_R_Foot_040"];
 const point=new T.Vector3(),axis=new T.Vector3(0,0,1);
 for(const name of names){
  const bone=root.getObjectByName(name),center=new T.Vector3();let count=0;
  root.updateMatrixWorld(true);mesh.skeleton.update();
  for(let i=0;i<weights.count;i++){
   let k=0;for(let j=1;j<4;j++)if(weights.getComponent(i,j)>weights.getComponent(i,k))k=j;
   if(mesh.skeleton.bones[indices.getComponent(i,k)]!==bone)continue;
   mesh.getVertexPosition(i,point).applyMatrix4(mesh.matrixWorld);center.add(point);count++;
  }
  if(!count||!bone?.isBone)throw Error("Missing visible paw "+name);
  const delta=center.multiplyScalar(1/count).sub(bone.getWorldPosition(new T.Vector3()));
  if(Math.hypot(delta.x,delta.y)<.001)throw Error("Degenerate visible paw "+name);
  const angle=Math.atan2(-.18,1)-Math.atan2(delta.y,delta.x);
  const q=bone.getWorldQuaternion(new T.Quaternion()).premultiply(new T.Quaternion().setFromAxisAngle(axis,angle));
  bone.quaternion.copy(bone.parent.getWorldQuaternion(new T.Quaternion()).invert().multiply(q)).normalize();
 }
 root.updateMatrixWorld(true);mesh.skeleton.update();
}

// Bring the four visible sole surfaces to the same support plane. Bend
// the proximal joints to shorten low limbs; never stretch the mesh or
// alter bone lengths. Preserve paw orientation while changing reach.
function levelVisiblePaws(root,mesh){
 const weights=mesh.geometry.attributes.skinWeight,indices=mesh.geometry.attributes.skinIndex,point=new T.Vector3();
 const legs=[
  ["Bip01_L_UpperArm_020","Bip01_L_Forearm_021","Bip01_L_Hand_022","Bip01_L_Finger0_023"],
  ["Bip01_R_UpperArm_025","Bip01_R_Forearm_026","Bip01_R_Hand_027","Bip01_R_Finger0_028"],
  ["Bip01_L_Thigh_033","Bip01_L_Calf_034","Bip01_L_HorseLink_035","Bip01_L_Foot_036"],
  ["Bip01_R_Thigh_037","Bip01_R_Calf_038","Bip01_R_HorseLink_039","Bip01_R_Foot_040"]
 ].map(names=>names.map(n=>root.getObjectByName(n)));
 const samples=legs.map(()=>[]);
 for(let i=0;i<weights.count;i++){
  let k=0;for(let j=1;j<4;j++)if(weights.getComponent(i,j)>weights.getComponent(i,k))k=j;
  const bone=mesh.skeleton.bones[indices.getComponent(i,k)],leg=legs.findIndex(l=>l[3]===bone);
  if(leg>=0)samples[leg].push(i);
 }
 if(samples.some(s=>!s.length))throw Error("Missing sole surface");
 const position=b=>b.getWorldPosition(new T.Vector3());
 const orient=(bone,child,target)=>{
  root.updateMatrixWorld(true);
  const from=position(child).sub(position(bone)).normalize(),to=target.clone().sub(position(bone)).normalize();
  const q=bone.getWorldQuaternion(new T.Quaternion()).premultiply(new T.Quaternion().setFromUnitVectors(from,to));
  bone.quaternion.copy(bone.parent.getWorldQuaternion(new T.Quaternion()).invert().multiply(q)).normalize();
 };
 const soles=()=>{
  root.updateMatrixWorld(true);mesh.skeleton.update();
  return samples.map(list=>list.reduce((low,i)=>Math.min(low,mesh.getVertexPosition(i,point).applyMatrix4(mesh.matrixWorld).y),Infinity));
 };
 const initial=soles(),target=Math.max(...initial);
 for(let pass=0;pass<4;pass++){
  const levels=soles();
  for(let i=0;i<legs.length;i++){
   const [a,b,c]=legs[i],rise=target-levels[i];
   if(rise<.04)continue;
   root.updateMatrixWorld(true);
   const start=position(a),elbow=position(b),end=position(c),first=start.distanceTo(elbow),second=elbow.distanceTo(end),saved=c.getWorldQuaternion(new T.Quaternion());
   const goal=end.clone().add(new T.Vector3(0,Math.min(rise,4),0)),axis=goal.clone().sub(start),reach=T.MathUtils.clamp(axis.length(),Math.abs(first-second)+.01,first+second-.01);
   axis.normalize();
   const along=(first*first+reach*reach-second*second)/(2*reach);
   const pole=elbow.clone().sub(start);pole.addScaledVector(axis,-pole.dot(axis));
   if(pole.lengthSq()<1e-5)continue;
   pole.normalize();
   const joint=start.clone().addScaledVector(axis,along).addScaledVector(pole,Math.sqrt(Math.max(0,first*first-along*along)));
   orient(a,b,joint);orient(b,c,start.clone().addScaledVector(axis,reach));
   root.updateMatrixWorld(true);
   c.quaternion.copy(c.parent.getWorldQuaternion(new T.Quaternion()).invert().multiply(saved)).normalize();
  }
 }
 root.updateMatrixWorld(true);mesh.skeleton.update();
}

// Slow four-beat gait, with a stance phase and a separate lifted swing.
// Compute targets in unscaled donor coordinates and solve the actual two
// proximal limb segments. The third hind segment retains its neutral angle.
function createSlowPose(root,outer,donorStride){
 const j=n=>root.getObjectByName(n);
 const pt=b=>outer.worldToLocal(b.getWorldPosition(new T.Vector3()));
 const worldQ=()=>outer.getWorldQuaternion(new T.Quaternion());
 const aim=(b,child,target)=>{
  outer.updateMatrixWorld(true);
  const from=child.getWorldPosition(new T.Vector3()).sub(b.getWorldPosition(new T.Vector3())).normalize();
  const to=target.clone().sub(pt(b)).applyQuaternion(worldQ()).normalize();
  if(from.lengthSq()<.9||to.lengthSq()<.9)throw Error("Degenerate leopard leg");
  const q=b.getWorldQuaternion(new T.Quaternion()).premultiply(new T.Quaternion().setFromUnitVectors(from,to));
  b.quaternion.copy(b.parent.getWorldQuaternion(new T.Quaternion()).invert().multiply(q)).normalize();
 };
 const legs=[];
 for(const [side,ids,delay] of [["L",[20,21,22,33,34,35,36],0],["R",[25,26,27,37,38,39,40],.5]]){
  const n=(name,i)=>j("Bip01_"+side+"_"+name+"_"+String(i).padStart(3,"0"));
  for(const [kind,chain,offset] of [["fore",[n("UpperArm",ids[0]),n("Forearm",ids[1]),n("Hand",ids[2])],.25],["hind",[n("Thigh",ids[3]),n("Calf",ids[4]),n("HorseLink",ids[5]),n("Foot",ids[6])],0]]){
   if(chain.some(b=>!b?.isBone))throw Error("Missing leopard leg");
   const [a,b,c,d]=chain,paw=d??c;
   const home=pt(paw),first=pt(a).distanceTo(pt(b)),second=pt(b).distanceTo(pt(c));
   const distal=d?pt(d).sub(pt(c)):null,pawQ=paw.getWorldQuaternion(new T.Quaternion());
   legs.push({kind,a,b,c,d,paw,home,first,second,distal,pawQ,delay:delay+offset});
  }
 }
 const neck=j("Bip01_Neck_09"),neckMid=j("Bip01_Neck1_010"),head=j("Bip01_Head_011"),nose=j("Bip01_HeadNub_012"),spine=j("Bip01_Spine1_07");
 const tail=j("BN_Tail_01_042");
 const yaw=(b,axis,amount)=>{if(b)b.quaternion.multiply(new T.Quaternion().setFromAxisAngle(axis,amount));};
 return state=>{
  const {walkPhase,walkWeight,feeding,resting,attention}=state;
  // Donor bone axes differ: aim its actual neck segments down in the
  // animal coordinate frame instead of assuming a local Euler axis.
  if(feeding>.0001||attention>.0001){
   for(const [bone,child,low,high] of [
    [neck,neckMid,[.45,-1,0],[1,.3,0]],
    [neckMid,head,[.6,-1,0],[1,.2,0]],
    [head,nose,[.9,-.5,0],[1,.08,0]]
   ]){
    if(!bone||!child)throw Error("Missing leopard head chain");
    outer.updateMatrixWorld(true);
    const from=pt(bone),delta=pt(child).sub(from),length=delta.length();
    const direction=delta.normalize().lerp(new T.Vector3(...(feeding>attention?low:high)).normalize(),Math.max(feeding,attention)).normalize();
    aim(bone,child,from.addScaledVector(direction,length));
   }
  }
  // Solve the legs after neck movement: shoulder attachments follow Neck_09.
  // At idle the calibrated neutral pose is the source of truth. The IK
  // pole vector is only needed during movement or a posture transition;
  // applying it to a planted limb can flip a joint despite zero stride.
  if(walkWeight<.0001&&resting<.0001&&feeding<.0001&&attention<.0001){
   outer.updateMatrixWorld(true);return;
  }
  // Gait follows the fixed neutral skeleton, with separate left/right phases.
  for(const leg of legs){
   const {kind,a,b,c,d,paw,home,first,second,distal,pawQ,delay}=leg;
   const phase=(walkPhase+delay)%1,stance=.70;
   const swing=phase>stance?(phase-stance)/(1-stance):0;
   const travel=phase<=stance?.5-phase/stance:-.5+T.MathUtils.smoothstep(swing,0,1);
   const target=home.clone();
   target.x+=travel*donorStride*walkWeight;
   target.y+=Math.sin(Math.PI*swing)**2*donorStride*.23*walkWeight;
   if(resting>.001){target.x+=(kind==="fore"?-.25:.27)*donorStride*resting;target.y+=donorStride*.36*resting;}
   if(distal)target.sub(distal);
   const hip=pt(a),delta=target.clone().sub(hip),raw=delta.length(),axis=delta.normalize();
   const reach=T.MathUtils.clamp(raw,Math.abs(first-second)+.001,first+second-.001);
   const along=(first*first+reach*reach-second*second)/(2*reach);
   const perpendicular=new T.Vector3(kind==="fore"?-1:1,0,0);
   perpendicular.addScaledVector(axis,-perpendicular.dot(axis)).normalize();
   const elbow=hip.clone().addScaledVector(axis,along).addScaledVector(perpendicular,Math.sqrt(Math.max(0,first*first-along*along)));
   const end=hip.clone().addScaledVector(axis,reach);
   aim(a,b,elbow);aim(b,c,end);
   if(d)aim(c,d,end.clone().add(distal));
   outer.updateMatrixWorld(true);
   paw.quaternion.copy(paw.parent.getWorldQuaternion(new T.Quaternion()).invert().multiply(pawQ)).normalize();
  }
  yaw(spine,new T.Vector3(0,0,1),.025*Math.sin(walkPhase*Math.PI*4)*walkWeight);
  yaw(tail,new T.Vector3(0,1,0),.10*Math.sin(walkPhase*Math.PI*2)*walkWeight);
  outer.updateMatrixWorld(true);
 };
}

// Existing leopard genetics already include age/sex in unit and individual
// body proportions in frame/chest. Keep the animated rig uniformly scaled;
// nonuniform scale is applied to its separate display frame after posing.
export function leopardAppearance(g){
 if(!g)return {unit:1,length:1,width:1,shade:2,variant:0};
 const {unit,frame,chest,shade,coat}=g;
 if(![unit,frame,chest].every(v=>Number.isFinite(v)&&v>0)||!Number.isFinite(shade))throw Error("Invalid leopard genetics");
 const variant=["Natural","Pale","Leucistic","Albino","Melanistic"].indexOf(coat);
 if(variant<0)throw Error("Unsupported leopard coat");
 return {unit,length:.45+.55*frame,width:.37+.63*chest,shade:T.MathUtils.clamp(shade,0,4),variant};
}
function leopardPigment(mesh,appearance){
 const m=mesh.material;
 if(!m.map)throw Error("Missing leopard coat texture");
 m.color.multiplyScalar(.94+.03*appearance.shade);
 m.onBeforeCompile=shader=>{
  shader.uniforms.leopardCoat={value:appearance.variant};
  shader.fragmentShader="uniform float leopardCoat;\n"+shader.fragmentShader.replace("#include <map_fragment>",`
   #include <map_fragment>
   vec3 c=diffuseColor.rgb;
   float l=dot(c,vec3(.299,.587,.114));
   // Keep rosette contrast, including faint ghost markings on black coats.
   if(leopardCoat==1.)c=mix(c,vec3(.72,.61,.44)*(.35+l),.55);
   if(leopardCoat==2.)c=mix(c,vec3(.82,.79,.72)*(.63+.35*l),.88);
   if(leopardCoat==3.)c=mix(c,vec3(.86,.79,.74)*(.74+.23*l),.95);
   if(leopardCoat==4.)c=vec3(.072,.058,.046)*(.45+l);
   diffuseColor.rgb=c;
  `);
 };
 m.needsUpdate=true;
}
export function candidateLeopard(asset,scene,genes=null,sharedScene=null){
 const appearance=leopardAppearance(genes);
 const outer=new T.Group(),root=rigInstance(asset.scene,new T.Sphere(new T.Vector3(),150),sharedScene);
 outer.add(root);scene.add(outer);
 const meshes=[];root.traverse(o=>{if(o.isSkinnedMesh)meshes.push(o)});
 if(meshes.length!==1||meshes[0].skeleton.bones.length!==47)throw Error("Unexpected leopard donor rig");
 if(genes)leopardPigment(meshes[0],appearance);
 meshes[0].castShadow=meshes[0].receiveShadow=true;
 const clip=asset.animations.find(a=>a.name==="CINEMA_4D_Principal");
 if(!clip?.tracks.length)throw Error("Missing authored run");
 // Establish neutral pose from actual inverse bind matrices rather than the
 // stretched first frame exported from the run action. Cache independent bones.
 meshes[0].skeleton.pose();
 // The unweighted HeadNub has an identity inverse-bind matrix, so pose()
 // incorrectly places it at world origin. Recover its real authored local
 // offset; otherwise orienting the head toward it rotates the face backward.
 const nub=root.getObjectByName("Bip01_HeadNub_012"),sourceNub=asset.scene.getObjectByName("Bip01_HeadNub_012");
 if(!nub||!sourceNub||sourceNub.position.lengthSq()<1)throw Error("Missing authored head reference");
 nub.position.copy(sourceNub.position);nub.quaternion.copy(sourceNub.quaternion);nub.scale.copy(sourceNub.scale);
 root.updateMatrixWorld(true);standingPose(root);plantVisiblePaws(root,meshes[0]);levelVisiblePaws(root,meshes[0]);
 const joints=meshes[0].skeleton.bones,neutral=joints.map(b=>({p:b.position.clone(),q:b.quaternion.clone(),s:b.scale.clone()}));
 const neutralBox=new T.Box3().setFromObject(root,true),neutralSize=neutralBox.getSize(new T.Vector3());
 if(!Number.isFinite(neutralSize.length())||neutralSize.length()<=0)throw Error("Invalid leopard bounds");
 const scale=1.6*appearance.unit/Math.max(neutralSize.x,neutralSize.z);outer.scale.setScalar(scale);
 const pelvis=root.getObjectByName("Bip01_Pelvis_05");
 if(!pelvis)throw Error("Missing pelvis");
 outer.updateMatrixWorld(true);
 const origin=outer.worldToLocal(pelvis.getWorldPosition(new T.Vector3())),rootHome=root.position.clone();
 const mixer=new T.AnimationMixer(root),action=mixer.clipAction(clip);action.play();action.paused=true;
 const clock=leopardGaitClock(clip.duration),point=new T.Vector3();
 const slow=joints.map(b=>({p:b.position.clone(),q:b.quaternion.clone(),s:b.scale.clone()}));
 const slowPose=createSlowPose(root,outer,.34*appearance.unit/scale);
 let disposed=false,collapseTime=0,terminal=false;
 function pose(dt,speed,mode,ground=true){
  if(!Number.isFinite(dt)||dt<0||dt>.25||!Number.isFinite(speed)||speed<0)throw Error("Invalid gait input");
  // A terminal animal remains down; subsequent movement commands cannot revive it.
  terminal=terminal||mode==="down";
  if(terminal){mode="down";speed=0;collapseTime=Math.min(1.15,collapseTime+dt);}
  const g=clock(dt,speed/appearance.unit,mode);
  const collapse=T.MathUtils.smoothstep(collapseTime,0,.85);
  outer.rotation.x=0;
  outer.scale.setScalar(scale);
  // Reset to bind first; mixer owns only authored tracks, then blend the
  // resulting sampled pose against the neutral. Avoid previous-frame drift.
  for(const [i,b] of joints.entries()){b.position.copy(neutral[i].p);b.quaternion.copy(neutral[i].q);b.scale.copy(neutral[i].s)}
  root.position.copy(rootHome);outer.position.y=0;outer.updateMatrixWorld(true);
  slowPose(g);
  if(g.weight>1e-5){
   for(const [i,b] of joints.entries()){slow[i].p.copy(b.position);slow[i].q.copy(b.quaternion);slow[i].s.copy(b.scale);}
   action.time=g.time;mixer.update(0);
   for(const [i,b] of joints.entries()){b.position.lerp(slow[i].p,1-g.weight);b.quaternion.slerp(slow[i].q,1-g.weight);b.scale.lerp(slow[i].s,1-g.weight)}
  }
  root.position.copy(rootHome);outer.position.y=0;outer.updateMatrixWorld(true);
  const drift=outer.worldToLocal(pelvis.getWorldPosition(new T.Vector3())).sub(origin);
  root.position.x-=drift.x;root.position.z-=drift.z;
  // Fold the limbs using the existing rest articulation and roll about the
  // animal’s longitudinal axis, then ground the actual deformed skin.
  outer.scale.set(scale*appearance.length,scale,scale*appearance.width);
  if(terminal)outer.rotation.x=1.48*collapse;
  outer.updateMatrixWorld(true);meshes[0].skeleton.update();
  let min=Infinity;
  if(ground)for(let i=0;i<meshes[0].geometry.attributes.position.count;i++){
    meshes[0].getVertexPosition(i,point).applyMatrix4(meshes[0].matrixWorld);
    if(![point.x,point.y,point.z].every(Number.isFinite))throw Error("Nonfinite leopard skin");
    min=Math.min(min,point.y);
  }
  outer.position.y=ground?-min:0;outer.updateMatrixWorld(true);
  return {...g,terminal,collapse,settled:terminal&&collapseTime>=1.15};
 }
 pose(0,0,"watch");
 return {root:outer,meshes,pose,appearance,neutralSize,clipDuration:clip.duration,dispose(){if(disposed)return;disposed=true;mixer.stopAllAction();mixer.uncacheRoot(root);for(const m of meshes)releaseSkin(m);outer.removeFromParent();}};
}

// Solve motion in a staging coordinate frame for each field actor. Solve motion
// in an identity coordinate frame before applying live terrain/yaw. This
// avoids baking the actor's world transform into the cached paw orientations.
export function leopard(asset,scene,spec,boss,genes){
 const stage=new T.Scene(),actor=new T.Group();
 const appearance=leopardAppearance(genes);
 const animal=candidateLeopard(asset,stage,genes?{...genes,unit:1}:null,scene);
 actor.scale.setScalar(appearance.unit);
 actor.add(animal.root);scene.add(actor);
 const mesh=animal.meshes[0],point=new T.Vector3();
 const head=animal.root.getObjectByName("Bip01_Head_011"),neck=animal.root.getObjectByName("Bip01_Neck_09");
 // Derive the candidate torso envelope from the neutral skinned surface
 // actually weighted to the trunk. This is a classifier, not X-ray anatomy.
 actor.updateMatrixWorld(true);mesh.skeleton.update();
 const box=new T.Box3(),weights=mesh.geometry.attributes.skinWeight,indices=mesh.geometry.attributes.skinIndex;
 for(let i=0;i<weights.count;i++){
  let k=0;for(let j=1;j<4;j++)if(weights.getComponent(i,j)>weights.getComponent(i,k))k=j;
  const bone=mesh.skeleton.bones[indices.getComponent(i,k)];
  if(!/Spine|Pelvis/.test(bone?.name??""))continue;
  mesh.getVertexPosition(i,point).applyMatrix4(mesh.matrixWorld);
  box.expandByPoint(actor.worldToLocal(point));
 }
 const torso={position:box.getCenter(new T.Vector3()),scale:box.getSize(new T.Vector3()).multiplyScalar(.5)};
 if(![torso.scale.x,torso.scale.y,torso.scale.z].every(v=>Number.isFinite(v)&&v>.001))throw Error("Invalid leopard trunk envelope");
 const anchor=part=>/Head|Eye|Ear|Jaw|Tongue|Nose/.test(part.name)?head:part;
 function skinZone(part,p){
  if(anchor(part)===head)return "Head";
  if(/Neck/.test(part.name))return "Neck";
  if(/Spine|Pelvis/.test(part.name)&&box.containsPoint(p))return "Torso";
  return "Body";
 }
 let disposed=false;
 const paws=[["Bip01_L_Hand_022",.25],["Bip01_L_Foot_036",0],["Bip01_R_Hand_027",.75],["Bip01_R_Foot_040",.5]].map(([name,offset])=>({bone:animal.root.getObjectByName(name),offset}));
 if(paws.some(p=>!p.bone?.isBone))throw Error("Missing leopard paw");
 let previousPhase=null;
 function update(a,dt,height,mode,trail=null,t=0){
  if(disposed)throw Error("Disposed leopard");
  // Reparent without preserving world transforms: the motion rig owns only
  // its local pose; the actor owns its persistent world position and heading.
  stage.add(animal.root);
  stage.updateMatrixWorld(true);
  let state;
  try{
   if(!Number.isFinite(dt)||dt<0||dt>1)throw Error("Invalid leopard field interval");
   const steps=Math.max(1,Math.ceil(dt/.125)),step=dt/steps,speed=Math.max(0,a.velocity??0)/appearance.unit;
   for(let i=0;i<steps;i++)state=animal.pose(step,speed,mode,false);
  }finally{actor.add(animal.root);}
  groundRig(a,height);
  mesh.skeleton.update();
  let min=Infinity;
  for(let i=0;i<mesh.geometry.attributes.position.count;i++){
   mesh.getVertexPosition(i,point).applyMatrix4(mesh.matrixWorld);
   min=Math.min(min,point.y-height(point.x,point.z));
  }
  if(!Number.isFinite(min))throw Error("Invalid leopard field ground");
  actor.position.y-=min;actor.updateMatrixWorld(true);
  if(mode==="walk"&&state.walkWeight>.2&&state.weight<.05&&previousPhase!==null&&trail?.step){
   const advance=(state.walkPhase-previousPhase+1)%1;
   for(const {bone,offset} of paws){
    const prior=(previousPhase+offset)%1;
    if(advance>0&&prior+advance>=1)trail.step(a,bone.getWorldPosition(point),t);
   }
  }
  previousPhase=mode==="walk"?state.walkPhase:null;
  return state;
 }
 return {root:actor,head,neck,meshes:animal.meshes,appearance,torso,anchor,skinZone,
  fieldPose(a,dt,trail,t,height){return update(a,dt,height,a.mode,trail,t);},
  collapse(a,dt,height){const state=update(a,dt,height,"down");a.settled=state.settled;return state;},
  dispose(){if(disposed)return;disposed=true;animal.dispose();actor.removeFromParent();}
 };
}

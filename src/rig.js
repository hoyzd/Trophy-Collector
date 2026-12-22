import * as T from "../vendor/three.module.min.js";
import {collapseStyle} from "./motion.js";

// Only opt in for read-only vertices. A scene owns its buffers so a Lodge
// preview cannot keep field GPU resources alive or dispose a hunter’s herd.
const buffers=new WeakMap(), owners=new WeakMap();
function geometryFor(source,scene){
  if(!scene)return source.clone();
  let pool=buffers.get(scene);
  if(!pool)buffers.set(scene,pool=new WeakMap());
  let entry=pool.get(source);
  if(!entry){
    entry={geometry:source.clone(),count:0,source,pool};
    pool.set(source,entry);
    owners.set(entry.geometry,entry);
  }
  entry.count++;
  return entry.geometry;
}

export function releaseSkin(mesh){
  mesh.skeleton.dispose();
  mesh.material.dispose();
  const entry=owners.get(mesh.geometry);
  if(entry){
    if(--entry.count)return;
    entry.pool.delete(entry.source);
    owners.delete(mesh.geometry);
  }
  mesh.geometry.dispose();
}

// Material, pose, bone textures and bounding spheres stay individual.
export function rigInstance(template,bounds,sharedScene) {
  const root = template.clone(),
    clones = new Map();
  function link(a, b) {
    clones.set(a, b);
    a.children.forEach((child, i) => link(child, b.children[i]));
  }
  link(template, root);
  for (const [original, copy] of clones) {
    if (!copy.isSkinnedMesh) continue;
    copy.geometry = geometryFor(original.geometry,sharedScene);
    copy.material = original.material.clone();
    const rig = original.skeleton;
    copy.bind(
      new T.Skeleton(
        rig.bones.map((b) => clones.get(b)),
        rig.boneInverses,
      ),
      original.bindMatrix,
    );
    copy.boundingSphere = bounds.clone();
    copy.userData.zone = "Skin";
  }
  return root;
}

// Heavy quadrupeds use a shared root frame. Solve the support plane before
// sampling the feet, and include the deformed skin when settling a fall.
export function groundRig(a,height){
    const {root}=a,p=root.position;
    const yaw=root.rotation.y, dx=height(p.x+.5,p.z)-height(p.x-.5,p.z);
    const dz=height(p.x,p.z+.5)-height(p.x,p.z-.5);
    root.rotation.order="YXZ";
    root.rotation.x=-Math.atan(dx*Math.sin(yaw)+dz*Math.cos(yaw));
    root.rotation.z=Math.atan(dx*Math.cos(yaw)-dz*Math.sin(yaw));
    a.ground=height(p.x,p.z);
    p.y=a.ground;
    if(a.hurt>0)root.rotation.z+=.067*Math.sin(Math.PI*a.hurt/.42);
    root.updateMatrixWorld(true);
}

// For native imported clip rigs, settle the actual articulated sole/knee
// surface over the shared terrain support plane. Candidate callers supply
// immutable source contact vertex indices from the anatomical review.
export function groundSkinnedSupport(a,height,contacts){
  const {root,meshes}=a,point=new T.Vector3();
  let low=Infinity;
  for(let i=0;i<meshes.length;i++){
    const mesh=meshes[i];mesh.skeleton?.update();
    for(const k of contacts[i]??[]){
      mesh.getVertexPosition(k,point).applyMatrix4(mesh.matrixWorld);
      low=Math.min(low,point.y-height(point.x,point.z));
    }
  }
  if(Number.isFinite(low)){root.position.y-=low;root.updateMatrixWorld(true);}
  return low;
}

export function rollRig(a,dt,height){
  const {root,meshes}=a,v=new T.Vector3();
  const p=root.position;
  a.fall=(a.fall||0)+dt;
  const style=collapseStyle(a);
  const r=T.MathUtils.smoothstep(a.fall,0,style.duration);
  const drift=Math.min(style.drift,Math.max(0,a.velocity||0))*dt*(1-r);
  root.rotation.z=style.pitch*Math.sin(Math.PI*r);
  p.x+=Math.cos(root.rotation.y)*drift;
  p.z-=Math.sin(root.rotation.y)*drift;
  root.rotation.x=((a.impacts.at(-1)?.direction?.[2]??(a.dir>0?1:-1))>0?1:-1)*r*1.49;
  p.y=0;
  root.updateMatrixWorld(true);
  let base=Infinity;
  for(const mesh of meshes){
    const pos=mesh.geometry.attributes.position;
    for(let i=0;i<pos.count;i+=r===1?1:8){
      mesh.getVertexPosition(i,v).applyMatrix4(mesh.matrixWorld);
      base=Math.min(base,v.y-height(v.x,v.z));
    }
  }
  p.y=-base;
  a.ground=height(p.x,p.z);
  a.settled=r===1;
}

// Solve in the animal's sagittal plane, before terrain and genetic scales.
// Opposite knee bends for the front and rear legs. Restore level soles in stance.
export function limb(joint,name,{bendFromRest=false}={}){
  const {smoothstep,clamp}=T.MathUtils;
  const upper=joint(name),knee=joint(name+"Knee"),foot=joint(name+"Foot");
  const a=knee.position,b=foot.position;
  const first=a.length(),second=b.length(),legacySign=name.startsWith("Fore")?1:-1;
  const hip=Math.atan2(a.x,-a.y),shin=Math.atan2(b.x,-b.y),sign=bendFromRest?(Math.sign(shin-hip)||legacySign):legacySign;
  const homeX=a.x+b.x,homeY=a.y+b.y;
  function solve(phase,weight,dip,stride,stance=.6,liftHeight=.104){
    const swing=Math.max(0,(phase-stance)/(1-stance));
    const sweep=swing?smoothstep(swing,0,1):1-phase/stance;
    const lift=Math.sin(Math.PI*swing)**2*weight;
    const x=homeX+(sweep-.5)*stride*stance*weight;
    const y=homeY+dip+liftHeight*lift;
    const reach=Math.min(first+second,Math.hypot(x,y));
    const bend=sign*Math.acos(clamp((reach*reach-first*first-second*second)/(2*first*second),-1,1));
    const turn=Math.atan2(x,-y)-Math.atan2(second*Math.sin(bend),first+second*Math.cos(bend));
    upper.rotation.z=turn-hip;
    knee.rotation.z=bend-shin+hip;
    foot.rotation.z=shin-turn-bend-.22*lift;
  }
  return {solve,foot};
}

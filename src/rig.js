import * as T from "../vendor/three.module.min.js";

// Clone bones together with their skins. Textures and inverse bind matrices
// remain shared. Material, pose and vertex edits belong to the new instance.
export function rigInstance(template,bounds) {
  const root = template.clone(),
    clones = new Map();
  function link(a, b) {
    clones.set(a, b);
    a.children.forEach((child, i) => link(child, b.children[i]));
  }
  link(template, root);
  for (const [original, copy] of clones) {
    if (!copy.isSkinnedMesh) continue;
    copy.geometry = original.geometry.clone();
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

export function rollRig(a,dt,height){
  const {root,meshes}=a,v=new T.Vector3();
  const p=root.position;
  a.fall=(a.fall||0)+dt;
  const r=T.MathUtils.smoothstep(a.fall,0,1.05+.09*Math.sin(a.phase));
  const drift=Math.min(1.5,a.velocity||0)*dt*(1-r);
  p.x+=Math.cos(root.rotation.y)*drift;
  p.z-=Math.sin(root.rotation.y)*drift;
  root.rotation.x=(a.impacts.at(-1).direction[2]>0?1:-1)*r*1.49;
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

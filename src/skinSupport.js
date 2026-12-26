import * as T from "../vendor/three.module.min.js";

// Grounding for the immutable authored coats. Compose each affine joint
// transform once per pose. Every vertex still samples its own terrain height.
export function skinSupport(mesh){
 const {position,skinIndex,skinWeight}=mesh.geometry.attributes;
 const {bones,boneInverses}=mesh.skeleton;
 const transforms=bones.map(()=>new T.Matrix4());
 const toWorld=new T.Matrix4(),point=new T.Vector3();
 return height=>{
  for(let i=0;i<bones.length;i++){
   transforms[i].multiplyMatrices(bones[i].matrixWorld,boneInverses[i]).multiply(mesh.bindMatrix);
  }
  // Apply after blending, as in SkinnedMesh.applyBoneTransform. In particular
  // do not assume that the stored float weights add to exactly one.
  toWorld.multiplyMatrices(mesh.matrixWorld,mesh.bindMatrixInverse);
  let min=Infinity;
  for(let i=0;i<position.count;i++){
   const x=position.getX(i),y=position.getY(i),z=position.getZ(i);
   let px=0,py=0,pz=0;
   for(let k=0;k<4;k++){
    const w=skinWeight.getComponent(i,k);
    if(!w)continue;
    const m=transforms[skinIndex.getComponent(i,k)].elements;
    px+=w*(m[0]*x+m[4]*y+m[8]*z+m[12]);
    py+=w*(m[1]*x+m[5]*y+m[9]*z+m[13]);
    pz+=w*(m[2]*x+m[6]*y+m[10]*z+m[14]);
   }
   point.set(px,py,pz).applyMatrix4(toWorld);
   min=Math.min(min,point.y-height(point.x,point.z));
  }
  return min;
 };
}

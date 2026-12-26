import * as T from "../vendor/three.module.min.js";

// Visual-only camera framing for original fictional game art. Cache the
// geometry bounds on load, not on every animation frame.
export function previewBounds(root){
  root.updateMatrixWorld(true);
  const inverse=root.matrixWorld.clone().invert(),box=new T.Box3(),local=new T.Box3(),matrix=new T.Matrix4();
  root.traverseVisible(mesh=>{
    if(!mesh.isMesh&&!mesh.isLine)return;
    if(!mesh.geometry)return;
    mesh.geometry.computeBoundingBox();
    if(!mesh.geometry.boundingBox||mesh.geometry.boundingBox.isEmpty())return;
    matrix.multiplyMatrices(inverse,mesh.matrixWorld);
    local.copy(mesh.geometry.boundingBox).applyMatrix4(matrix);
    box.union(local);
  });
  if(box.isEmpty())box.set(new T.Vector3(-.5,-.5,-.5),new T.Vector3(.5,.5,.5));
  const corners=[];
  for(const x of [box.min.x,box.max.x])for(const y of [box.min.y,box.max.y])for(const z of [box.min.z,box.max.z])
    corners.push(new T.Vector3(x,y,z).multiply(root.scale));
  return corners;
}
const projected=new T.Vector3();
export function fitPreview(corners,rotation,aspect,magnify=false){
  aspect=Number.isFinite(aspect)&&aspect>0?aspect:1;
  let minX=Infinity,maxX=-Infinity,minY=Infinity,maxY=-Infinity;
  for(const corner of corners){
    projected.copy(corner).applyQuaternion(rotation);
    minX=Math.min(minX,projected.x);maxX=Math.max(maxX,projected.x);
    minY=Math.min(minY,projected.y);maxY=Math.max(maxY,projected.y);
  }
  const half=Math.max(.15,(maxX-minX)/2,(maxY-minY)*aspect/2)*1.14/(magnify?1.85:1);
  return {x:(minX+maxX)/2,y:(minY+maxY)/2,half,aspect};
}

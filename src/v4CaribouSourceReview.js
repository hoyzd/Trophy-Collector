// Private alternate same-species donor. No production model registration.
// Crown paths come from approved shared loft/phenotype machinery, using the
// exact two triangle-barycentric scalp seats from the source review asset.
import * as T from "../vendor/three.module.min.js";
import {crown} from "./anatomy.js";
import {formation} from "./trophy.js";
export const alternateRangiferSourceHash="1911873715fc2817f9a47ea080a54b91da2998c1a93ad78bdda96f536e4d8eb8";
const seats=Object.freeze([
 Object.freeze({face:22514,weights:Object.freeze([.4353295287990368,.28936498178536624,.2753054894155969])}),
 Object.freeze({face:19300,weights:Object.freeze([.13532548041661363,.16795526498679086,.6967192545965956])})
]);
export function isAlternateRangiferReview(asset){
 const x=asset?.parser?.json?.asset?.extras;
 return x?.sourceSha256===alternateRangiferSourceHash&&x?.derivedBodySha256==="4e541feca1f2337741d8c84c52e10594704a8bc3cba9fd858fc4f6e6ae88892e"&&x?.candidateRevision==="grab3d-rangifer-rig-3"&&x.reviewOnly===true;
}
export function mountAlternateRangiferCrown(head,mesh,g){
 if(g?.caribouAntlerRevision!==2||!mesh?.isSkinnedMesh||mesh.geometry.index?.count!==67545)throw Error("Invalid alternate review crown");
 const spec={name:"Caribou",type:"deer",size:1.15};
 const pos=new T.Vector3(),root=crown(head,spec,g);
 const read=()=>seats.map(s=>{
  const out=new T.Vector3();
  for(let k=0;k<3;k++)out.addScaledVector(mesh.getVertexPosition(mesh.geometry.index.getX(s.face*3+k),pos).applyMatrix4(mesh.matrixWorld),s.weights[k]);
  return out;
 });
 head.updateWorldMatrix(true,true);mesh.skeleton.update();
 const initial=read(),delta=initial[1].clone().sub(initial[0]);
 if(delta.length()<.02||delta.length()>.36)throw Error("Invalid source crown spacing");
 const q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,0,1),delta.clone().normalize());
 const relative=head.getWorldQuaternion(new T.Quaternion()).invert().multiply(q);
 const partRoots=formation(spec,g).filter(p=>p.kind==="Beam");
 root.matrixAutoUpdate=false;
 function update(){
  mesh.skeleton.update();
  const [left,right]=read(),center=left.clone().add(right).multiplyScalar(.5);
  const orient=head.getWorldQuaternion(new T.Quaternion()).multiply(relative);
  // Keep the head's natural twist while aligning lateral axis with exact
  // posed scalp seats. No rescaling of the measured crown geometry.
  const along=new T.Vector3(0,0,1).applyQuaternion(orient),target=right.clone().sub(left).normalize();
  orient.premultiply(new T.Quaternion().setFromUnitVectors(along,target));
  const world=new T.Matrix4().compose(center,orient,new T.Vector3().setScalar(.01));
  root.matrix.copy(head.matrixWorld.clone().invert().multiply(world));root.updateMatrixWorld(true);
  return {rootErrors:partRoots.map(p=>new T.Vector3(...p.path[0]).applyMatrix4(root.matrixWorld).distanceTo(p.side<0?left:right)),seatSpacingM:left.distanceTo(right)};
 }
 update();
 return {root,update};
}

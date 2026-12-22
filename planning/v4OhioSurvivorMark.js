// Staged named-wildlife surface marker. The decoration tracks the actual
// skinned triangle as the animal moves, never changes collision geometry,
// measurements, wildlife identity or shot evidence. No campaign launch.
import * as T from "../vendor/three.module.min.js";
import {validOhioSurvivorCandidate} from "./v4OhioRequiredTrophyData.js";
import {sameArchivedData} from "../src/v4ExpansionTrophyIdentity.js";
const markerId="healed-arrow-remnant";
const finite=v=>Number.isFinite(v?.x)&&Number.isFinite(v?.y)&&Number.isFinite(v?.z);
const vertex=(mesh,i)=>mesh.getVertexPosition(i,new T.Vector3()).applyMatrix4(mesh.matrixWorld);
function worldTriangle(mesh,indices){return indices.map(i=>vertex(mesh,i));}
function visualGroup(){
 const g=new T.Group();g.name="Survivor healed visual marker";g.userData.visualOnly=true;
 const mat=new T.MeshStandardMaterial({color:0x816453,roughness:1,side:T.DoubleSide});
 const scar=new T.Shape();
 for(let i=0;i<20;i++){
  const a=i*Math.PI/10,r=1+.09*Math.sin(i*2.19);
  const x=Math.cos(a)*.032*r,y=Math.sin(a)*.052*r;
  if(!i)scar.moveTo(x,y);else scar.lineTo(x,y);
 }
 scar.closePath();const patch=new T.Mesh(new T.ShapeGeometry(scar),mat);g.add(patch);
 // Small healed crease and an old broken decorative remnant. No active
 // wound, impact, collision or equipment behavior is represented.
 const crease=new T.Mesh(new T.CapsuleGeometry(.007,.035,3,7),new T.MeshStandardMaterial({color:0x57483f,roughness:1}));
 crease.rotation.z=.18;crease.position.z=.004;g.add(crease);
 const stub=new T.Mesh(new T.CylinderGeometry(.010,.013,.092,8),new T.MeshStandardMaterial({color:0xa88a64,roughness:.95}));
 stub.rotation.x=Math.PI*.40;stub.rotation.z=-.24;stub.position.set(-.008,.01,.045);g.add(stub);
 const broken=new T.Mesh(new T.IcosahedronGeometry(.014,0),new T.MeshStandardMaterial({color:0xd0b186,roughness:1}));
 broken.position.set(.002,.025,.091);broken.scale.set(.65,.46,1.15);g.add(broken);
 g.traverse(o=>{if(o.isMesh){o.raycast=()=>{};o.castShadow=false;o.receiveShadow=true;}});
 return g;
}
// Actual barycentric marker attachment on a rendered skin triangle. The
// candidate surface search is for visual attachment only, not hit detection.
export function attachOhioSurvivorMark(actor,profile,registry){
 if(!validOhioSurvivorCandidate(profile,registry)||actor?.spec?.name!==profile.species||
  actor.bodyVersion!==profile.bodyVersion||!sameArchivedData(actor.genes,profile.genes)||
  !actor.root?.isObject3D||actor.root.getObjectByName("Survivor healed visual marker"))return null;
 const meshList=[];actor.root.traverse(o=>{if(o.isSkinnedMesh&&o.material?.normalMap)meshList.push(o);});
 if(!meshList.length)return null;
 actor.root.updateMatrixWorld(true);for(const m of meshList)m.skeleton.update();
 // A side-facing view of the exterior shoulder for a visible healed mark.
 const origin=actor.root.localToWorld(new T.Vector3(.22,.87,1.5));
 const toward=actor.root.localToWorld(new T.Vector3(.22,.87,0)).sub(origin).normalize();
 const ray=new T.Raycaster(origin,toward);
 const hit=ray.intersectObjects(meshList,false).find(h=>h.face&&h.object.isSkinnedMesh);
 if(!hit)return null;
 const mesh=hit.object,indices=[hit.face.a,hit.face.b,hit.face.c],points=worldTriangle(mesh,indices);
 const weights=T.Triangle.getBarycoord(hit.point,...points,new T.Vector3());
 if(!finite(weights)||[weights.x,weights.y,weights.z].some(n=>n<-.00001||n>1.00001))return null;
 const initialNormal=T.Triangle.getNormal(...points,new T.Vector3());
 const flip=initialNormal.dot(toward)>0;
 const group=visualGroup();actor.root.add(group);
 let closed=false;
 const aim=new T.Vector3(0,0,1);
 function update(){
  if(closed||group.parent!==actor.root||!mesh.parent)return false;
  actor.root.updateMatrixWorld(true);mesh.skeleton.update();
  const triangle=worldTriangle(mesh,indices);
  const normal=T.Triangle.getNormal(...triangle,new T.Vector3());
  if(!finite(normal)||normal.lengthSq()<.5)return false;
  const point=triangle[0].clone().multiplyScalar(weights.x).addScaledVector(triangle[1],weights.y).addScaledVector(triangle[2],weights.z);
  if(!finite(point))return false;
  // The selected front surface has a stable outward side relative to the
  // root. Follow deformed vertices/normal, not a fixed world coordinate.
  if(flip)normal.negate();
  const localNormal=normal.clone().applyQuaternion(actor.root.getWorldQuaternion(new T.Quaternion()).invert()).normalize();
  group.position.copy(actor.root.worldToLocal(point)).addScaledVector(localNormal,.006);
  group.quaternion.setFromUnitVectors(aim,localNormal);
  group.updateMatrixWorld(true);
  return true;
 }
 if(!update()){group.removeFromParent();group.traverse(o=>{o.geometry?.dispose();o.material?.dispose();});return null;}
 return Object.freeze({group,update,
  // This is only an attached-renderer descriptor. Browser QA and real
  // in-field identification must later authorize use in a saved encounter.
  candidateEvidence(){return !closed&&group.visible&&group.parent===actor.root?Object.freeze({
   id:markerId,identity:profile.genes.seed,bodyVersion:actor.bodyVersion,markRevision:"healed-mark-candidate-1",
   triangle:[...indices],barycentric:weights.toArray(),reviewed:false
  }):null;},
  dispose(){if(closed)return;closed=true;group.removeFromParent();group.traverse(o=>{o.geometry?.dispose();o.material?.dispose();});}
 });
}

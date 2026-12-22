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
function scarTexture(){
 const width=64,height=96,pixels=new Uint8Array(width*height*4);
 for(let y=0;y<height;y++)for(let x=0;x<width;x++){
  const u=(x+.5-width/2)/(width*.5),v=(y+.5-height/2)/(height*.5),n=Math.sin(x*13.21+y*7.19)*Math.cos(y*11.31-x*5.17);
  // Feathered fur recoloration, a subtle irregular healed crease, not a
  // solid painted sticker or open wound. Fine directional color texture.
  const radial=Math.hypot((u+.11*v+.035*n)/.72,v/.92);
  const fade=T.MathUtils.smoothstep(1-radial,0,.48);
  const crease=Math.exp(-Math.pow((u-.06*Math.sin(v*8))/.12,2))*Math.max(0,1-v*v);
  const hair=.5+.5*Math.sin(x*1.78+y*.29+2.1*n);
  const i=(y*width+x)*4,shade=9*(hair-.5)+5*n-15*crease;
  pixels[i]=Math.max(0,Math.min(255,121+shade));
  pixels[i+1]=Math.max(0,Math.min(255,85+shade));
  pixels[i+2]=Math.max(0,Math.min(255,58+shade));
  pixels[i+3]=Math.round(255*fade*(.24+.48*crease));
 }
 const map=new T.DataTexture(pixels,width,height,T.RGBAFormat);map.colorSpace=T.SRGBColorSpace;
 map.magFilter=T.LinearFilter;map.minFilter=T.LinearFilter;map.needsUpdate=true;return map;
}
function disposeVisual(g){g.traverse(o=>{o.geometry?.dispose();o.material?.map?.dispose();o.material?.dispose();});}
function visualGroup(){
 const g=new T.Group();g.name="Survivor healed visual marker";g.userData.visualOnly=true;
 const mat=new T.MeshStandardMaterial({map:scarTexture(),color:0xffffff,roughness:1,side:T.DoubleSide,transparent:true,alphaTest:.02,depthWrite:false});
 const patch=new T.Mesh(new T.PlaneGeometry(.072,.112),mat);patch.renderOrder=1;g.add(patch);
 // Weathered decorative remnant with a visibly snapped, pale end.
 // No active wound, collision, impact or equipment behavior is represented.
 const stub=new T.Mesh(new T.CylinderGeometry(.008,.011,.082,9),new T.MeshStandardMaterial({color:0x8f7959,roughness:1}));
 stub.rotation.x=Math.PI*.42;stub.rotation.z=-.21;stub.position.set(-.004,.008,.039);g.add(stub);
 const broken=new T.Mesh(new T.IcosahedronGeometry(.012,0),new T.MeshStandardMaterial({color:0xb8a27b,roughness:1}));
 broken.position.set(.003,.019,.078);broken.scale.set(.61,.47,1.16);g.add(broken);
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
 if(!update()){group.removeFromParent();disposeVisual(group);return null;}
 return Object.freeze({group,update,
  // This is only an attached-renderer descriptor. Browser QA and real
  // in-field identification must later authorize use in a saved encounter.
  candidateEvidence(){return !closed&&group.visible&&group.parent===actor.root?Object.freeze({
   id:markerId,identity:profile.genes.seed,bodyVersion:actor.bodyVersion,markRevision:"healed-mark-candidate-2",
   triangle:[...indices],barycentric:weights.toArray(),reviewed:false
  }):null;},
  dispose(){if(closed)return;closed=true;group.removeFromParent();disposeVisual(group);}
 });
}

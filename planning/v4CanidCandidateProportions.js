// Offline exact candidate anatomy proxy; reuses the canonical structural audit.
// Measures neutral model geometry only, never a harvested animal or trophy.
import {createHash} from "node:crypto";
import {auditWildlifeGlb} from "../dev/wildlife-glb-audit.mjs";
const sub=(a,b)=>a.map((n,i)=>n-b[i]),add=(a,b)=>a.map((n,i)=>n+b[i]),len=a=>Math.hypot(...a),dot=(a,b)=>a.reduce((s,n,i)=>s+n*b[i],0);
const accepted=new Set(["Coyote","Red fox"]);
export function inspectCanidCandidateProportions(bytes,manifest){
 const reject=reason=>({valid:false,reason,reviewOnly:true,releaseAuthorized:false});
 if(!accepted.has(manifest?.species)||manifest.released!==false||!(/^[a-f0-9]{64}$/.test(manifest.sha256??""))||
 !(bytes instanceof Uint8Array)||createHash("sha256").update(bytes).digest("hex")!==manifest.sha256)return reject("incorrect-asset-identity");
 try{
  auditWildlifeGlb(bytes);const v=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength),end=20+v.getUint32(12,true),bin=end+8;
  const d=JSON.parse(new TextDecoder().decode(bytes.subarray(20,end)));
  // The exact translation-only neutral rig contract is deliberately narrow.
  const nodes=d.nodes,ids=Object.fromEntries(nodes.map((n,i)=>[n.name,i]));
  if(["Spine","Tail","TailMid","Brush"].some(n=>ids[n]===undefined)||Object.keys(ids).length!==nodes.length||
  nodes.some(n=>n.rotation||n.scale||n.matrix)||d.skins.length!==1||d.meshes.length!==1||d.meshes[0].primitives.length!==1)return reject("unsupported-neutral-rig");
  const parent=new Map();nodes.forEach((n,i)=>(n.children??[]).forEach(j=>parent.set(j,i)));
  if(parent.get(ids.Tail)!==ids.Spine||parent.get(ids.TailMid)!==ids.Tail||parent.get(ids.Brush)!==ids.TailMid)return reject("unsupported-tail-chain");
  const path=i=>{const n=nodes[i];return parent.has(i)?add(path(parent.get(i)),n.translation??[0,0,0]):n.translation??[0,0,0];};
  const t0=path(ids.Tail),t1=path(ids.TailMid),t2=path(ids.Brush),axis=sub(t2,t1),n=len(axis);
  const brush=d.skins[0].joints.indexOf(ids.Brush);if(brush<0||!(n>0))return reject("unbound-tail");
  const a=d.meshes[0].primitives[0].attributes;
  function access(i){const x=d.accessors[i],b=d.bufferViews[x.bufferView],cols=x.type==="VEC3"?3:4,size=x.componentType===5121?1:x.componentType===5123?2:4,stride=b.byteStride??cols*size;
   return {count:x.count,read:(r,c)=>{const p=bin+(b.byteOffset??0)+(x.byteOffset??0)+r*stride+c*size;return x.componentType===5121?v.getUint8(p):x.componentType===5123?v.getUint16(p,true):v.getFloat32(p,true);},div:x.normalized?(x.componentType===5121?255:65535):1};
  }
  const pos=access(a.POSITION),j=access(a.JOINTS_0),w=access(a.WEIGHTS_0);let nose=null,tip=null,max=-Infinity,count=0,min=[Infinity,Infinity,Infinity],hi=[-Infinity,-Infinity,-Infinity];
  for(let r=0;r<pos.count;r++){const p=[0,1,2].map(c=>pos.read(r,c));p.forEach((n,c)=>{min[c]=Math.min(min[c],n);hi[c]=Math.max(hi[c],n);});if(!nose||p[0]>nose[0])nose=p;
   let weight=0;for(let c=0;c<4;c++)if(j.read(r,c)===brush)weight+=w.read(r,c)/w.div;
   if(weight>.5){count++;const projection=dot(sub(p,t2),axis)/n;if(projection>max){max=projection;tip=p;}}
  }
  if(!tip||!nose||!(nose[0]>t0[0]))return reject("missing-landmark-proxy");
  const tail=len(sub(t1,t0))+len(sub(t2,t1))+len(sub(tip,t2)),body=nose[0]-t0[0];
  return {valid:true,species:manifest.species,sha256:manifest.sha256,unit:"m",neutralExtent:sub(hi,min),
   projectedNoseToTailRoot:body,tailRigPathProxy:tail,combinedProxy:body+tail,tailBodyProxyRatio:tail/body,dominantBrushVertexCount:count,
   method:"neutral-nose-x-and-tail-skin-path-proxy",score:null,rarity:null,reviewOnly:true,releaseAuthorized:false};
 }catch{return reject("invalid-gltf-geometry");}
}

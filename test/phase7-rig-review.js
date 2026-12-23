import * as T from "../vendor/three.module.min.js";
// Measure actual deformed browser vertex positions, not clip metadata.
// Every topology edge is counted once. Small near-zero edges are ignored
// only by the same absolute/relative scale rule as the CPU donor review.
export function makeEdgeProbe(mesh,{diagnostics=false,forwardAxis='x',forwardSign=1}={}){
 const geometry=mesh.geometry,pos=geometry.attributes.position,index=geometry.index;
 if(!["x","z"].includes(forwardAxis)||![-1,1].includes(forwardSign))throw Error("Invalid anatomy orientation");
 if(!pos||!index||index.count%3)throw Error("Missing indexed candidate surface");
 geometry.computeBoundingBox();
 const a=new T.Vector3(),b=new T.Vector3(),temp=new T.Vector3();
 // A real sex/age morph changes the neutral phenotype, not skin deformation.
 // Preserve the same edge/zone threshold, using actual neutral morphed
 // geometry when authored mesh morph targets and nonzero weights exist.
 const morphology=geometry.morphAttributes.position??[],influence=mesh.morphTargetInfluences??[];
 const restPos=(i,out)=>{out.fromBufferAttribute(pos,i);for(let k=0;k<morphology.length;k++){const v=influence[k]??0;if(!v)continue;temp.fromBufferAttribute(morphology[k],i);if(!geometry.morphTargetsRelative)temp.sub(new T.Vector3().fromBufferAttribute(pos,i));out.addScaledVector(temp,v);}return out;};
 const bounds=morphology.length&&influence.some(v=>v!==0)?new T.Box3():geometry.boundingBox;
 if(bounds!==geometry.boundingBox)for(let i=0;i<pos.count;i++)bounds.expandByPoint(restPos(i,a));
 const size=bounds.getSize(new T.Vector3()),edges=new Map();
 for(let i=0;i<index.count;i+=3){
  const face=[index.getX(i),index.getX(i+1),index.getX(i+2)];
  for(let k=0;k<3;k++){
   const lo=Math.min(face[k],face[(k+1)%3]),hi=Math.max(face[k],face[(k+1)%3]),key=lo+":"+hi;
   if(edges.has(key))continue;
   restPos(lo,a);restPos(hi,b);
   const rest=a.distanceTo(b);if(rest<=Math.max(1e-5,size.x*.0005))continue;
   const u=((a[forwardAxis]+b[forwardAxis])*.5-bounds.min[forwardAxis])/size[forwardAxis],x=forwardSign===1?u:1-u,y=((a.y+b.y)*.5-bounds.min.y)/size.y;
   const zone=y<.42?(x<.46?"hindLimb":"foreLimb"):x>.72&&y>.48?"head":"body";
   edges.set(key,{lo,hi,rest,zone});
  }
 }
 const positions=new Float32Array(pos.count*3);
 const percentile=values=>{if(!values.length)return 1;values.sort((a,b)=>a-b);return values[Math.floor((values.length-1)*.99)];};
 return ()=>{
  mesh.skeleton?.update();
  for(let i=0;i<pos.count;i++){mesh.getVertexPosition(i,a);positions.set([a.x,a.y,a.z],i*3);}
  const all=[],zones={hindLimb:[],foreLimb:[],head:[],body:[]},zoneEdges=diagnostics?{hindLimb:[],foreLimb:[],head:[],body:[]}:null;
  for(const e of edges.values()){
   const d=Math.hypot(...[0,1,2].map(k=>positions[e.lo*3+k]-positions[e.hi*3+k]));
   const r=Math.max(d/e.rest,e.rest/Math.max(1e-9,d));all.push(r);zones[e.zone].push(r);if(zoneEdges)zoneEdges[e.zone].push({e,r});
  }
  const edgeStretchP99=percentile(all),zoneStretchP99=Object.fromEntries(Object.entries(zones).map(([name,values])=>[name,percentile(values)]));
  const requiresRepair=edgeStretchP99>1.6||Object.values(zoneStretchP99).some(v=>v>1.6);
  const detail={};if(zoneEdges&&requiresRepair)for(const [zone,v] of Object.entries(zoneEdges)){if(zoneStretchP99[zone]<=1.6||!v.length)continue;v.sort((a,b)=>a.r-b.r);for(const [k,row] of v.slice(Math.max(0,Math.floor((v.length-1)*.99)-2),Math.floor((v.length-1)*.99)+3).entries()){restPos(row.e.lo,a);restPos(row.e.hi,b);(detail[zone]??=[]).push({ratio:row.r,edge:row.e.rest,midpoint:a.clone().add(b).multiplyScalar(.5).toArray(),vertices:[row.e.lo,row.e.hi]});}}
  return {edgeStretchP99,zoneStretchP99,edges:edges.size,requiresRepair,...(diagnostics?{diagnosticEdges:detail}:{})};
 };
}

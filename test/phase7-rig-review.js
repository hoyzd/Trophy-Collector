import * as T from "../vendor/three.module.min.js";
// Measure actual deformed browser vertex positions, not clip metadata.
// Every topology edge is counted once. Small near-zero edges are ignored
// only by the same absolute/relative scale rule as the CPU donor review.
export function makeEdgeProbe(mesh){
 const geometry=mesh.geometry,pos=geometry.attributes.position,index=geometry.index;
 if(!pos||!index||index.count%3)throw Error("Missing indexed candidate surface");
 geometry.computeBoundingBox();
 const bounds=geometry.boundingBox,size=bounds.getSize(new T.Vector3()),edges=new Map();
 const a=new T.Vector3(),b=new T.Vector3();
 for(let i=0;i<index.count;i+=3){
  const face=[index.getX(i),index.getX(i+1),index.getX(i+2)];
  for(let k=0;k<3;k++){
   const lo=Math.min(face[k],face[(k+1)%3]),hi=Math.max(face[k],face[(k+1)%3]),key=lo+":"+hi;
   if(edges.has(key))continue;
   a.fromBufferAttribute(pos,lo);b.fromBufferAttribute(pos,hi);
   const rest=a.distanceTo(b);if(rest<=Math.max(1e-5,size.x*.0005))continue;
   const x=((a.x+b.x)*.5-bounds.min.x)/size.x,y=((a.y+b.y)*.5-bounds.min.y)/size.y;
   const zone=y<.42?(x<.46?"hindLimb":"foreLimb"):x>.72&&y>.48?"head":"body";
   edges.set(key,{lo,hi,rest,zone});
  }
 }
 const positions=new Float32Array(pos.count*3);
 const percentile=values=>{if(!values.length)return 1;values.sort((a,b)=>a-b);return values[Math.floor((values.length-1)*.99)];};
 return ()=>{
  mesh.skeleton?.update();
  for(let i=0;i<pos.count;i++){mesh.getVertexPosition(i,a);positions.set([a.x,a.y,a.z],i*3);}
  const all=[],zones={hindLimb:[],foreLimb:[],head:[],body:[]};
  for(const e of edges.values()){
   const d=Math.hypot(...[0,1,2].map(k=>positions[e.lo*3+k]-positions[e.hi*3+k]));
   const r=Math.max(d/e.rest,e.rest/Math.max(1e-9,d));all.push(r);zones[e.zone].push(r);
  }
  const edgeStretchP99=percentile(all),zoneStretchP99=Object.fromEntries(Object.entries(zones).map(([name,values])=>[name,percentile(values)]));
  return {edgeStretchP99,zoneStretchP99,edges:edges.size,requiresRepair:edgeStretchP99>1.6||Object.values(zoneStretchP99).some(v=>v>1.6)};
 };
}

// Original supplemental Reserve scenery for the exact authored six-site
// campaign catalog. This intentionally does not run on an old Free Hunt route.
import * as T from "../vendor/three.module.min.js";
import {reserveAuthoredSite} from "./v4LegacyAuthoredSites.js";
import {resolveLegacyViewpoint} from "./v4LegacyViewpoints.js";

const finite=n=>Number.isFinite(n);
const point=p=>finite(p?.x)&&finite(p?.z);
const clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const segmentDistance=(p,a,b)=>{
 const dx=b.x-a.x,dz=b.z-a.z,dd=dx*dx+dz*dz;
 const t=dd?clamp(((p.x-a.x)*dx+(p.z-a.z)*dz)/dd,0,1):0;
 return Math.hypot(p.x-a.x-t*dx,p.z-a.z-t*dz);
};
const searches=[[0,0],[-1,0],[1,0],[0,1],[0,-1],[-2,1],[2,1],[-3,0],[3,0],[-3,3],[3,3],[0,4],[0,-3],[-4,2],[4,2],[-5,5],[5,5],[0,7],[-6,5],[6,5]];
const required=Object.freeze({deadfall:2,hairpin:1,bowl:4,willow:3,pass:2,spring:1});

export function reserveLandmarkScene(scene,world,site,label,{cover,clearSightline}={}){
 const cfg=reserveAuthoredSite(site,label);
 if(!cfg||!scene?.isScene||typeof world!=="function"||typeof world.blocked!=="function")return null;
 const anchor=resolveLegacyViewpoint(world,6,cfg.viewpointId);
 if(!anchor)return null;
 const group=new T.Group();group.name="Reserve authored: "+cfg.feature;
 const materials=new Map(),solids=[],obstacles=[],wetSegments=[],features=[];
 const habitat=world.habitat;
 const material=(color,roughness=.94)=>{
  const key=color+"/"+roughness;
  if(!materials.has(key))materials.set(key,new T.MeshStandardMaterial({color,roughness,flatShading:true}));
  return materials.get(key);
 };
 const ground=(p)=>world.height(p.x,p.z);
 // The scenery placement is based on fixed authored site geometry, not
 // player cover, randomness, viewport or a previous save's observer state.
 const yaw=anchor.yaw,fx=-Math.sin(yaw),fz=-Math.cos(yaw),rx=Math.cos(yaw),rz=-Math.sin(yaw);
 const local=(side,depth)=>({x:anchor.x+rx*side+fx*depth,z:anchor.z+rz*side+fz*depth});
 const toLocal=p=>({side:(p.x-anchor.x)*rx+(p.z-anchor.z)*rz,depth:(p.x-anchor.x)*fx+(p.z-anchor.z)*fz});
 const wet=(x,z)=>world.water(x,z)||wetSegments.some(s=>segmentDistance({x,z},s.a,s.b)<=s.half);
 const clearDisk=(p,r,margin=.25)=>{
  if(!point(p)||!finite(ground(p))||Math.abs(p.x)+r+1>habitat.half||p.z-r< -habitat.far+1||p.z+r>0)return false;
  if(wet(p.x,p.z)||Array.from({length:8},(_,i)=>i*Math.PI/4).some(a=>wet(p.x+r*Math.cos(a),p.z+r*Math.sin(a))))return false;
  return [...world.obstacles,...obstacles].every(o=>point(o)&&finite(o.r)&&distance(o,p)>=o.r+r+margin);
 };
 const find=(side,depth,r)=>{
  for(const [dx,dz] of searches){
   const s=side+dx,d=depth+dz;
   if(d<8||Math.abs(s)>d*.65)continue;
   const p=local(s,d);if(clearDisk(p,r))return p;
  }
  return null;
 };
 const mesh=(geo,color,p,y,sx=1,sy=1,sz=1,rotation=0,solid=true,roughness=.94)=>{
  const m=new T.Mesh(geo,material(color,roughness));m.position.set(p.x,y,p.z);
  m.scale.set(sx,sy,sz);m.rotation.y=rotation;group.add(m);if(solid)solids.push(m);return m;
 };
 const obstacle=(p,r,kind)=>obstacles.push({...p,r,landmark:kind});
 const rock=(side,depth,r,h,main=true)=>{
  const p=find(side,depth,r);if(!p)return false;
  const g=new T.IcosahedronGeometry(1,1),m=mesh(g,0x767368,p,ground(p)+h*.42,r,h*.68,r*.88,side*.3);
  obstacle(p,r,"rock");
  // Small color-defined face chips are part of the same silhouette.
  mesh(new T.IcosahedronGeometry(1,0),0x8f8980,{x:p.x+r*.35,z:p.z-r*.12},ground(p)+h*.61,r*.36,h*.22,r*.31,.43);
  if(main)features.push({kind:"rock",...p});return !!m;
 };
 const cylinderBetween=(a,b,radA,radB,color,segments=10)=>{
  const av=new T.Vector3(a.x,a.y,a.z),bv=new T.Vector3(b.x,b.y,b.z),delta=bv.clone().sub(av);
  const center=av.clone().addScaledVector(delta,.5),m=mesh(new T.CylinderGeometry(radB,radA,delta.length(),segments),color,center,center.y);
  m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),delta.normalize());return m;
 };
 const log=(side,depth,length,heading)=>{
  const p=find(side,depth,length*.5+.42);if(!p)return false;
  const a={x:p.x+Math.cos(heading)*length*.5,z:p.z+Math.sin(heading)*length*.5},b={x:p.x-Math.cos(heading)*length*.5,z:p.z-Math.sin(heading)*length*.5};
  a.y=ground(a)+.36;b.y=ground(b)+.25;
  cylinderBetween(a,b,.38,.27,0x5b4030,12);
  // End grain and pale broken stub are physical details, not copied sprites.
  const stub={x:p.x+Math.cos(heading)*.7,z:p.z+Math.sin(heading)*.7,y:(a.y+b.y)/2};
  const tip={x:stub.x+Math.cos(heading+1.0)*.9,z:stub.z+Math.sin(heading+1.0)*.9,y:stub.y+.66};
  cylinderBetween(stub,tip,.13,.045,0x8b6644,8);
  for(let i=0;i<=Math.ceil(length/.65);i++){const t=i/Math.ceil(length/.65);
   obstacle({x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t},.48,"fallen-timber");
  }
  features.push({kind:"fallen-timber",...p});return true;
 };
 const stump=(side,depth)=>{
  const p=find(side,depth,.55);if(!p)return false;
  mesh(new T.CylinderGeometry(.38,.5,.75,11),0x695140,p,ground(p)+.36);
  mesh(new T.CircleGeometry(.36,12),0xa58254,p,ground(p)+.746).rotation.x=-Math.PI/2;
  obstacle(p,.5,"stump");features.push({kind:"stump",...p});return true;
 };
 const willow=(side,depth)=>{
  const p=find(side,depth,1.2);if(!p)return false;
  const g=ground(p),h=4.0+(Math.abs(side)%3)*.28;
  cylinderBetween({x:p.x,y:g,z:p.z},{x:p.x+.18,y:g+h,z:p.z-.16},.23,.08,0x64513b,10);
  for(let i=0;i<5;i++){
   const a=i*Math.PI*2/5,base={x:p.x+.08,y:g+h*.69,z:p.z},tip={x:p.x+Math.cos(a)*1.45,y:g+h*.88,z:p.z+Math.sin(a)*1.45};
   cylinderBetween(base,tip,.085,.025,0x78634b,7);
   const leaf={x:tip.x+Math.cos(a)*.18,z:tip.z+Math.sin(a)*.18};
   mesh(new T.DodecahedronGeometry(1,1),i%2?0x657b41:0x526c37,leaf,g+h*.67,.58,1.28,.64,a,true);
   mesh(new T.DodecahedronGeometry(1,0),0x82904a,leaf,g+h*.41,.28,.81,.31,a,true);
  }
  obstacle(p,.3,"willow-trunk");features.push({kind:"willow",...p});return true;
 };
 const ribbon=(points,half,color,kind,roughness=.94)=>{
  // Continuous ground-following ribbon; actual triangles share the terrain
  // height function. No disconnected fake tracks or floating water.
  const verts=[],indices=[];
  for(let i=0;i<points.length;i++){
   const a=points[Math.max(0,i-1)],b=points[Math.min(points.length-1,i+1)],dx=b.x-a.x,dz=b.z-a.z,len=Math.hypot(dx,dz);
   if(len<.001)return false;
   const sideX=-dz/len*half,sideZ=dx/len*half;
   for(const sign of [-1,1]){const p={x:points[i].x+sideX*sign,z:points[i].z+sideZ*sign};verts.push(p.x,ground(p)+.035,p.z);}
   if(i>0){const j=i*2;indices.push(j-2,j-1,j,j,j-1,j+1);}
  }
  const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(verts,3));g.setIndex(indices);g.computeVertexNormals();
  const m=new T.Mesh(g,material(color,roughness));m.material.side=T.DoubleSide;group.add(m);
  if(kind==="spring-inlet")for(let i=1;i<points.length;i++)wetSegments.push({a:points[i-1],b:points[i],half});
  features.push({kind,...points[Math.floor(points.length/2)]});return true;
 };
 const hairpin=()=>{
  // Search a full curved path on actual clear dry ground. Its observer sees
  // an intact continuous route; never render a path through random obstacles.
  for(const [sx,sd] of searches){
   const guide=[[-4,10],[-1.5,12],[1.3,14],[3,16],[2.9,18],[.4,20],[-2.5,20.5],[-4.2,19]]
      .map(([s,d])=>local(s+sx,d+sd));
   const p=[];
   for(let i=1;i<guide.length;i++){
    const a=guide[i-1],b=guide[i],n=Math.max(1,Math.ceil(distance(a,b)/.45));
    for(let j=0;j<n;j++){const t=j/n;p.push({x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t});}
   }
   p.push(guide.at(-1));
   if(p.every(q=>clearDisk(q,.57,.02)))return ribbon(p,.48,0xb6a085,"hairpin-cut");
  }
  return false;
 };
 const spring=()=>{
  // Reserve retains its original physical water hole. Add only a narrow
  // feeder seep that actually joins its existing wet ellipse from dry ground.
  // Coordinates are explicitly tied to that real pool, never fabricated
  // from the observer-relative geometry or a skybox texture.
  for(const theta of [2.45,2.65,2.25,2.85,2.05,1.9,3.05]){
   const end={x:23.4*Math.cos(theta),z:-24+6.8*Math.sin(theta)};
   const start={x:29*Math.cos(theta),z:-24+11*Math.sin(theta)};
   const p=toLocal(start);if(p.depth<5||p.depth>40||Math.abs(p.side)>p.depth*.8)continue;
   const path=Array.from({length:20},(_,i)=>{
    const t=i/19;return {x:start.x+(end.x-start.x)*t+.28*Math.sin(Math.PI*t),z:start.z+(end.z-start.z)*t};
   });
   if(path.some(q=>Math.abs(q.x)+1>habitat.half||q.z< -habitat.far+1||
     world.obstacles.some(o=>distance(o,q)<o.r+.32)))continue;
   if(world.water(start.x,start.z)||!world.water(end.x,end.z))continue;
   if(!ribbon(path,.34,0x73958c,"spring-inlet",.28))continue;
   // Frame the shallow inlet with dry-bank sedges and weathered stones.
   for(const side of [-1,1]){
    const bank=find(p.side+side*1.2,p.depth,.34);
    if(bank){
     for(let k=0;k<5;k++){
      const a=k*2.4,leaf={x:bank.x+.21*Math.cos(a),z:bank.z+.21*Math.sin(a)};
      const blade=mesh(new T.ConeGeometry(.065,.9,5),k%2?0x8a9150:0x536b36,leaf,ground(leaf)+.38,.82,1,.82,k*.8,true);
      blade.rotation.z=(k-2)*.065;
     }
     features.push({kind:"spring-sedge",...bank});
    }
    rock(p.side+side*1.8,p.depth+1.4,.45,.3,false);
   }
   for(const side of [-1,1])for(let i=0;i<4;i++){
    const q=path[2+i*3],bank={x:q.x+.62*side,z:q.z+.25*side};
    if(wet(bank.x,bank.z)||!clearDisk(bank,.15,.02))continue;
    for(let j=0;j<3;j++)mesh(new T.ConeGeometry(.052,.85,5),j%2?0x8a9150:0x536b36,
      {x:bank.x+j*.09,z:bank.z-j*.08},ground(bank)+.36,.65,.85,.7,j*.8,true);
   }
   return true;
  }
  return false;
 };

 switch(cfg.feature){
  case "deadfall": log(-5.5,10.5,3.4,yaw+.7);log(5.9,12.0,3.2,yaw-.35);stump(-3.2,14.2);stump(4.3,15);break;
  case "hairpin": hairpin();rock(-6.7,18,.85,1.1,false);rock(5.4,23,.9,1.3,false);break;
  case "bowl": for(const [s,d,r,h] of [[-6.5,16,1.5,2.1],[6.5,17,1.3,1.7],[-8.4,22,1.7,2.6],[8.5,24,1.6,2.4],[-4.1,29,1.3,1.5],[4.2,29,1.5,1.9],[-6,27,1.05,1.4]])rock(s,d,r,h);break;
  case "willow": for(const [s,d] of [[-4.5,15],[5.4,17],[-6.7,21],[6.8,23],[-3.6,25]])willow(s,d);break;
  case "pass": rock(-6,18,2,4.0);rock(6.0,19,2,3.8);rock(-7.5,25,1.6,3.2);rock(7.5,26,1.6,3.3);break;
  case "spring":spring();break;
 }
 const dispose=()=>{
  group.removeFromParent();group.traverse(o=>o.geometry?.dispose());for(const m of materials.values())m.dispose();
 };
 // Reject a patch that lacks its defining physical feature(s), rather than
 // quietly claiming generic scenery is the authored site.
 const primary=cfg.feature==="deadfall"?features.filter(f=>f.kind==="fallen-timber").length:
   cfg.feature==="hairpin"?features.filter(f=>f.kind==="hairpin-cut").length:
   cfg.feature==="spring"?features.filter(f=>f.kind==="spring-inlet").length:features.length;
 if(primary<required[cfg.feature]||!group.children.length){dispose();return null;}
 if(cfg.feature==="pass"){
  const sides=features.map(f=>toLocal(f).side);
  if(!sides.some(s=>s< -2)||!sides.some(s=>s>2)){dispose();return null;}
 }
 scene.add(group);scene.updateMatrixWorld(true);
 const animate=Object.assign((...args)=>world(...args),world,{
  obstacles:[...world.obstacles,...obstacles],water:wet,
  blocked(ray,dist){
   if(world.blocked(ray,dist))return true;
   const old=ray.far;ray.far=dist;
   try{return ray.intersectObjects(solids,false).some(hit=>hit.distance<dist);}
   finally{ray.far=old;}
  }
 });
 const pose=resolveLegacyViewpoint(animate,6,cfg.viewpointId,cover,{clearSightline:clearSightline===undefined?undefined:
  (origin,target)=>clearSightline(animate,origin,target)});
 if(!pose){dispose();return null;}
 let sightlineChecked=pose.checkedSightline;
 if(pose.default&&typeof clearSightline==="function"){
  // The canonical default keeps the exact camera but a supplemental
  // authored scene still needs a measured open lane from this fixed view.
  sightlineChecked=[12,20,32].some(d=>[-.30,0,.30].some(angle=>{
   const x=pose.x-Math.sin(angle)*d,z=pose.z-Math.cos(angle)*d;
   return clearSightline(animate,pose,{x,z,y:animate.height(x,z)+1.2})===true;
  }));
  if(!sightlineChecked){dispose();return null;}
 }
 return {site:cfg,world:animate,pose,sightlineChecked,features:features.map(f=>({...f})),obstacles:obstacles.map(o=>({...o})),
   waterSegments:wetSegments.map(s=>({...s,a:{...s.a},b:{...s.b}})),group,dispose,reviewed:false};
}

// Shared grounded landmark layer for explicitly authored legacy sites.
// It owns its supplemental scene, collision/water/sightline composition and
// cleanup; the existing world and save state remain untouched.
import * as T from "../vendor/three.module.min.js";
import {resolveLegacyViewpoint,resolveAuthoredLandmarkViewpoint} from "./v4LegacyViewpoints.js";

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

export function composeLegacyLandmarkScene(scene,world,cfg,{cover,clearSightline,decorate,accept,allowEmpty=false,authoredFraming=false}={}){
 if(!cfg||!Number.isInteger(cfg.region)||!scene?.isScene||typeof world!=="function"||typeof world.blocked!=="function"||typeof decorate!=="function"||typeof accept!=="function")return null;
 const anchor=resolveLegacyViewpoint(world,cfg.region,cfg.viewpointId);
 if(!anchor)return null;
 const group=new T.Group();group.name=cfg.regionId+" authored: "+cfg.feature;
 const materials=new Map(),solids=[],obstacles=[],wetSegments=[],features=[],paths=[];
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
 const ribbon=(points,half,color,kind,roughness=.94,isWater=kind==="spring-inlet"||kind==="river-channel")=>{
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
  if(isWater)for(let i=1;i<points.length;i++)wetSegments.push({a:points[i-1],b:points[i],half});
  paths.push({kind,half,points:points.map(p=>({...p}))});features.push({kind,...points[Math.floor(points.length/2)]});return true;
 };
 const dispose=()=>{
  group.removeFromParent();group.traverse(o=>o.geometry?.dispose());for(const m of materials.values())m.dispose();
 };
 const context={anchor,cfg,world,group,features,obstacles,wetSegments,ground,local,toLocal,wet,clearDisk,find,mesh,obstacle,cylinderBetween,rock,log,stump,willow,ribbon,searches,distance,habitat,yaw};
 decorate(context,cfg);
 if(!accept(context,cfg)||(!allowEmpty&&!group.children.length)){dispose();return null;}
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
 // A meaningful authored site frames the physical landmarks, rather than
 // blindly aiming at the old generic focal point. Prefer a wider dry camera
 // clearance from foreground cover, while retaining the tested safe minimum
 // and actual ray fallback for heavily wooded scenes.
 const tangible=features.filter(f=>!f.kind.startsWith("original-")),focus=tangible.length?[
  {x:tangible.reduce((x,f)=>x+f.x,0)/tangible.length,z:tangible.reduce((z,f)=>z+f.z,0)/tangible.length},
  ...tangible.map(f=>({x:f.x,z:f.z}))]:[];
 const rayCheck=clearSightline===undefined?undefined:(origin,target)=>clearSightline(animate,origin,target);
 const pose=(authoredFraming?resolveAuthoredLandmarkViewpoint(world,animate,cfg.region,cfg.viewpointId,cover,tangible,clearSightline):null)??resolveLegacyViewpoint(animate,cfg.region,cfg.viewpointId,cover,{clearSightline:rayCheck,preferredFocus:focus,clearance:2.15})??
  resolveLegacyViewpoint(animate,cfg.region,cfg.viewpointId,cover,{clearSightline:rayCheck,preferredFocus:focus});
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
   waterSegments:wetSegments.map(s=>({...s,a:{...s.a},b:{...s.b}})),paths:paths.map(p=>({...p,points:p.points.map(v=>({...v}))})),group,dispose,reviewed:false};
}

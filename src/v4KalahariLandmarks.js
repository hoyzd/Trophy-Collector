// Landscapes follow the existing dry terrain heights and water mask.
// They add original salt, sand, thorn brush and sandstone silhouettes.
import * as T from "../vendor/three.module.min.js";
import {kalahariAuthoredSite} from "./v4LegacyAuthoredSites.js";
import {planNavigation} from "./v4Navigation.js";
import {composeLegacyLandmarkScene} from "./v4LegacyLandmarkLayer.js";
function decorate(ctx,cfg){
 const {world,features,ground,local,toLocal,clearDisk,find,mesh,obstacle,cylinderBetween,rock,ribbon,searches,distance,habitat}=ctx;
 const sample=guide=>{
  const out=[];for(let i=1;i<guide.length;i++){const a=guide[i-1],b=guide[i],n=Math.max(1,Math.ceil(distance(a,b)/.35));for(let j=0;j<n;j++){const t=j/n;out.push({x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t});}}out.push(guide.at(-1));return out;
 };
 const surface=(p,rx,rz,color,kind,roughness=.94)=>{
  const n=32,rings=8,verts=[p.x,ground(p)+.065,p.z],ids=[];
  for(let ring=1;ring<=rings;ring++)for(let i=0;i<n;i++){
   const a=i*Math.PI*2/n,s=ring/rings*(1+.055*Math.sin(a*5)+.037*Math.cos(a*9));
   const q={x:p.x+rx*s*Math.cos(a),z:p.z+rz*s*Math.sin(a)};
   verts.push(q.x,ground(q)+.065,q.z);
   const c=1+(ring-1)*n+i,next=1+(ring-1)*n+(i+1)%n;
   if(ring===1)ids.push(0,next,c);
   else ids.push(c-n,next,c,c-n,next-n,next);
  }
  const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(verts,3));g.setIndex(ids);g.computeVertexNormals();
  // World-coordinate geometry: don't translate it twice.
  const m=mesh(g,color,{x:0,z:0},0,1,1,1,0,false,roughness);m.material.side=T.DoubleSide;
  features.push({kind,...p});
 };
 const salt=()=>{
  for(const [s,d] of [[0,13],[-4,13],[4,12],[-5,18],[5,18],[0,23]]){
   const p=find(s,d,3.7);if(!p)continue;
   const heights=Array.from({length:12},(_,i)=>ground({x:p.x+3*Math.cos(i*Math.PI/6),z:p.z+3*Math.sin(i*Math.PI/6)}));
   if(Math.max(...heights)-Math.min(...heights)>1.15)continue;
   surface(p,3.4,2.8,0xd8cfb6,"salt-pan");
   surface({x:p.x+.6,z:p.z-.3},1.6,1.4,0xe4dbc4,"salt-crust");return true;
  }return false;
 };
 const dune=()=>{
  // Select the real existing hill profile; never create visual-only
  // floating ground or claim a crest on a flat area.
  let best=null;
  for(const s of [-7,-5,-3,0,3,5,7])for(const d of [9,12,15,18,21,25,28]){
   const p=find(s,d,2.2);if(!p)continue;
   const h=ground(p),neighbors=[local(s-3,d),local(s+3,d),local(s,d-3),local(s,d+3)];
   const drop=h-Math.min(...neighbors.map(ground));
   if(drop>.25&&(!best||drop>best.drop))best={p,drop};
  }
  if(!best)return false;
  surface(best.p,2.3,1.8,0xc4a16e,"dune-crest");
  for(const side of [-1,0,1]){
   const guide=Array.from({length:9},(_,i)=>({x:best.p.x-1.6+i*.4,z:best.p.z+side*.45+.12*Math.sin(i*.48)}));
   if(guide.every(q=>clearDisk(q,.10,.03)))ribbon(guide,.045,0xb48c58,"wind-ripple");
  }return true;
 };
 const thorn=(side,depth)=>{
  const p=find(side,depth,.75);if(!p)return false;const g=ground(p);
  for(let i=0;i<7;i++){
   const a=i*2.39996,tip={x:p.x+.6*Math.cos(a),y:g+.65+(i%3)*.24,z:p.z+.6*Math.sin(a)};
   cylinderBetween({x:p.x,y:g+.1,z:p.z},tip,.07,.012,0x8d7148,6);
   mesh(new T.IcosahedronGeometry(1,0),i%2?0x82905a:0x69784b,tip,tip.y,.34,.28,.30,a);
  }
  obstacle(p,.53,"thorn-scrub");features.push({kind:"thorn-scrub",...p});return true;
 };
 const wash=()=>{
  for(const [sx,sd] of searches){
   const guide=[[-3,8],[-1.5,11],[.5,15],[-1,20],[-2,23],[.5,27]].map(([s,d])=>local(s+sx,d+sd));
   const pts=sample(guide);
   if(pts.every(q=>clearDisk(q,.85,.03))&&ribbon(pts,.76,0xc5a784,"dry-wash-bed"))return true;
  }
  const space={bounds:{minX:-habitat.half+1,maxX:habitat.half-1,minZ:-habitat.far+1,maxZ:-1},obstacles:world.obstacles,water:world.water};
  for(const [s,d,t,e] of [[-4,9,4,18],[-4,12,4,23],[-3,9,-3,22],[3,9,3,22],[-5,14,5,25],[0,8,0,23]]){
   const a=find(s,d,.85),b=find(t,e,.85);if(!a||!b||distance(a,b)<7)continue;
   const route=planNavigation(a,b,space,{cell:1.5,padding:.94,budget:3000});if(!route?.length)continue;
   const pts=sample(route);
   if(pts.every(q=>clearDisk(q,.83,.03))&&ribbon(pts,.76,0xc5a784,"dry-wash-bed"))return true;
  }return false;
 };
 const waterhole=()=>{
  // Existing Kalahari depression already uses the game's exact wet mask.
  // Real water-colored surface covers it, rather than inventing a second
  // nonphysical water body. The original free hunt depression remains intact.
  const p={x:0,z:-26};if(!world.water(p.x,p.z))return false;
  surface(p,9.1,6.35,0x8caaa0,"waterhole",.24);
  features.push({kind:"waterhole-edge",x:0,z:-20.5},{kind:"waterhole-edge",x:6.5,z:-22},{kind:"waterhole-edge",x:-6.5,z:-22});
  for(const side of [-1,1])thorn(side*4.6,12);
  return true;
 };
 const sandstone=(side,depth,r,h)=>{
  const p=find(side,depth,r);if(!p)return false;const g=ground(p);
  mesh(new T.DodecahedronGeometry(1,0),0xb38b63,p,g+h*.38,r,h*.61,r*.84,.3);
  for(let i=0;i<3;i++){
   mesh(new T.IcosahedronGeometry(1,0),i%2?0x8e6b4c:0xc3a27b,p,g+h*(.25+i*.23),r*(.85-i*.10),h*.13,r*.75,.4+i*.15);
  }
  obstacle(p,r,"sandstone");features.push({kind:"sandstone",...p});return true;
 };
 switch(cfg.feature){
 case "salt-pan":salt();break;
 case "dune-crest":dune();break;
 case "thorn-fence":
  thorn(-3.7,10);thorn(-5,13);thorn(-6.4,16);thorn(3.7,13);thorn(5,16);thorn(6.5,19);break;
 case "dry-wash":wash();break;
 case "waterhole":waterhole();break;
 case "rock-outcrop":
  sandstone(-4.8,12,1.25,2.6);sandstone(4.8,15,1.55,3.1);sandstone(-6,19,1.65,3.6);sandstone(7,22,1.18,2.9);break;
 }
}
function accept({features},cfg){
 const count=k=>features.filter(f=>f.kind===k).length;
 switch(cfg.feature){
 case "salt-pan":return count("salt-pan")===1&&count("salt-crust")===1;
 case "dune-crest":return count("dune-crest")===1;
 case "thorn-fence":return count("thorn-scrub")>=4;
 case "dry-wash":return count("dry-wash-bed")===1;
 case "waterhole":return count("waterhole")===1;
 case "rock-outcrop":return count("sandstone")>=3;
 }
 return false;
}
export function kalahariLandmarkScene(scene,world,site,label,{cover,clearSightline}={}){
 const cfg=kalahariAuthoredSite(site,label);
 return cfg?composeLegacyLandmarkScene(scene,world,cfg,{cover,clearSightline,decorate,accept,authoredFraming:true}):null;
}

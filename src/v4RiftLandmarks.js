// Original Rift Valley landscape elements using the shared legacy terrain,
// route validation and physically colliding landmark composition.
import * as T from "../vendor/three.module.min.js";
import {riftAuthoredSite} from "./v4LegacyAuthoredSites.js";
import {composeLegacyLandmarkScene} from "./v4LegacyLandmarkLayer.js";
import {planNavigation} from "./v4Navigation.js";
function decorate(ctx,cfg){
 const {features,ground,local,clearDisk,find,mesh,obstacle,cylinderBetween,rock,ribbon,searches,distance,habitat,world}=ctx;
 const samples=guide=>{
  const points=[];for(let i=1;i<guide.length;i++){
   const a=guide[i-1],b=guide[i],n=Math.max(1,Math.ceil(distance(a,b)/.4));
   for(let j=0;j<n;j++){const t=j/n;points.push({x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t});}
  }points.push(guide.at(-1));return points;
 };
 const track=(guide,width,color,kind)=>{
  for(const [sx,sd] of searches){
   const points=samples(guide.map(([s,d])=>local(s+sx,d+sd)));
   if(points.every(q=>clearDisk(q,width+.08,.03))&&ribbon(points,width,color,kind))return points;
  }
  const space={bounds:{minX:-habitat.half+1,maxX:habitat.half-1,minZ:-habitat.far+1,maxZ:-1},obstacles:[...world.obstacles],water:world.water};
  for(const [s,d,t,e] of [[-5,10,5,19],[-5,11,6,23],[-6,13,5,23],[-4,8,4,18],[-3,13,3,27],[-3,9,-3,20],[3,9,3,20],[0,10,0,25],[-4,15,4,27],[1,8,1,22],[-2,8,-2,22]]){
   const a=find(s,d,width+.2),b=find(t,e,width+.2);if(!a||!b||distance(a,b)<8)continue;
   const route=planNavigation(a,b,space,{cell:1.5,padding:width+.25,budget:3600});
   if(!route?.length)continue;const path=samples(route);
   if(path.every(q=>clearDisk(q,width+.08,.03))&&ribbon(path,width,color,kind))return path;
  }
  return null;
 };
 const thorn=(s,d,height,crown)=>{
  const p=find(s,d,1.1);if(!p)return false;
  const g=ground(p),base={x:p.x,y:g,z:p.z},fork={x:p.x+.12,y:g+height*.61,z:p.z+.08};
  cylinderBetween(base,fork,.18,.09,0x645039,9);
  for(let i=0;i<5;i++){
   const a=i*2.39996+s,tip={x:p.x+Math.cos(a)*crown,y:g+height*(.80+i%2*.08),z:p.z+Math.sin(a)*crown};
   cylinderBetween(fork,tip,.075,.026,0x806549,7);
   mesh(new T.IcosahedronGeometry(1,1),i%2?0x687147:0x7c8052,tip,tip.y+.12,crown*.65,.44,crown*.55,a);
  }
  obstacle(p,.29,"thorn-trunk");features.push({kind:"thorn-tree",...p});return true;
 };
 const cliff=(side,depth,r,h)=>{
  const p=find(side,depth,r);if(!p)return false;const g=ground(p);
  mesh(new T.DodecahedronGeometry(1,0),0x796b56,p,g+h*.43,r,h*.66,r*.85,side*.16);
  for(let i=0;i<3;i++){
   const q={x:p.x+(i-1)*r*.4,z:p.z+r*.18};
   mesh(new T.IcosahedronGeometry(1,0),i%2?0x9f8a6d:0x8e7d65,q,g+h*(.26+i*.19),r*.72,h*.15,r*.78,.3+i*.16);
  }
  obstacle(p,r,"escarpment-rock");features.push({kind:"escarpment-rock",...p});return true;
 };
 const road=(guide,width,kind)=>{
  const points=track(guide,width,kind==="salt-truck-bend"?0xd9c8aa:0xaa957a,kind);if(!points)return false;
  for(const side of [-1,1]){
   const line=points.map((p,i)=>{const a=points[Math.max(0,i-1)],b=points[Math.min(points.length-1,i+1)],dx=b.x-a.x,dz=b.z-a.z,n=Math.hypot(dx,dz)||1;return {x:p.x-dz/n*width*.55*side,z:p.z+dx/n*width*.55*side};});
   ribbon(line,.11,0x8b775e,kind+"-rut");
  }
  return points;
 };
 switch(cfg.feature){
 case "dry-pass":
  track([[-3,10],[-.8,15],[1,19],[-1.5,23],[.5,29]],.68,0xbaac86,"dry-pass-trail");
  cliff(-5.8,14,1.45,2.8);cliff(5.8,18,1.4,2.5);cliff(-7,24,1.75,3.7);break;
 case "thorn-trees":
  thorn(-4.5,12,3.8,1.25);thorn(4.5,15,4.6,1.5);thorn(-6,22,4.1,1.35);thorn(6.5,24,3.5,1.1);break;
 case "salt-truck-bend":
  road([[-5,10],[-2.5,13],[1.5,15],[2.5,18],[.5,22],[-3,25]],1.08,"salt-truck-bend");
  break;
 case "lookout-grove":
  thorn(-5.5,12,5.4,1.7);thorn(5.5,16,5.6,1.8);thorn(-6.5,21,4.9,1.7);
  cliff(6.5,23,1.1,1.4);break;
 case "bus-road":{
  const lane=road([[0,8],[.8,11],[1.6,15],[2.3,19],[3,23]],1.2,"bus-road");
  // Stone roadside delineators, placed only on clear dry shoulders. These
  // are physically solid and provide an honest identifiable route landmark.
  if(!lane)break;
  for(const side of [-1,1]){
   let p;for(const depth of [9,10,11,12,13,14,15]){const q=find(side*3.8,depth,.38);if(q&&lane.every(v=>distance(v,q)>1.56)){p=q;break;}}if(!p)continue;
   const g=ground(p);
   mesh(new T.BoxGeometry(.28,.92,.30),0xc9ba9b,p,g+.42,1,1,1,side*.13);
   mesh(new T.BoxGeometry(.31,.22,.33),0x817461,p,g+.78,1,1,1,side*.13);
   obstacle(p,.24,"roadside-stone");features.push({kind:"roadside-stone",...p});
  }
  break;}
 case "escarpment":
  cliff(-5.5,11,1.6,3.6);cliff(5.4,15,1.7,4.3);cliff(-7.2,22,1.4,3.4);cliff(7.3,25,1.7,4.6);break;
 }
}
function accept({features},cfg){
 const n=k=>features.filter(f=>f.kind===k).length;
 switch(cfg.feature){
 case "dry-pass":return n("dry-pass-trail")===1&&n("escarpment-rock")>=2;
 case "thorn-trees":return n("thorn-tree")>=3;
 case "salt-truck-bend":return n("salt-truck-bend")===1&&n("salt-truck-bend-rut")===2;
 case "lookout-grove":return n("thorn-tree")>=2&&n("escarpment-rock")>=1;
 case "bus-road":return n("bus-road")===1&&n("bus-road-rut")===2&&n("roadside-stone")>=1;
 case "escarpment":return n("escarpment-rock")>=3;
 }
 return false;
}
export function riftLandmarkScene(scene,world,site,label,{cover,clearSightline}={}){
 const cfg=riftAuthoredSite(site,label);
 return cfg?composeLegacyLandmarkScene(scene,world,cfg,{cover,clearSightline,decorate,accept,authoredFraming:true}):null;
}

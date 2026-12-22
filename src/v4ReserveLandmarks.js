// Original supplemental Reserve scenery for the exact authored six-site
// campaign catalog. This intentionally does not run on an old Free Hunt route.
import * as T from "../vendor/three.module.min.js";
import {reserveAuthoredSite} from "./v4LegacyAuthoredSites.js";
import {composeLegacyLandmarkScene} from "./v4LegacyLandmarkLayer.js";
const required=Object.freeze({deadfall:2,hairpin:1,bowl:4,willow:3,pass:2,spring:1});
function decorate(ctx,cfg){
 const {world,features,ground,local,toLocal,wet,clearDisk,find,mesh,rock,log,stump,willow,ribbon,searches,distance,habitat,yaw}=ctx;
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
   if(p.every(q=>clearDisk(q,.57,.02)))return ribbon(p,.48,0x947a56,"hairpin-cut");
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
   if(!ribbon(path,.34,0x59978b,"spring-inlet",.28))continue;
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
 }
function accept({features,toLocal},cfg){
 // Reject a patch that lacks its defining physical feature(s), rather than
 // quietly claiming generic scenery is the authored site.
 const primary=cfg.feature==="deadfall"?features.filter(f=>f.kind==="fallen-timber").length:
   cfg.feature==="hairpin"?features.filter(f=>f.kind==="hairpin-cut").length:
   cfg.feature==="spring"?features.filter(f=>f.kind==="spring-inlet").length:features.length;
 if(primary<required[cfg.feature])return false;
 if(cfg.feature==="pass"){
  const sides=features.map(f=>toLocal(f).side);
  if(!sides.some(s=>s< -2)||!sides.some(s=>s>2))return false;
 }
 return true;
 }
export function reserveLandmarkScene(scene,world,site,label,{cover,clearSightline}={}){
 const cfg=reserveAuthoredSite(site,label);
 return cfg?composeLegacyLandmarkScene(scene,world,cfg,{cover,clearSightline,decorate,accept}):null;
}

// Original site-specific savanna landmarks over the same existing shared
// terrain and resident population. Nothing in this module grants a route.
import * as T from "../vendor/three.module.min.js";
import {serengetiAuthoredSite} from "./v4LegacyAuthoredSites.js";
import {composeLegacyLandmarkScene} from "./v4LegacyLandmarkLayer.js";
import {planNavigation} from "./v4Navigation.js";
function decorate(ctx,cfg){
 const {world,features,ground,local,toLocal,wet,clearDisk,find,mesh,obstacle,cylinderBetween,rock,ribbon,searches,distance,habitat}=ctx;
 const pathFrom=guide=>{
  const path=[];
  for(let i=1;i<guide.length;i++){
   const a=guide[i-1],b=guide[i],n=Math.max(1,Math.ceil(distance(a,b)/.4));
   for(let j=0;j<n;j++){const t=j/n;path.push({x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t});}
  }
  path.push(guide.at(-1));return path;
 };
 const trail=(guide,width,color,kind)=>{
  for(const [sx,sd] of searches){
   const points=pathFrom(guide.map(([s,d])=>local(s+sx,d+sd)));
   if(points.every(q=>clearDisk(q,width+.06,.02)))return ribbon(points,width,color,kind);
  }
  return false;
 };
 const herdCrossing=()=>{
  // Reuse the game's real obstacle-aware navigation planner to create a
  // walkable worn crossing, not a straight decorative path through rocks.
  const space={bounds:{minX:-habitat.half+1,maxX:habitat.half-1,minZ:-habitat.far+1,maxZ:-1},
   obstacles:world.obstacles,water:world.water};
  for(const [s,d,t,e] of [[-5.5,10,5.5,17],[-4.8,11,4.8,15],[-6,14,6,20],[-4,9,4,16],[-5,15,5,24]]){
   const a=find(s,d,.75),b=find(t,e,.75);if(!a||!b||distance(a,b)<6)continue;
   const route=planNavigation(a,b,space,{cell:2,padding:.8,budget:2400});
   if(!route?.length)continue;
   const path=pathFrom(route);
   if(path.every(q=>clearDisk(q,.69,.02)))return ribbon(path,.6,0xc2b17c,"worn-crossing");
  }
  return false;
 };
 const mound=(side,depth,r,h)=>{
  const p=find(side,depth,r);if(!p)return false;
  const g=ground(p),turn=side*.7;
  // Fluted taper and eroded buttresses reproduce an original earthen
  // mound silhouette, each trunk-radius footprint physically obstructs.
  mesh(new T.CylinderGeometry(r*.22,r*.9,h,9),0xa87545,p,g+h*.5,1,1,1,turn);
  mesh(new T.IcosahedronGeometry(1,1),0xb6895b,p,g+h*.91,r*.29,h*.14,r*.27,turn);
  for(let i=0;i<4;i++){
   const a=i*Math.PI/2+turn,q={x:p.x+Math.cos(a)*r*.39,z:p.z+Math.sin(a)*r*.39};
   mesh(new T.ConeGeometry(r*.44,h*.72,7),i%2?0x94643c:0xbb8854,q,ground(q)+h*.36,1,1,1,a);
  }
  obstacle(p,r,"termite-mound");features.push({kind:"termite-mound",...p});return true;
 };
 const acacia=(side,depth,h)=>{
  const p=find(side,depth,1.5);if(!p)return false;
  const g=ground(p),a0={x:p.x,y:g,z:p.z},trunk={x:p.x+.18,y:g+h*.75,z:p.z-.12};
  cylinderBetween(a0,trunk,.25,.11,0x61482d,9);
  for(let i=0;i<5;i++){
   const a=i*Math.PI*2/5,tip={x:p.x+Math.cos(a)*1.9,y:g+h*.82+(i%2)*.18,z:p.z+Math.sin(a)*1.9};
   cylinderBetween(trunk,tip,.09,.035,0x765437,7);
   const canopy={x:tip.x+Math.cos(a)*.22,z:tip.z+Math.sin(a)*.22};
   mesh(new T.DodecahedronGeometry(1,1),i%2?0x75804a:0x647344,canopy,tip.y+.18,1.32,.49,1.08,a);
   mesh(new T.IcosahedronGeometry(1,1),0x87935a,canopy,tip.y+.43,.73,.25,.64,a);
  }
  mesh(new T.DodecahedronGeometry(1,1),0x75884a,p,g+h*.92,1.6,.5,1.5,.2);
  obstacle(p,.35,"acacia-trunk");features.push({kind:"acacia",...p});return true;
 };
 const river=()=>{
  // Attach a physical muddy-green seasonal channel to the real existing
  // Serengeti pool. It is not a painted water cue or a fictitious water mask.
  for(const angle of [2.55,2.3,2.8,2.05,3.05,1.8]){
   const end={x:9.6*Math.cos(angle),z:-26+6.7*Math.sin(angle)};
   const start={x:23*Math.cos(angle),z:-26+14*Math.sin(angle)};
   const near=toLocal(start);
   if(near.depth<6||near.depth>40||Math.abs(near.side)>near.depth*.85)continue;
   const path=Array.from({length:40},(_,i)=>{
    const t=i/39;return {x:start.x+(end.x-start.x)*t+.8*Math.sin(Math.PI*t),z:start.z+(end.z-start.z)*t};
   });
   if(world.water(start.x,start.z)||!world.water(end.x,end.z)||path.some(q=>Math.abs(q.x)+1.2>habitat.half||q.z< -habitat.far+1||
      world.obstacles.some(o=>distance(o,q)<o.r+.7)))continue;
   if(!ribbon(path,.8,0x879884,"river-channel",.29))continue;
   // Reeds and low bank stone at the actual water approach. All dense
   // trunks/boulders retain physical collision through the shared layer.
   for(const side of [-1,1]){
    const bank=find(near.side+side*1.6,near.depth,.35);
    if(bank){
     for(let i=0;i<6;i++){
      const a=i*2.4,p={x:bank.x+.28*Math.cos(a),z:bank.z+.28*Math.sin(a)};
      mesh(new T.ConeGeometry(.075,.85+i*.035,5),i%2?0x91904d:0x78814a,p,ground(p)+.38,.8,1,.8,a);
     }
     features.push({kind:"bank-reeds",...bank});
    }
    rock(near.side+side*2,near.depth+1.5,.5,.45,false);
   }
   return true;
  }
  return false;
 };
 switch(cfg.feature){
  case "dry-wash":
   trail([[-3.7,9],[-2,12],[.5,15],[-.4,18],[-2.6,22],[-1.4,25]],.85,0xc3a579,"dry-wash-bed");
   rock(-4,15,.7,.75,false);rock(2.8,19,.95,1.0,false);rock(-4.5,23,.65,.6,false);break;
  case "termite-flats":
   mound(-3.8,13,1.05,2.4);mound(4.5,15,.85,1.8);mound(-6,22,.95,2.1);mound(6.5,25,.62,1.3);break;
  case "herd-crossing":
   herdCrossing();
   rock(-5,18,.55,.45,false);rock(4.8,21,.7,.6,false);break;
  case "river-bank":river();break;
  case "acacia-ridge":
   acacia(-6,15,5.4);acacia(6.3,19,5.9);acacia(-7.2,24,4.8);
   rock(-6.8,19,1.4,2.1);rock(6.5,24,1.8,2.8);rock(-5.4,28,1.2,1.7);break;
  case "original-open":features.push({kind:"original-open-savanna",x:0,z:0});break;
 }
}
function accept({features},cfg){
 const count=kind=>features.filter(f=>f.kind===kind).length;
 switch(cfg.feature){
  case "dry-wash":return count("dry-wash-bed")===1;
  case "termite-flats":return count("termite-mound")>=3;
  case "herd-crossing":return count("worn-crossing")===1;
  case "river-bank":return count("river-channel")===1;
  case "acacia-ridge":return count("acacia")>=2&&count("rock")>=2;
  case "original-open":return count("original-open-savanna")===1;
 }
 return false;
}
export function serengetiLandmarkScene(scene,world,site,label,{cover,clearSightline}={}){
 const cfg=serengetiAuthoredSite(site,label);
 return cfg?composeLegacyLandmarkScene(scene,world,cfg,{cover,clearSightline,decorate,accept,allowEmpty:cfg.feature==="original-open"}):null;
}

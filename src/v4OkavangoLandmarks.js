// Original wetland formations on the actual existing Okavango terrain.
// New water is physically included in navigation masks, never decorative only.
import * as T from "../vendor/three.module.min.js";
import {okavangoAuthoredSite} from "./v4LegacyAuthoredSites.js";
import {composeLegacyLandmarkScene} from "./v4LegacyLandmarkLayer.js";
import {planNavigation} from "./v4Navigation.js";
function decorate(ctx,cfg){
 const {world,features,ground,local,toLocal,wet,clearDisk,find,mesh,obstacle,cylinderBetween,rock,ribbon,searches,distance,habitat}=ctx;
 const sample=guide=>{
  const points=[];for(let i=1;i<guide.length;i++){const a=guide[i-1],b=guide[i],n=Math.max(1,Math.ceil(distance(a,b)/.35));
   for(let j=0;j<n;j++){const t=j/n;points.push({x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t});}}
  points.push(guide.at(-1));return points;
 };
 const reed=(p,n=9,scale=1,papyrus=false)=>{
  if(!p)return false;const g=ground(p);
  for(let i=0;i<n;i++){
   const a=i*2.39996,q={x:p.x+.30*Math.cos(a),z:p.z+.30*Math.sin(a)},h=scale*(.72+(i%4)*.24);
   if(papyrus){
    cylinderBetween({x:q.x,y:g,z:q.z},{x:q.x+.05*Math.sin(a),y:g+h,z:q.z+.05*Math.cos(a)},.025,.017,0x71834a,5);
    mesh(new T.IcosahedronGeometry(1,0),0x85944c,q,g+h,.18,.10,.18,a);
   }else mesh(new T.ConeGeometry(.065*scale,h,5),i%2?0x81904e:0x596d3d,q,g+h/2,.9,1,.9,a);
  }
  features.push({kind:papyrus?"papyrus":"reed-clump",...p});return true;
 };
 const poolPoint=(a,s)=>({x:(24+(s-1)*11)*Math.cos(a),z:-24+(7+(s-1)*11)*Math.sin(a)});
 const angles=Array.from({length:48},(_,i)=>i*Math.PI/24);
 const bankCandidates=()=>{
  return angles.map(a=>({a,p:poolPoint(a,1.18)})).filter(({p})=>{
   const q=toLocal(p);return clearDisk(p,.7)&&Math.hypot(q.side,q.depth)<45;
  }).sort((a,b)=>{const q=toLocal(a.p),r=toLocal(b.p);return Math.hypot(q.side,q.depth-18)-Math.hypot(r.side,r.depth-18);});
 };
 const channel=(kind,half,loop=false)=>{
  for(const {a,p} of bankCandidates())for(const spread of [.20,.30,.38,.46])for(const reach of [1.55,1.7,1.85]){
   let pts,center;
   if(loop){
    // A connected crescent around a dry, actual bank peninsula.
    const start=poolPoint(a-spread,.96),end=poolPoint(a+spread,.96),outer=poolPoint(a,reach),left=poolPoint(a-spread*1.2,(reach+1)/2),right=poolPoint(a+spread*1.2,(reach+1)/2);
    center=poolPoint(a,1.21+(reach-1.55)*.35);pts=sample([start,left,outer,right,end]);
    if(!clearDisk(center,.65)||pts.some(q=>distance(q,center)<half+.72))continue;
   }else {
    const inner=poolPoint(a,.91),outer=poolPoint(a,reach),mid=poolPoint(a+spread*.22,(reach+1)/2);
    pts=sample([outer,mid,inner]);center=p;
   }
   if(pts.some(q=>Math.abs(q.x)+half+1>habitat.half||q.z< -habitat.far+half||q.z> -half-1||(!world.water(q.x,q.z)&&world.obstacles.some(o=>distance(o,q)<o.r+half+.12))))continue;
   if(!(world.water(pts.at(-1).x,pts.at(-1).z)&&pts.some(q=>!world.water(q.x,q.z))))continue;
   if(!ribbon(pts,half,0x6d9285,kind,.25,true))continue;
   features.push({kind:"dry-peninsula",...center});return {pts,center,a};
  }return null;
 };
 const mound=(p,r=.73,h=1.9)=>{
  if(!p||!clearDisk(p,r))return false;const g=ground(p);
  mesh(new T.CylinderGeometry(r*.22,r,h,9),0x9a7e53,p,g+h*.5);
  for(let i=0;i<4;i++){const a=i*Math.PI/2,q={x:p.x+Math.cos(a)*r*.42,z:p.z+Math.sin(a)*r*.42};
   mesh(new T.ConeGeometry(r*.46,h*.71,7),i%2?0x9a7650:0xb08c5f,q,ground(q)+h*.35);}
  obstacle(p,r,"termite-mound");features.push({kind:"termite-mound",...p});return true;
 };
 const ferry=()=>{
  for(const {a,p} of bankCandidates()){
   const inner=poolPoint(a,.91),outer=poolPoint(a,1.24);
   const dx=inner.x-outer.x,dz=inner.z-outer.z,len=Math.hypot(dx,dz),rx=-dz/len,rz=dx/len;
   if(!clearDisk(outer,1.05)||len<1.6||len>9||world.obstacles.some(o=>distance(o,p)<o.r+1.2))continue;
   const y=Math.max(ground(p),ground(inner),ground(outer))+.55;
   const n=Math.ceil(len/.27);
   for(let i=0;i<n;i++){
    const t=(i+.5)/n,q={x:outer.x+dx*t,z:outer.z+dz*t};
    mesh(new T.BoxGeometry(1.55,.12,len/n*.98),i%2?0x8d7151:0xa18058,q,y,1,1,1,Math.atan2(dx,dz),true);
   }
   for(const end of [outer,inner])for(const side of [-1,1]){
    const q={x:end.x+rx*.67*side,z:end.z+rz*.67*side};
    cylinderBetween({x:q.x,y:ground(q),z:q.z},{x:q.x,y:y+.65,z:q.z},.105,.08,0x67513e);
    obstacle(q,.14,"ferry-post");
   }
   features.push({kind:"ferry-landing",...p});return true;
  }return false;
 };
 const path=()=>{
  const width=.95,space={bounds:{minX:-habitat.half+1,maxX:habitat.half-1,minZ:-habitat.far+1,maxZ:-1},obstacles:world.obstacles,water:world.water};
  for(const [s,d,t,e] of [[-5,10,5,17],[-4,10,4,20],[-3,9,-3,21],[4,9,-4,20],[-5,13,5,25],[0,9,0,25]]){
   const a=find(s,d,width+.1),b=find(t,e,width+.1);if(!a||!b||distance(a,b)<7)continue;
   const route=planNavigation(a,b,space,{cell:1.5,padding:width+.2,budget:2900});if(!route?.length)continue;
   const pts=sample(route);
   if(pts.every(q=>clearDisk(q,width+.04,.02))&&ribbon(pts,width,0x9c9270,"elephant-path"))return true;
  }return false;
 };
 switch(cfg.feature){
 case "ferry-landing":ferry();reed(find(-4.5,11,.35),9,1.1);reed(find(4.5,13,.35),9,1.1);break;
 case "reed-island":{
  const c=channel("reed-island-channel",.58,true);if(c){reed(c.center,14,1.4);for(const side of [-1,1])reed(find(side*5,14,.35),12,1.4);}break;
 }
 case "original-floodplain":features.push({kind:"original-floodplain",x:0,z:0});break;
 case "papyrus-channel":{
  const c=channel("papyrus-channel",.68);if(c){const q=toLocal(c.center);for(const side of [-1,1])reed(find(q.side+side*1.4,q.depth,.35)??find(side*4.5,12,.35),15,1.65,true);}break;
 }
 case "termite-island":{
  const c=channel("termite-island-channel",.53,true);
  if(c)mound(c.center,.6,1.6);
  mound(find(-5,12,.7),.7,1.9);break;
 }
 case "elephant-path":path();reed(find(-5,12,.4),10,1.3);reed(find(5,16,.4),10,1.3);break;
 }
}
function accept({features},cfg){
 const n=k=>features.filter(f=>f.kind===k).length;
 switch(cfg.feature){
 case "ferry-landing":return n("ferry-landing")===1&&n("reed-clump")>=1;
 case "reed-island":return n("reed-island-channel")===1&&n("reed-clump")>=1;
 case "original-floodplain":return n("original-floodplain")===1;
 case "papyrus-channel":return n("papyrus-channel")===1&&n("papyrus")>=1;
 case "termite-island":return n("termite-island-channel")===1&&n("termite-mound")>=1;
 case "elephant-path":return n("elephant-path")===1;
 }
 return false;
}
export function okavangoLandmarkScene(scene,world,site,label,{cover,clearSightline}={}){
 const cfg=okavangoAuthoredSite(site,label);
 return cfg?composeLegacyLandmarkScene(scene,world,cfg,{cover,clearSightline,decorate,accept,authoredFraming:true,allowEmpty:cfg.feature==="original-floodplain"}):null;
}

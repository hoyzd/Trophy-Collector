// Original equatorial forest props shared by two distinct authored regions.
import * as T from "../vendor/three.module.min.js";
import {congoAuthoredSite} from "./v4LegacyAuthoredSites.js";
import {composeLegacyLandmarkScene} from "./v4LegacyLandmarkLayer.js";
import {planNavigation} from "./v4Navigation.js";
function decorate(ctx,cfg){
 const {anchor,world,features,ground,local,toLocal,clearDisk,find,mesh,obstacle,cylinderBetween,rock,log,stump,ribbon,searches,distance,habitat}=ctx;
 const sample=guide=>{
  const pts=[];for(let i=1;i<guide.length;i++){const a=guide[i-1],b=guide[i],n=Math.max(1,Math.ceil(distance(a,b)/.34));
   for(let j=0;j<n;j++){const t=j/n;pts.push({x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t});}}
  pts.push(guide.at(-1));return pts;
 };
 const path=(guide,width,color,kind)=>{
  for(const [sx,sd] of searches){
   const pts=sample(guide.map(([s,d])=>local(s+sx,d+sd)));
   if(pts.every(p=>clearDisk(p,width+.05,.03))&&ribbon(pts,width,color,kind))return pts;
  }
  const space={bounds:{minX:-habitat.half+1,maxX:habitat.half-1,minZ:-habitat.far+1,maxZ:-1},obstacles:[...world.obstacles],water:world.water};
  for(const [s,d,t,e] of [[-3,8,3,15],[-4,10,4,18],[-3,9,-3,19],[3,9,3,21],[0,8,0,21],[-5,13,5,24],[4,12,-4,23]]){
   const a=find(s,d,width+.08),b=find(t,e,width+.08);if(!a||!b||distance(a,b)<6)continue;
   const route=planNavigation(a,b,space,{cell:1.25,padding:width+.16,budget:3000});if(!route?.length)continue;
   const pts=sample(route);
   if(pts.every(p=>clearDisk(p,width+.05,.03))&&ribbon(pts,width,color,kind))return pts;
  }return null;
 };
 const offPath=(p,r,pts,width=.67)=>p&&(!pts||pts.every(q=>distance(p,q)>width+r+.1));
 const leaf=(p,y,a,size,color)=>{
  const v=[0,0,0],idx=[];
  for(let i=0;i<7;i++){const ang=i*Math.PI*2/7;
   v.push(Math.cos(ang-.21)*size*.25,0,Math.sin(ang-.21)*size*.25,Math.cos(ang)*size,.045,Math.sin(ang)*size,
          Math.cos(ang+.21)*size*.25,0,Math.sin(ang+.21)*size*.25);
   idx.push(0,1+i*3,2+i*3,0,2+i*3,3+i*3);}
  const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(v,3));g.setIndex(idx);g.computeVertexNormals();
  const m=mesh(g,color,p,y,1,1,1,a,false);m.material.side=T.DoubleSide;
 };
 const cassava=(s,d,pts)=>{
  const p=find(s,d,.41);if(!offPath(p,.3,pts))return false;const g=ground(p);
  for(let i=0;i<4;i++){const a=i*2.39996,t={x:p.x+.30*Math.cos(a),y:g+.8+(i%3)*.15,z:p.z+.30*Math.sin(a)};
   cylinderBetween({x:p.x,y:g,z:p.z},t,.035,.016,0x657e43,5);leaf(t,t.y,a,.36+(i%3)*.05,i%2?0x426e37:0x628c3b);}
  features.push({kind:"cassava",...p});return true;
 };
 const tree=(s,d,h,kind,pts)=>{
  let p;for(const [ds,dd] of searches){const q=find(s+ds,d+dd,1.05);if(offPath(q,.9,pts)){p=q;break;}}if(!p)return null;const g=ground(p),stem={x:p.x+.12,y:g+h*.76,z:p.z-.1};
  cylinderBetween({x:p.x,y:g,z:p.z},stem,.31,.14,0x564336,13);
  for(let i=0;i<5;i++){const a=i*Math.PI*2/5,x=p.x+.84*Math.cos(a),z=p.z+.84*Math.sin(a);
   cylinderBetween({x,y:ground({x,z})+.10,z},{x:p.x,y:g+1.13,z:p.z},.14,.18,0x67523e,7);}
  for(let i=0;i<6;i++){const a=i*2.39996,p2={x:p.x+Math.cos(a)*1.6,y:g+h*(.88+(i%2)*.07),z:p.z+Math.sin(a)*1.6};
   cylinderBetween(stem,p2,.09,.031,0x665444,7);mesh(new T.IcosahedronGeometry(1,1),i%2?0x426637:0x365831,p2,p2.y,1.25,.69,1.13,a);
   mesh(new T.IcosahedronGeometry(1,1),0x527442,p2,p2.y+.44,.73,.45,.79,a+.3);}
  obstacle(p,.68,"buttress-trunk");features.push({kind,...p});return {...p,h,g};
 };
 const fruit=(p,pts)=>{
  if(!offPath(p,.22,pts))return false;
  for(let i=0;i<5;i++){const a=i*2.39996,q={x:p.x+.28*Math.cos(a),z:p.z+.28*Math.sin(a)};
   mesh(new T.SphereGeometry(.10+(i%2)*.025,8,6),i%2?0x9a7044:0xba8b4d,q,ground(q)+.11,1,.92,.9,a,false);}
  features.push({kind:"fallen-forest-fruit",...p});return true;
 };
 const vines=(t,side)=>{
  if(!t)return;const top={x:t.x+.2,y:t.g+t.h*.70,z:t.z+.1};
  for(let i=0;i<4;i++){const a=i*2.39996+side,pts=[];
   for(let j=0;j<=8;j++){const f=j/8;pts.push({x:top.x+Math.cos(a)*(.3+f*.9)+.12*Math.sin(f*8+a),z:top.z+Math.sin(a)*(.3+f*.9),y:top.y-f*(t.h*.50+i*.1)});}
   for(let j=1;j<pts.length;j++)cylinderBetween(pts[j-1],pts[j],.035,.026,0x52653b,5);
   for(let j=2;j<pts.length;j+=2)leaf(pts[j],pts[j].y,a+j*.7,.18,0x557f40);}
  features.push({kind:"hanging-vines",x:t.x,z:t.z});
 };
 const bank=()=>{
  const cand=[];for(let i=0;i<48;i++){const a=i*Math.PI/24,p={x:25.8*Math.cos(a),z:-24+8.8*Math.sin(a)},q=toLocal(p);
   if(clearDisk(p,.6)&&Math.hypot(q.side,q.depth)<65)cand.push({p,a,score:Math.abs(q.side)+Math.abs(q.depth-15)*.35});}
  return cand.sort((a,b)=>a.score-b.score);
 };
 const reed=(p,papyrus=false)=>{
  if(!p)return false;const g=ground(p);
  for(let i=0;i<12;i++){const a=i*2.39996,q={x:p.x+.33*Math.cos(a),z:p.z+.33*Math.sin(a)},h=.9+(i%4)*.23;
   cylinderBetween({x:q.x,y:g,z:q.z},{x:q.x+.06,y:g+h,z:q.z},.022,.014,0x748247,5);
   if(papyrus)leaf(q,g+h,a,.24,0x6f8c46);else mesh(new T.ConeGeometry(.052,h*.55,5),0x83915b,q,g+h*.63,.7,1,.7,a,false);}
  features.push({kind:"wetland-reeds",...p});return true;
 };
 const boardwalk=(kind)=>{
  for(const {p,a} of bank()){
   const dry={x:26.5*Math.cos(a),z:-24+9.5*Math.sin(a)},wetPoint={x:22.8*Math.cos(a),z:-24+5.8*Math.sin(a)};
   const dx=wetPoint.x-dry.x,dz=wetPoint.z-dry.z,len=Math.hypot(dx,dz),rx=-dz/len,rz=dx/len;
   if(!clearDisk(dry,.95)||!world.water(wetPoint.x,wetPoint.z)||len<2.5)continue;
   const y=Math.max(ground(dry),ground(p),ground(wetPoint))+.45,n=Math.ceil(len/.26);
   for(let j=0;j<n;j++){const t=(j+.5)/n,q={x:dry.x+dx*t,z:dry.z+dz*t};
    mesh(new T.BoxGeometry(1.30,.11,len/n*.97),j%2?0x806749:0x937b56,q,y,1,1,1,Math.atan2(dx,dz));}
   for(const side of [-1,1]){
    const q={x:dry.x+rx*.57*side,z:dry.z+rz*.57*side},r={x:wetPoint.x+rx*.57*side,z:wetPoint.z+rz*.57*side};
    cylinderBetween({x:q.x,y:ground(q),z:q.z},{x:q.x,y:y+.95,z:q.z},.09,.07,0x574c3d);
    cylinderBetween({x:r.x,y:ground(r),z:r.z},{x:r.x,y:y+.95,z:r.z},.09,.07,0x574c3d);
    cylinderBetween({x:q.x,y:y+.92,z:q.z},{x:r.x,y:y+.92,z:r.z},.07,.07,0xa89064,7);
    obstacle(q,.13,"boardwalk-post");obstacle(r,.13,"boardwalk-post");
   }
   features.push({kind,...p});return true;
  }return false;
 };
 const route=(kind,width=.56,color=0x8e7e58)=>path([[-2,8],[-.5,12],[1.5,16],[.5,21]],width,color,kind);
 switch(cfg.feature){
 case "fruit-trail":{const pts=route("fruit-trail");
  if(pts){fruit(find(-2.8,12,.35),pts);fruit(find(3.2,15,.35),pts);tree(-5,17,5.9,"fruit-tree",pts);}break;}
 case "salt-lick":{const p=find(0,12,1.5);
  if(p){const pts=sample([{x:p.x-1.2,z:p.z-.3},{x:p.x,z:p.z-.9},{x:p.x+1.3,z:p.z-.4}]);
   if(pts.every(q=>clearDisk(q,.48,.03)))ribbon(pts,.45,0xd4cab1,"mineral-lick");
   for(const side of [-1,1]){const q=find(side*3.2,13,.65);if(q){mesh(new T.IcosahedronGeometry(1,1),0xd7cbb3,q,ground(q)+.33,.58,.47,.52,side*.48);obstacle(q,.55,"mineral-rock");features.push({kind:"mineral-rock",...q});}}}break;}
 case "logging-fork":{const pts=route("logging-track",.62,0x987f57);
  if(pts){const p=find(-4.8,13,1.6);if(offPath(p,1.6,pts))log(-4.8,13,2.1,.65);for(const [s,d] of [[4.8,13],[-4.8,16],[4.8,20],[-6,20]]){const q=find(s,d,.55);if(offPath(q,.65,pts))stump(s,d);}
   // A tall split stump near the established view is placed only when
   // the actual inherited field ray to the wood is open.
   for(const [side,depth] of [[-2.5,8],[2.5,8],[-4,9],[4,9],[-2.5,11],[2.5,11],[-5,12],[5,12]]){
    const p=local(side,depth);if(!clearDisk(p,.76)||!offPath(p,.7,pts))continue;
    const g=ground(p),o=new T.Vector3(anchor.x,anchor.y,anchor.z),delta=new T.Vector3(p.x,g+.9,p.z).sub(o),range=delta.length();
    const ray=new T.Raycaster(o,delta.normalize(),0,range);
    if(world.blocked(ray,range))continue;
    mesh(new T.CylinderGeometry(.48,.63,1.65,12),0x7c573a,p,g+.825);
    const top=mesh(new T.CircleGeometry(.47,18),0xd3b07d,p,g+1.654);top.rotation.x=-Math.PI/2;
    mesh(new T.BoxGeometry(.15,1.1,.12),0xb88553,{x:p.x+.10,z:p.z-.31},g+.78,1,1,1,.45);
    obstacle(p,.63,"logging-stump");features.push({kind:"logging-stump",...p});break;
   }
   // Cut-stump clusters are actual corridor-side landmarks, not distant
   // decorative props hidden behind unrelated inherited vegetation.
   for(const fraction of [.28,.48,.72]){
    const j=Math.max(1,Math.min(pts.length-2,Math.floor(pts.length*fraction))),a=pts[j-1],b=pts[j+1],p0=pts[j],dx=b.x-a.x,dz=b.z-a.z,len=Math.hypot(dx,dz);
    if(len<.01)continue;
    let placed=false;for(const side of [-1,1])for(const off of [1.65,1.95,2.25,2.6,3.0]){
     if(placed)continue;const p={x:p0.x-dz/len*side*off,z:p0.z+dx/len*side*off};
     if(!clearDisk(p,.60)||!offPath(p,.58,pts))continue;
     const g=ground(p);mesh(new T.CylinderGeometry(.36,.48,.88,12),0x74533a,p,g+.44);
     const top=mesh(new T.CircleGeometry(.35,14),0xc4a173,p,g+.884);top.rotation.x=-Math.PI/2;
     obstacle(p,.48,"logging-stump");features.push({kind:"logging-stump",...p});placed=true;
    }
   }}break;}
 case "cassava-edge":case "cassava-patch":{const pts=route(cfg.feature+"-lane",.53,0x947d59);
  if(pts)for(const s of [-3.4,-2.1,2.1,3.4])for(const d of [11,14,17])cassava(s,d,pts);break;}
 case "canopy-crossing":{const pts=route("canopy-trail",.58,0x807956);
  if(pts){vines(tree(-4.5,12,6.3,"canopy-tree",pts),-1);vines(tree(4.5,16,6.8,"canopy-tree",pts),1);}break;}
 case "swamp-trail":boardwalk("swamp-boardwalk");for(const s of [-4,4])reed(find(s,12,.35));break;
 case "reed-crossing":{const pts=route("reed-crossing-trail",.55,0x857b5d);
  if(pts)for(const s of [-3.3,3.3])for(const d of [11,15,18]){const p=find(s,d,.4);if(offPath(p,.4,pts))reed(p,true);}break;}
 case "vine-thicket":for(const [s,d] of [[-4,12],[4.6,14],[-6,19]])vines(tree(s,d,5.0,"vine-tree"),s);break;
 case "bridge-approach":boardwalk("bridge-approach");for(const s of [-4.5,4.5])reed(find(s,12,.35),true);break;
 case "forest-terrace":{const pts=route("forest-terrace-trail",.62,0x8b7958);
  if(pts){for(const [s,d] of [[-4,13],[4,17],[-5,21]]){const p=find(s,d,.85);if(offPath(p,.85,pts))rock(s,d,.85,1.2);}}break;}
 case "clinic-trail":{const pts=route("clinic-trail",.67,0xa08c6d);
  if(pts){for(const side of [-1,1]){const p=find(side*3.3,10,.27);if(!offPath(p,.27,pts))continue;
   const g=ground(p);cylinderBetween({x:p.x,y:g,z:p.z},{x:p.x,y:g+1.21,z:p.z},.065,.065,0x75634e);
   mesh(new T.BoxGeometry(.65,.26,.085),0xd8d3bc,p,g+1.14);obstacle(p,.09,"trail-marker");features.push({kind:"trail-marker",...p});}}break;}
 }
 const focusKind={"salt-lick":"mineral-rock","logging-fork":"logging-stump","clinic-trail":"trail-marker"}[cfg.feature];
 if(focusKind)features.sort((a,b)=>Number(b.kind===focusKind)-Number(a.kind===focusKind));
}
function accept({features},cfg){
 const n=k=>features.filter(f=>f.kind===k).length;
 switch(cfg.feature){
 case "fruit-trail":return n("fruit-trail")===1&&n("fallen-forest-fruit")>=1;
 case "salt-lick":return n("mineral-lick")===1;
 case "logging-fork":return n("logging-track")===1&&(n("fallen-timber")+n("stump"))>=1;
 case "cassava-edge":case "cassava-patch":return n(cfg.feature+"-lane")===1&&n("cassava")>=4;
 case "canopy-crossing":return n("canopy-trail")===1&&n("hanging-vines")>=1;
 case "swamp-trail":return n("swamp-boardwalk")===1&&n("wetland-reeds")>=1;
 case "reed-crossing":return n("reed-crossing-trail")===1&&n("wetland-reeds")>=2;
 case "vine-thicket":return n("hanging-vines")>=2;
 case "bridge-approach":return n("bridge-approach")===1&&n("wetland-reeds")>=1;
 case "forest-terrace":return n("forest-terrace-trail")===1&&n("rock")>=1;
 case "clinic-trail":return n("clinic-trail")===1&&n("trail-marker")>=1;
 }
 return false;
}
export function congoLandmarkScene(scene,world,region,site,label,{cover,clearSightline}={}){
 const cfg=congoAuthoredSite(region,site,label);
 return cfg?composeLegacyLandmarkScene(scene,world,cfg,{cover,clearSightline,decorate,accept,authoredFraming:true}):null;
}
export const westCongoLandmarkScene=(scene,world,site,label,options)=>congoLandmarkScene(scene,world,4,site,label,options);
export const eastCongoLandmarkScene=(scene,world,site,label,options)=>congoLandmarkScene(scene,world,5,site,label,options);

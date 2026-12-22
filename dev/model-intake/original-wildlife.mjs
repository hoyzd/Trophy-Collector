// Original continuous-surface wildlife. One indexed, skinned body per animal;
// smooth anatomical joins replace disconnected primitive meshes.
// Candidate only, until the actual field and visual checks pass.
import * as T from "../../vendor/three.module.min.js";
import {originalProfiles} from "./original-anatomy.mjs";
import {rigInstance,releaseSkin,groundRig,rollRig,limb} from "../../src/rig.js";
import {randomStream} from "../../src/dna.js";
import {crown} from "../../src/anatomy.js";
const templates=new Map(),V=T.Vector3,C=T.Color,{damp,smoothstep,lerp}=T.MathUtils;
const palette={Bushpig:{hide:0x634333,mask:0xa59a87,mane:0x352d28,nose:0x433735,shank:0x4d3d36,ear:0x8e796b,hoof:0x332e29},Buffalo:{hide:0x423a32,nose:0x26272a,mane:0x322c28,shank:0x39322c,ear:0x62534b,hoof:0x292827},Ostrich:{plume:0x29292b,white:0xddd7c9,skin:0x9d807a,beak:0x756764,hoof:0x48423d}};
const tet=[[0,5,1,6],[0,1,2,6],[0,2,3,6],[0,3,7,6],[0,7,4,6],[0,4,5,6]];
function compiled(cfg){
 return cfg.parts.map(p=>({...p,idx:cfg.bones.findIndex(b=>b[0]===p.bone),cos:Math.cos(p.pitch),sin:Math.sin(p.pitch),color:new C(palette[cfg.name][p.shade])}));
}
function dist(p,x,y,z){
 const a=x-p.c[0],b=y-p.c[1],d=z-p.c[2],u=(a*p.cos+b*p.sin)/p.r[0],v=(-a*p.sin+b*p.cos)/p.r[1],w=d/p.r[2];
 const k=Math.sqrt(u*u+v*v+w*w);
 if(k<1e-9)return -Math.min(...p.r);
 return k*(k-1)/Math.sqrt((u/p.r[0])**2+(v/p.r[1])**2+(w/p.r[2])**2);
}
function smoothMin(a,b,r){const h=Math.max(r-Math.abs(a-b),0)/r;return Math.min(a,b)-h*h*r*.25;}
function surface(cfg,parts){
 const step=cfg.spacing,lo=cfg.bird?[-.88,-.08,-.48]:[-1.0,-.08,-.53],hi=cfg.bird?[.85,2,.48]:[1.30,1.51,.53];
 const n=hi.map((v,i)=>Math.ceil((v-lo[i])/step)+1),[nx,ny,nz]=n,plane=nx*ny,values=new Float32Array(nx*ny*nz);
 const at=(i,j,k)=>i+j*nx+k*plane,xyz=i=>[lo[0]+(i%nx)*step,lo[1]+Math.floor(i/nx)%ny*step,lo[2]+Math.floor(i/plane)*step];
 for(let k=0;k<nz;k++)for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){
  const x=lo[0]+i*step,y=lo[1]+j*step,z=lo[2]+k*step;let d=Infinity;
  for(const p of parts)d=smoothMin(d,dist(p,x,y,z),p.blend);
  values[at(i,j,k)]=d;
 }
 const pos=[],indices=[],edges=new Map(),skin=[],weight=[],colors=[],tints=[];
 function vertex(a,b){
  const key=a<b?a+":"+b:b+":"+a;let index=edges.get(key);if(index!==undefined)return index;
  const A=xyz(a),B=xyz(b),t=values[a]/(values[a]-values[b]),P=A.map((v,i)=>lerp(v,B[i],t));
  index=pos.length/3;edges.set(key,index);pos.push(...P);
  const ds=parts.map(p=>dist(p,...P)),near=Math.min(...ds),acc=new Float64Array(cfg.bones.length),color=new C(0,0,0);let total=0,hide=0;
  for(let i=0;i<parts.length;i++){
   const p=parts[i],w=Math.exp(-(ds[i]-near)/.020);
   if(w<.001)continue;
   acc[p.idx]+=w;color.addScaledVector?color.addScaledVector(p.color,w):color.add(p.color.clone().multiplyScalar(w));total+=w;
   if(!["hoof","beak","nose","skin"].includes(p.shade))hide+=w;
  }
  color.multiplyScalar(1/total);
  const [x,y,z]=P,grain=.94+.055*Math.sin(117*x+26*y)*Math.cos(133*y-54*z)+.035*Math.sin(69*z-31*x);
  color.multiplyScalar(grain*(.89+.13*smoothstep(y,.3,1.1)));
  colors.push(color.r,color.g,color.b);tints.push(hide/total);
  const top=Array.from(acc,(v,i)=>[v,i]).sort((a,b)=>b[0]-a[0]).slice(0,4),sum=top.reduce((n,p)=>n+p[0],0);
  skin.push(...top.map(p=>p[1]));weight.push(...top.map(p=>p[0]/sum));return index;
 }
 const add=(a,b,c,inside,outside)=>{
  const A=new V().fromArray(pos,a*3),B=new V().fromArray(pos,b*3),D=new V().fromArray(pos,c*3);
  if(B.sub(A).cross(D.sub(A)).dot(outside.clone().sub(inside))<0)indices.push(a,c,b);else indices.push(a,b,c);
 };
 const mean=ids=>ids.reduce((s,i)=>s.add(new V(...xyz(i))),new V()).divideScalar(ids.length);
 for(let z=0;z<nz-1;z++)for(let y=0;y<ny-1;y++)for(let x=0;x<nx-1;x++){
  const p=at(x,y,z),cs=[p,p+1,p+nx+1,p+nx,p+plane,p+plane+1,p+plane+nx+1,p+plane+nx];
  if(cs.every(i=>values[i]>=0)||cs.every(i=>values[i]<0))continue;
  for(const t of tet){
   const inIds=t.map(i=>cs[i]).filter(i=>values[i]<0),outIds=t.map(i=>cs[i]).filter(i=>values[i]>=0);
   if(!inIds.length||!outIds.length)continue;
   const I=mean(inIds),O=mean(outIds);
   if(inIds.length===1){const a=inIds[0],v=outIds.map(b=>vertex(a,b));add(...v,I,O)}
   else if(outIds.length===1){const a=outIds[0],v=inIds.map(b=>vertex(a,b));add(...v,I,O)}
   else{const [a,b]=inIds,[c,d]=outIds,A=vertex(a,c),B=vertex(a,d),C=vertex(b,c),D=vertex(b,d);add(A,B,C,I,O);add(B,D,C,I,O)}
  }
 }
 const g=new T.BufferGeometry();
 g.setAttribute("position",new T.Float32BufferAttribute(pos,3));g.setAttribute("color",new T.Float32BufferAttribute(colors,3));g.setAttribute("skinIndex",new T.Uint16BufferAttribute(skin,4));g.setAttribute("skinWeight",new T.Float32BufferAttribute(weight,4));g.setAttribute("pigmentMask",new T.Float32BufferAttribute(tints,1));g.setIndex(indices);g.computeVertexNormals();g.computeBoundingBox();
 if(indices.length/3>65000||!indices.length)throw Error("Original mesh budget "+indices.length/3);
 return g;
}
export function originalTemplate(name){
 if(templates.has(name))return templates.get(name);
 const cfg=originalProfiles[name]?.();if(!cfg)throw Error("Unsupported original body");
 const geo=surface(cfg,compiled(cfg)),mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.91});
 const mesh=new T.SkinnedMesh(geo,mat);mesh.name="Coat";
 const bones=cfg.bones.map(([name])=>{const b=new T.Bone();b.name=name;return b});
 const byName=n=>bones[cfg.bones.findIndex(b=>b[0]===n)];
 for(let i=0;i<bones.length;i++){
  const [,parent,p]=cfg.bones[i],b=bones[i];
  if(parent){const q=cfg.bones.find(r=>r[0]===parent)[2];b.position.set(...p.map((v,j)=>v-q[j]));byName(parent).add(b)}else{b.position.set(...p);mesh.add(b)}
 }
 const scene=new T.Group();scene.add(mesh);scene.updateMatrixWorld(true);mesh.bind(new T.Skeleton(bones));
 const result={cfg,scene};templates.set(name,result);return result;
}
function pigmentation(mat,g,cfg){
 const mark=new T.Vector3(["Natural","Pale","Leucistic","Albino","Melanistic","Piebald"].indexOf(g.coat),randomStream(g.seed+"/original-coat")()*6,cfg.bird&&g.sex==="Female"?1:0);
 mat.color.setScalar(.92+.16*g.shade);
 mat.onBeforeCompile=s=>{
  s.uniforms.mark={value:mark};
  s.vertexShader="attribute float pigmentMask; varying float mask; varying vec3 rest;\n"+s.vertexShader.replace("#include <begin_vertex>","#include <begin_vertex>\nrest=position;mask=pigmentMask;");
  s.fragmentShader="varying float mask; varying vec3 rest; uniform vec3 mark;\n"+s.fragmentShader.replace("#include <color_fragment>",`
   #include <color_fragment>
   float n=sin(163.*rest.y+32.*rest.x+3.*sin(67.*rest.z))*sin(207.*rest.z-54.*rest.x+3.*sin(81.*rest.y));
   float m=sin(83.*rest.x+121.*rest.z)*sin(93.*rest.y-24.*rest.x);
   float fur=.92+.065*n+.025*m;
   diffuseColor.rgb*=mix(1.,fur,mask);
   if(mark.z>0.)diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.24,.18,.13)+diffuseColor.rgb*.22,mask);
   if(mark.x==1.)diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.52,.43,.35),.36*mask);
   if(mark.x==2.)diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.77,.70,.60),.76*mask);
   if(mark.x==3.)diffuseColor.rgb=mix(vec3(.59,.34,.30),vec3(.86,.79,.70),mask);
   if(mark.x==4.)diffuseColor.rgb*=mix(1.,.24,mask);
   if(mark.x==5.)diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.74,.67,.57),mask*smoothstep(.42,.58,sin(12.*rest.x+mark.y)+.65*cos(19.*rest.z+rest.y*6.)));
  `);
 };
}
export function originalAnimal(scene,spec,boss,g){
 const {cfg,scene:template}=originalTemplate(spec.name),root=new T.Group(),body=rigInstance(template,new T.Sphere(new V(0,.9,0),2),scene);
 const length=.53+.47*g.frame,width=.45+.55*g.chest;
 body.scale.set(length,1,width);root.scale.setScalar(g.unit);root.add(body);scene.add(root);
 const mesh=body.getObjectByName("Coat");mesh.castShadow=mesh.receiveShadow=true;const joint=n=>body.getObjectByName(n),head=joint("Head"),neck=joint("Neck"),spine=joint("Spine"),mid=joint("NeckMid");
 pigmentation(mesh.material,g,cfg);
 const details=[];
 function detail(p,r,color){
  const obj=new T.Mesh(new T.SphereGeometry(1,14,10),new T.MeshStandardMaterial({color,roughness:.45}));
  obj.position.set(...p.map((v,i)=>v-cfg.bones.find(b=>b[0]==="Head")[2][i]));obj.scale.set(...r);head.add(obj);details.push(obj);
 }
 const [ex,ey,ez]=cfg.eyes[0];
 for(const side of [-1,1]){
  detail([ex,ey,side*ez],cfg.bird?[.021,.019,.012]:[.027,.021,.013],g.coat==="Albino"?0x934940:0x241a13);
  detail([ex+.005,ey+.005,side*(ez+.010)],[.006,.006,.004],0xccc5af);
  if(!cfg.bird){
   const x=cfg.name==="Bushpig"?1.13:1.18,y=cfg.name==="Bushpig"?.65:.75;
   detail([x,y,side*.051],[.012,.020,.022],0x292321);
  }
 }
 let crownRoot;
 root.updateMatrixWorld(true);
 if(!cfg.bird){
  crownRoot=crown(head,spec,g,boss);
  const at=new V(cfg.headOrigin[0]*length,cfg.headOrigin[1],0);
  crownRoot.matrix.copy(head.matrixWorld.clone().invert().multiply(root.matrixWorld).multiply(new T.Matrix4().compose(at,new T.Quaternion(),new V().setScalar(.01/g.unit))));
  crownRoot.matrixAutoUpdate=false;
 }
 const torso={position:new V(...cfg.torso[0]),scale:new V(...cfg.torso[1])};torso.position.x*=length;torso.scale.x*=length;torso.scale.z*=width;
 const names=cfg.bird?["HindL","HindR"]:["HindL","ForeL","HindR","ForeR"],legs=names.map(n=>limb(joint,n)),point=new V(),rest=spine.position.y;
 let cycle=0,motion=0,feed=0,alert=0,bed=0,disposed=false;
 function fieldPose(a,dt,trail,t,height){
  const steps=Math.max(1,Math.ceil(dt/.125)),speed=Math.max(0,a.velocity??0)/g.unit,run=smoothstep(speed,.8,2.4),stride=cfg.stride+(cfg.bird?.68:.44)*run,stance=.62-.20*run,prev=cycle;
  for(let k=0;k<steps;k++){
   const d=dt/steps;motion=damp(motion,speed>.015?1:0,8,d);feed=damp(feed,["graze","drink","feed"].includes(a.mode)?1:0,4,d);alert=damp(alert,["alert","flee","charge"].includes(a.mode)?1:0,5,d);bed=damp(bed,["rest","bed"].includes(a.mode)?1:0,4,d);cycle+=speed*d/(stride*length);
  }
  const wave=cycle*Math.PI*2,dip=motion*(.025-.014*Math.cos(wave*2))+(cfg.bird?.20:.08)*bed+.035*feed;
  spine.position.y=rest-dip;
  legs.forEach((leg,i)=>{
   const delay=cfg.bird?i*.5:lerp(i*.25,[0,.32,.12,.44][i],run),phase=(cycle+1-delay)%1;
   if(motion<.0001&&dip<.001){
    const n=names[i];for(const suffix of ["","Knee","Foot"])joint(n+suffix).rotation.set(0,0,0);
   }else leg.solve(phase,motion,dip,stride,stance,cfg.bird?.17+.13*run:.065+.06*run);
   if(Math.floor(cycle-delay)!==Math.floor(prev-delay)&&trail?.step)trail.step(a,leg.foot.getWorldPosition(point),t);
  });
  const time=t+(a.phase??0);
  neck.rotation.z=(cfg.bird?-1.0:-.85)*feed+.09*alert+.018*Math.sin(time*1.8)-.09*bed;
  head.rotation.z=.24*feed-.05*alert+.015*Math.cos(time*2.1);
  head.rotation.y=.15*Math.sin(time*.8)*(1-motion)*(1-feed);
  if(mid){mid.rotation.z=-.79*feed+.035*Math.sin(time);head.rotation.z=-.19*feed;}
  const tail=joint("Tail");tail.rotation.y=.08*Math.sin(time*2);tail.rotation.z=.12*run+.03*Math.sin(wave);
  for(const [i,s] of ["L","R"].entries()){const ear=joint("Ear"+s),wing=joint("Wing"+s);if(ear)ear.rotation.y=(i?1:-1)*(.12*alert+.18*Math.max(0,Math.sin(time*2+i))**8);if(wing)wing.rotation.x=(i?1:-1)*.10*run;}
  groundRig(a,height);
  mesh.skeleton.update();let low=Infinity;
  for(let i=0;i<mesh.geometry.attributes.position.count;i+=5){mesh.getVertexPosition(i,point).applyMatrix4(mesh.matrixWorld);low=Math.min(low,point.y-height(point.x,point.z));}
  if(Number.isFinite(low))root.position.y-=low;root.updateMatrixWorld(true);
 }
 function skinZone(part,p){if(part===head||part.name.startsWith("Ear"))return "Head";if(part===neck||part===mid)return "Neck";const q=p.clone().sub(torso.position).divide(torso.scale);return Math.abs(q.x)<1&&Math.abs(q.y)<1&&Math.abs(q.z)<1.15?"Torso":"Body"}
 root.updateMatrixWorld(true);
 return {root,head,neck,torso,crownRoot,meshes:[mesh],fieldPose,skinZone,collapse:rollRig,dispose(){if(disposed)return;disposed=true;for(const obj of details){obj.geometry.dispose();obj.material.dispose()}for(const obj of crownRoot?.children??[])obj.geometry?.dispose();releaseSkin(mesh);root.removeFromParent()}};
}

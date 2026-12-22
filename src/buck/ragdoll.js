// Whitetail-only articulated collapse pilot. Fixed step, bounded joint
// rotations, gravity, terrain impulses and friction. No living-body cost.
// The existing harvest/impact simulation remains the authority.
import * as T from "../../vendor/three.module.min.js";
const clamp=T.MathUtils.clamp, H=1/120, G=9.81;
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
export function integrateHinge(j,torque,dt=H){
 j.v=(j.v+torque*dt)*Math.exp(-j.damping*dt);
 const next=j.angle+j.v*dt;
 j.angle=clamp(next,j.min,j.max);
 if(next!==j.angle)j.v*= -.12;
 return j.angle;
}
export function terrainImpulse(velocity,normal,friction=.72){
 const approach=velocity.dot(normal);
 if(approach>=0)return velocity.clone();
 const tangent=velocity.clone().addScaledVector(normal,-approach);
 const magnitude=tangent.length();
 if(magnitude>0)tangent.multiplyScalar(Math.max(0,1-friction*(-approach)/magnitude));
 return tangent.addScaledVector(normal,-approach*.06);
}
export function groundFriction(v,n,budget){
 const tangent=v.clone().addScaledVector(n,-v.dot(n)),len=tangent.length();
 if(len>0)v.addScaledVector(tangent,-Math.min(1,Math.max(0,budget)/len));
 return v;
}
function normalAt(height,p){
 const d=.08;
 return V(height(p.x-d,p.z)-height(p.x+d,p.z),2*d,height(p.x,p.z-d)-height(p.x,p.z+d)).normalize();
}
function joint(actor,name,child,min,max,rest,damping=5){
 const bone=actor.bone(name),end=actor.bone(child);
 if(!bone||!end)return null;
 const angle=bone.rotation.z;
 return {bone,end,angle,v:0,min:Math.min(min,angle),max:Math.max(max,angle),rest,damping};
}
function create(a){
 const root=a.root,unit=a.genes.unit,hit=a.impacts?.at(-1),side=(hit?.direction?.[2]??1)>0?1:-1;
 root.updateMatrixWorld(true);
 const pivot=a.torso.position.clone();
 const center=root.localToWorld(pivot.clone());
 const joints=[];
 for(const side of ["Left","Right"]){
  for(const args of [
    ["FrontUpper","FrontElbow",-1.15,1.1,-.38],
    ["FrontElbow","FrontLower",-.5,2.1,1.2],
    ["FrontLower","FrontFoot",-3.13,.25,-2.1],
    ["RearUpper","RearStifle",-1.05,1.45,.75],
    ["RearStifle","RearLower",-2.2,.65,-1.3],
    ["RearLower","RearFoot",-.45,2.4,1.7]]){
   const [name,child,min,max,rest]=args;
   const j=joint(a,name+side,child+side,min,max,rest);
   if(j)joints.push(j);
  }
 }
 const neck=joint(a,"Neck","Skull",-1.8,.7,-.7,3.4);
 if(neck)joints.push(neck);
 // Skull has no required muzzle joint; use its current local angle as
 // a damped hinge attached to the neck and a real forward contact tip.
 const skull=a.bone("Skull");
 const head={bone:skull,end:null,angle:skull.rotation.z,v:0,min:Math.min(-.9,skull.rotation.z),max:Math.max(.95,skull.rotation.z),rest:.12,damping:4.2};
 joints.push(head);
 const yaw=root.rotation.y,pace=clamp(a.velocity||0,0,5.8),critical=["Neck","Heart","Head"].includes(hit?.zone);
 const roll=V(side*(critical?1.75:.95+pace*.27),0,hit?.zone==="Abdomen"?.58:-.36);
 return {center,pivot,joints,velocity:V(Math.cos(yaw)*pace*.62,-.12,-Math.sin(yaw)*pace*.62),angular:roll,
  yaw,unit,elapsed:0,accumulator:0,quiet:0,contacts:0,side,steps:0};
}
function updateRoot(a,s){
 a.root.position.copy(s.center).sub(s.pivot.clone().multiplyScalar(s.unit).applyQuaternion(a.root.quaternion));
 a.root.updateMatrixWorld(true);
}
function contactPoints(a,s){
 const root=a.root,torso=a.torso,points=[];
 for(const x of [-.82,0,.82])for(const z of [-.86,0,.86]){
  const y=-Math.sqrt(Math.max(.05,1-x*x-z*z*.65));
  for(const sign of [-1,1])points.push(root.localToWorld(V(torso.position.x+x*torso.scale.x,torso.position.y+sign*y*torso.scale.y,torso.position.z+z*torso.scale.z)));
 }
 for(const side of ["Left","Right"])for(const name of ["FrontElbow","FrontLower","FrontFoot","RearStifle","RearLower","RearFoot"])
  points.push(a.bone(name+side).getWorldPosition(V()).add(V(0,-.025*s.unit,0)));
 points.push(a.head.localToWorld(V(.17,0,0)),a.neck.getWorldPosition(V()));
 // Sample actual individual rack geometry, including long asymmetric tines.
 for(const mesh of a.crownRoot?.children??[]){
  const attr=mesh.geometry?.attributes?.position;
  if(!mesh.isMesh||!attr)continue;
  const stride=Math.max(1,Math.floor(attr.count/36));
  for(let i=0;i<attr.count;i+=stride)points.push(V().fromBufferAttribute(attr,i).applyMatrix4(mesh.matrixWorld));
 }
 return points;
}
// Resolve body proxy contacts against actual upright solid obstacles.
// Foliage is deliberately excluded; dissipative contact, not a bounce.
export function trunkContact(p,obstacle,height,margin=.035){
 const dx=p.x-obstacle.x,dz=p.z-obstacle.z,base=height(obstacle.x,obstacle.z);
 if(p.y<base-.03||p.y>base+obstacle.h||!(obstacle.r>0))return null;
 const d=Math.hypot(dx,dz),depth=obstacle.r+margin-d;
 if(depth<=0)return null;
 const normal=d>1e-6?V(dx/d,0,dz/d):V(1,0,0);
 return {normal,depth};
}
// Oriented creek stone contact, based on the rendered mesh bounds.
export function rockContact(p,o,margin=.025){
 const c=Math.cos(o.yaw??0),s=Math.sin(o.yaw??0),dx=p.x-o.x,dz=p.z-o.z;
 const x=dx*c-dz*s,y=p.y-o.y,z=dx*s+dz*c;
 const rx=o.rx+margin,ry=o.ry+margin,rz=o.rz+margin;
 const q=Math.hypot(x/rx,y/ry,z/rz);
 if(q>=1||!Number.isFinite(q))return null;
 if(q<1e-7)return {normal:V(0,1,0),depth:ry};
 const local=V(x/(rx*rx),y/(ry*ry),z/(rz*rz)).normalize();
 const normal=V(local.x*c+local.z*s,local.y,-local.x*s+local.z*c);
 return {normal,depth:Math.min(rx,ry,rz)*(1-q)};
}
function props(a,s,height){
 const obstacles=a.ragdollObstacles??[];
 if(!obstacles.length)return;
 const local=obstacles.filter(o=>Math.hypot(o.x-s.center.x,o.z-s.center.z)<=o.r+3*s.unit);
 if(!local.length)return;
 // A few conservative passes resolve the worst proxy penetration.
 for(let pass=0;pass<3;pass++){
  let hit=null;
  for(const p of contactPoints(a,s))for(const o of local){
   const c=o.kind==="rock"?rockContact(p,o):trunkContact(p,o,height);
   if(c&&(!hit||c.depth>hit.depth))hit=c;
  }
  if(!hit)break;
  s.propContacts=(s.propContacts??0)+1;
  if(hit.normal.y>.4)s.propSupport=s.elapsed+.09;
  s.center.addScaledVector(hit.normal,Math.min(.25,hit.depth+.002));
  s.velocity.copy(terrainImpulse(s.velocity,hit.normal,.45));
  s.angular.multiplyScalar(.82);
  updateRoot(a,s);
 }
}
function step(a,s,height){
 const root=a.root,dt=H;
 s.elapsed+=dt;s.steps++;
 // Hinge torques use gravity projected into each parent frame; joints
 // remain constrained to authored sagittal flexion, with weak passive
 // flexion and damping rather than an imposed death animation.
 for(const j of s.joints){
  const origin=j.bone.getWorldPosition(V()),end=j.end?j.end.getWorldPosition(V()):j.bone.localToWorld(V(.18,0,0));
  const lever=end.clone().sub(origin);
  const axis=V(0,0,1).applyQuaternion(j.bone.parent.getWorldQuaternion(new T.Quaternion()));
  const torque=lever.clone().cross(V(0,-G,0)).dot(axis)/Math.max(.035,lever.lengthSq());
  const penetration=height(end.x,end.z)+.025*s.unit-end.y;
  const support=penetration>0?lever.clone().cross(V(0,Math.min(24,penetration*100),0)).dot(axis)/Math.max(.035,lever.lengthSq()):0;
  j.bone.rotation.z=integrateHinge(j,clamp(torque+support,-35,35)+(j.rest-j.angle)*5);
 }
 s.velocity.y-=G*dt;
 s.center.addScaledVector(s.velocity,dt);
 // The roll and pitch axes are local to the travel heading.
 root.rotation.order="YXZ";root.rotation.y=s.yaw;
 root.rotation.x+=s.angular.x*dt;root.rotation.z+=s.angular.z*dt;
 s.angular.multiplyScalar(Math.exp(-1.7*dt));
 updateRoot(a,s);
 let deepest=null,depth=0;
 for(const p of contactPoints(a,s)){
  const d=height(p.x,p.z)-p.y;
  if(d>depth){depth=d;deepest=p;}
 }
 // Coarse supports and sampled skin/rack supports share the same
 // impulse response. A skin correction alone must not cancel gravity
 // while leaving all of the original horizontal momentum intact.
 if(s.steps%4===0){
  const sample=meshLowest(a,height,false);
  if(sample.bottom<0){
   s.meshContacts=(s.meshContacts??0)+1;
   s.meshSupport=s.elapsed+.045;
   if(-sample.bottom>depth){depth=-sample.bottom;deepest=sample.point;}
  }
 }
 if(deepest){
  s.contacts++;
  const n=normalAt(height,deepest),r=deepest.clone().sub(s.center);
  const axes={x:V(Math.cos(s.yaw),0,-Math.sin(s.yaw)),z:V(Math.sin(s.yaw),0,Math.cos(s.yaw))};
  const omega=axes.x.clone().multiplyScalar(s.angular.x).addScaledVector(axes.z,s.angular.z);
  const approach=s.velocity.clone().add(omega.cross(r)).dot(n);
  if(approach<0){
   const lever=r.clone().cross(n),ix=lever.dot(axes.x),iz=lever.dot(axes.z);
   const inertiaX=Math.max(.04,.13*s.unit*s.unit),inertiaZ=Math.max(.08,.38*s.unit*s.unit);
   const impulse=-1.02*approach/(1+ix*ix/inertiaX+iz*iz/inertiaZ);
   s.velocity.addScaledVector(n,impulse);
   s.angular.x+=ix*impulse/inertiaX;s.angular.z+=iz*impulse/inertiaZ;
   groundFriction(s.velocity,n,.55*impulse);
  }
  s.center.y+=depth+.001;
  s.supportNormal=n;s.supportUntil=s.elapsed+.045;
  s.angular.multiplyScalar(.955);
  updateRoot(a,s);
 }
 props(a,s,height);
 if(s.supportNormal&&s.supportUntil>s.elapsed){
  // Coulomb friction from the supported weight, including between
  // sampled skin contacts. No air drag pretending to be ground friction.
  groundFriction(s.velocity,s.supportNormal,.64*G*dt*Math.max(.2,s.supportNormal.y));
 }
 s.angular.x=clamp(s.angular.x,-5,5);s.angular.z=clamp(s.angular.z,-4,4);
 const supported=!!deepest||(s.supportUntil??0)>s.elapsed||(s.propSupport??0)>s.elapsed;
 const lying=Math.abs(Math.cos(root.rotation.x)*Math.cos(root.rotation.z))<.48;
 if(s.elapsed>.55&&supported&&lying&&s.velocity.lengthSq()<1.2){
  // Dissipate low-energy contact oscillations, not a prescribed pose.
  s.velocity.multiplyScalar(Math.exp(-12*dt));
  s.angular.multiplyScalar(Math.exp(-14*dt));
  for(const j of s.joints)j.v*=Math.exp(-12*dt);
 }
 const energy=s.velocity.lengthSq()+s.angular.lengthSq()*.12;
 const jointSpeed=Math.max(...s.joints.map(j=>Math.abs(j.v)));
 s.quiet=supported&&lying&&energy<.085&&jointSpeed<1.2?s.quiet+dt:0;
}
function meshLowest(a,height,exact){
 const p=V();let bottom=Infinity,point=null;
 a.root.updateMatrixWorld(true);
 for(const mesh of [...a.meshes,...(a.crownRoot?.children??[]).filter(o=>o.isMesh)]){
  const attr=mesh.geometry.attributes.position;
  for(let i=0;i<attr.count;i+=exact?1:17){
   mesh.getVertexPosition(i,p).applyMatrix4(mesh.matrixWorld);
   const gap=p.y-height(p.x,p.z);
   if(gap<bottom){bottom=gap;point=p.clone();}
  }
 }
 return {bottom,point};
}
function meshGround(a,s,height,exact){
 const {bottom}=meshLowest(a,height,exact);
 if(Number.isFinite(bottom)&&(bottom<0||exact)){
  s.center.y-=bottom;updateRoot(a,s);
 }
 return bottom;
}
export function deerRagdoll(a,dt,height){
 if(a.settled)return;
 const s=a.ragdoll??=create(a);
 s.accumulator+=clamp(dt,0,.15);
 while(s.accumulator+1e-9>=H&&s.elapsed<3.2&&!(s.elapsed>.65&&s.quiet>.35)){
  step(a,s,height);s.accumulator-=H;
 }
 const settled=s.elapsed>=3.2||s.elapsed>.65&&s.quiet>.35;
 if(settled)meshGround(a,s,height,(s.propSupport??0)<=s.elapsed);
 a.ground=height(a.root.position.x,a.root.position.z);
 a.settled=settled;
 if(settled){s.velocity.set(0,0,0);s.angular.set(0,0,0);s.accumulator=0;}
}

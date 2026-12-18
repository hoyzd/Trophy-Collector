import {MathUtils,Vector3,Box3} from "../vendor/three.module.min.js";
const {clamp,lerp}=MathUtils;
const flat=()=>0;
const point=new Vector3();
const TAU=Math.PI*2;

// Two-bone sagittal IK with opposite elbow and stifle bend. Feet advance
// during swing only, sliding back in local space during the stance interval.
export function pose(a,dt,speed=0,height=flat,contact){
  const {root,body,neck,head,legs,mode,spec,y,h}=a;
  const scale=root.scale.x,local=speed/scale;
  const stride=y*(local>2?1.56:1.02),blend=1-Math.exp(-6*dt);
  const activity=mode==="graze"||mode==="drink";
  a.phase=(a.phase||0)+dt*(1.7+.36/scale);
  a.gait=(a.gait||0)+local*dt/stride;
  a.walk=lerp(a.walk||0,speed>0?1:0,blend);
  a.rest=lerp(a.rest||0,mode==="rest"?1:0,blend);
  a.feed=lerp(a.feed||0,activity?1:0,blend);
  const t=a.phase;
  body.position.y=lerp(body.position.y,-.041*y-.016*a.walk+.009*Math.sin(t*1.42)
    -a.rest*(y-h*.91)-a.feed*.104*y,blend);
  body.rotation.z=(a.hurt||0)*.19-.065*a.feed;
  const bow=spec.type==="tall"?-2.13:spec.type==="bird"?-2.32:spec.type==="croc"?-.14:
    ["elephant","hippo","rhino","pig"].includes(spec.type)?-.74:-1.86;
  neck.rotation.z=lerp(neck.rotation.z,a.feed*bow+(mode==="alert"?.21:mode==="spar"?-.93+.14*Math.sin(t*5):mode==="rub"?-.62+.21*Math.sin(t*6):.056*Math.sin(t)),blend);
  head.rotation.z=lerp(head.rotation.z,-neck.rotation.z*.51+(activity?.08*Math.sin(4*t):0),blend);
  head.rotation.y=lerp(head.rotation.y,mode==="rub"?.4*Math.sin(t*5):(mode==="watch"?.52:.095)*Math.sin(t*.87),blend);
  a.ears.forEach((ear,i)=>ear.rotation.y=.34*Math.sin(3*t+i)*Math.pow(Math.max(0,Math.sin(t+i)),5));
  a.tail.rotation.y=.17*Math.sin(t*2.1)+.45*Math.pow(Math.max(0,Math.sin(t*.7)),9);
  root.updateMatrixWorld(true);
  legs.forEach((l,i)=>{
    const u=(a.gait+[0,.52,.5,.02][i]+(local>2&&i>=2?.16:0))%1;
    const swing=Math.max(0,(u-.56)/.44);
    const x=(swing?-.28+.56*swing:.28-u)*stride*a.walk;
    const lift=Math.sin(Math.PI*swing)*a.walk*y*(local>2?.25:.14);
    point.set(l.position.x+x,0,l.position.z).applyMatrix4(root.matrixWorld);
    const ground=(height(point.x,point.z)-root.position.y)/scale;
    const down=y+body.position.y+l.position.x*Math.sin(body.rotation.z)-ground-.046-lift;
    const range=clamp(Math.hypot(x,down),Math.abs(l.upper-l.lower)+.001,l.upper+l.lower-.0001);
    const sign=l.front>0?-1:1;
    const bend=Math.acos(clamp((range**2-l.upper**2-l.lower**2)/(2*l.upper*l.lower),-1,1));
    l.joint.rotation.z=-sign*Math.min(2.46,bend);
    l.rotation.z=Math.atan2(x,down)+sign*Math.atan2(l.lower*Math.sin(bend),l.upper+l.lower*Math.cos(bend))-body.rotation.z;
    l.foot.rotation.z=-l.rotation.z-l.joint.rotation.z-body.rotation.z-.27*Math.sin(swing*Math.PI);
    if(l.cycle>u&&speed>0)contact?.(point,l);
    l.cycle=u;
  });
}

// Damped angular fall with collapsing leg supports and finite forward drift.
// Resolve floor penetration at the lowest visible vertex before sleeping.
export function collapse(a,dt,height=flat){
  if(a.settled)return;
  const p=a.root.position,scale=a.root.scale.x;
  if(!a.fall){
    const direction=a.impacts?.at(-1)?.direction?.[2]||Math.sin(a.phase);
    a.fall={elapsed:0,omega:.13,side:direction<0?-1:1,speed:a.velocity||0,
      start:a.body.position.y,base:a.legs.map(l=>[l.rotation.z,l.joint.rotation.z])};
  }
  const f=a.fall;
  f.elapsed+=dt;
  const k=clamp(f.elapsed/(.94+.08*scale),0,1);
  f.speed*=Math.exp(-6*dt);
  p.x+=f.speed*dt*Math.cos(a.root.rotation.y);
  p.z-=f.speed*dt*Math.sin(a.root.rotation.y);
  p.y=height(p.x,p.z);
  f.omega+=(4.5+6*k-2.9*f.omega)*dt;
  const angle=Math.min(1.42+.11*Math.sin(a.phase),Math.abs(a.body.rotation.x)+dt*f.omega);
  a.body.rotation.x=f.side*angle;
  a.body.rotation.z*=Math.exp(-6*dt);
  a.body.position.y=lerp(f.start,a.h*.8-a.y*Math.cos(angle),Math.min(k*2.7,1));
  a.legs.forEach((l,i)=>{
    const bend=clamp(k*2.1-.17*(i%2),0,1),sign=l.front>0?-1:1;
    l.rotation.z=lerp(f.base[i][0],sign*(.72+.19*l.side),bend);
    l.joint.rotation.z=lerp(f.base[i][1],-sign*1.63,bend);
    l.rotation.x=-f.side*.36*bend;
    l.foot.rotation.z=sign*.43*bend;
  });
  a.neck.rotation.z=lerp(a.neck.rotation.z,-.37,dt*4);
  a.head.rotation.y=lerp(a.head.rotation.y,f.side*.48,dt*5);
  a.root.updateMatrixWorld(true);
  const floor=new Box3().setFromObject(a.root,true).min.y;
  a.body.position.y+=(p.y-floor+.006)/scale;
  a.settled=k===1;
}
export function turn(root,target,dt){
  const delta=MathUtils.euclideanModulo(target-root.rotation.y+Math.PI,TAU)-Math.PI;
  root.rotation.y+=clamp(delta,-dt*4.2,dt*4.2);
  return Math.max(0,Math.cos(delta));
}

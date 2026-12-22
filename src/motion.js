import {MathUtils,Vector3} from "../vendor/three.module.min.js";
const {clamp,lerp}=MathUtils;
const flat=()=>0;
const point=new Vector3();
const TAU=Math.PI*2;
// Ordinary Free Hunt visitors: continuous, speed-driven gait selection.
// Heavy mammals retain longer support phases instead of deer-like bounds.
// Species-scale normalized travel speed; the animation consumes actual
// movement distance rather than treating alert labels as a running gait.
const gaitProfiles={
 deer:[.85,1.8,2.1,4.2,1,.64,.18,.22,1.02,.28,.56,.13,.035,.08],
 antelope:[.8,1.65,1.95,3.8,1,.63,.17,.24,1.05,.32,.62,.14,.04,.10],
 horse:[1.05,1.9,2.3,4.5,1,.65,.17,.20,1.08,.30,.64,.12,.04,.08],
 tall:[1.2,2.15,2.4,4.8,.85,.69,.08,.20,1.14,.23,.78,.10,.025,.06],
 bull:[.95,1.9,2.4,4.4,.8,.69,.12,.18,1.04,.24,.48,.11,.025,.06],
 pig:[.75,1.55,1.8,3.5,1,.65,.16,.18,1.00,.30,.43,.12,.04,.07],
 cat:[.65,1.65,1.9,3.9,1,.70,.20,.26,1.03,.22,.83,.12,.03,.10],
 bird:[.85,1.8,1.9,3.7,1,.64,.12,.18,1.08,.30,.90,.15,.04,.13],
 elephant:[1.0,2.1,2.8,5.0,.12,.78,.11,.04,1.03,.20,.28,.065,.02,.02],
 rhino:[1.1,2.0,2.4,4.5,.55,.73,.13,.13,1.02,.23,.43,.09,.025,.05],
 hippo:[.8,1.8,2.3,4.5,.25,.74,.12,.07,1.00,.20,.29,.08,.02,.03],
 croc:[.6,1.35,1.8,3.6,.18,.76,.11,.06,1.00,.18,.25,.07,.025,.025]
};
const gaitKey=type=>["lyre","twist","spike","spear"].includes(type)?"antelope":type==="mane"?"cat":type;
export function visitorGait(type,speed,name){
 const key=gaitKey(type),profile=gaitProfiles[key]??gaitProfiles.deer;
 const [a,b,c,d,runScale,base,ts,rs,stride0,st,sr,lift0,lt,lr]=profile;
 const v=Number.isFinite(speed)?Math.max(0,speed):0,trot=MathUtils.smoothstep(v,a,b),run=MathUtils.smoothstep(v,c,d)*runScale;
 const pace=key==="tall"?trot*(1-run):0;
 return {trot,run,pace,stance:base-ts*trot-rs*run,stride:stride0+st*trot+sr*run,lift:lift0+lt*trot+lr*run,
  gait:v<.025?"still":run>.6?"run":trot>.6?"trot":"walk"};
}
// Native leg order for imported rigs is rear-left, front-left,
// rear-right, front-right; procedural rigs retain their own order.
export function importedGaitDelay(i,gait,type){
 const walk=i/4;
 const trot=[0,.5,.5,0][i],pace=[0,0,.5,.5][i];
 const gallop=gaitKey(type)==="cat"?[0,.42,.10,.52][i]:[0,.29,.14,.43][i];
 return lerp(lerp(lerp(walk,trot,gait.trot),pace,gait.pace),gallop,gait.run);
}
export function visitorFoot(phase,stance){
  const u=MathUtils.euclideanModulo(phase,1);
  const swing=Math.max(0,(u-stance)/(1-stance));
  return {u,swing,reach:stance/2-u+MathUtils.smoothstep(swing,0,1),
    lift:Math.sin(Math.PI*swing)**2};
}

// Two-bone sagittal IK with opposite elbow and stifle bend. Feet advance
// during swing only, sliding back in local space during the stance interval.
export function pose(a,dt,speed=0,height=flat,contact){
  const {root,body,neck,head,legs,mode,spec,y,h}=a;
  const scale=root.scale.x,local=speed/scale;
  const gait=a.routine?visitorGait(spec.type,local,spec.name):null;
  const stride=y*(gait?.stride??(local>2?1.56:1.02)),blend=1-Math.exp(-6*dt);
  const activity=mode==="graze"&&!a.grazeScan||mode==="drink"||mode==="feed";
  a.phase=(a.phase||0)+dt*(1.7+.36/scale);
  a.gait=(a.gait||0)+local*dt/stride;
  a.walk=lerp(a.walk||0,speed>0?1:0,blend);
  a.rest=lerp(a.rest||0,mode==="rest"?1:0,blend);
  a.feed=lerp(a.feed||0,activity?1:0,blend);
  const t=a.phase;
  body.position.y=lerp(body.position.y,-.041*y-(a.stalk&&!a.stalk.rush?.105:.016)*a.walk+.009*Math.sin(t*1.42)
    -a.rest*(y-h*.91)-a.feed*.104*y,blend);
  body.rotation.z=(a.hurt||0)*.19-.065*a.feed+
    (gait?.run??0)*a.walk*.045*Math.sin(TAU*a.gait);
  const bow=spec.type==="tall"?-2.13:spec.type==="bird"?-2.32:spec.type==="croc"?-.14:
    ["elephant","hippo","rhino","pig"].includes(spec.type)?-.74:-1.86;
  neck.rotation.z=lerp(neck.rotation.z,a.feed*bow+(a.stalk?-.21:mode==="alert"?.21:mode==="spar"?-.93+.14*Math.sin(t*5):mode==="rub"?-.62+.21*Math.sin(t*6):.056*Math.sin(t)),blend);
  head.rotation.z=lerp(head.rotation.z,-neck.rotation.z*.51+(activity?.08*Math.sin(4*t):0),blend);
  head.rotation.y=lerp(head.rotation.y,mode==="rub"?.4*Math.sin(t*5):((mode==="watch"||a.grazeScan)?.52:.095)*Math.sin(t*.87),blend);
  const attentive=gait&&(mode==="watch"||mode==="alert");
  a.ears.forEach((ear,i)=>ear.rotation.y=.34*Math.sin(3*t+i)*Math.pow(Math.max(0,Math.sin(t+i)),5)
    +(attentive?(i?1:-1)*.18:0));
  a.tail.rotation.y=.17*Math.sin(t*2.1)+.45*Math.pow(Math.max(0,Math.sin(t*.7)),9);
  root.updateMatrixWorld(true);
  legs.forEach((l,i)=>{
    const phase=gait&&legs.length===4?
      lerp(lerp(lerp([0,.25,.5,.75][i],[0,.5,.5,0][i],gait.trot),[0,0,.5,.5][i],gait.pace),[.46,0,.55,.09][i],gait.run):
      [0,.52,.5,.02][i]+(local>2&&i>=2?.16:0);
    const foot=gait?visitorFoot(a.gait+phase,gait.stance):null;
    const u=foot?.u??(a.gait+phase)%1;
    const swing=foot?.swing??Math.max(0,(u-.56)/.44);
    const x=(foot?.reach??(swing?-.28+.56*swing:.28-u))*stride*a.walk;
    const lift=(foot?.lift??Math.sin(Math.PI*swing))*a.walk*y*(gait?.lift??(local>2?.25:.14));
    point.set(l.position.x+x,0,l.position.z).applyMatrix4(root.matrixWorld);
    const ground=(height(point.x,point.z)-root.position.y)/scale;
    const down=y+body.position.y+l.position.x*Math.sin(body.rotation.z)-ground-.046-lift;
    const range=clamp(Math.hypot(x,down),Math.abs(l.upper-l.lower)+.001,l.upper+l.lower-.0001);
    const sign=l.front>0?-1:1;
    const bend=Math.acos(clamp((range**2-l.upper**2-l.lower**2)/(2*l.upper*l.lower),-1,1));
    l.joint.rotation.z=-sign*Math.min(2.46,bend);
    l.rotation.z=Math.atan2(x,down)+sign*Math.atan2(l.lower*Math.sin(bend),l.upper+l.lower*Math.cos(bend))-body.rotation.z;
    l.foot.rotation.z=-l.rotation.z-l.joint.rotation.z-body.rotation.z-.27*Math.sin(swing*Math.PI);
    if(l.cycle>u&&speed>0){
      point.y=root.position.y+ground*scale;
      contact?.(point,l);
    }
    l.cycle=u;
  });
}

// One pass over rendered vertices at settle time. While falling, the
// tangent plane avoids a terrain evaluation per vertex per frame.
function clearance(root,height,exact){
  const p=root.position;
  const dx=(height(p.x+.15,p.z)-height(p.x-.15,p.z))/.3;
  const dz=(height(p.x,p.z+.15)-height(p.x,p.z-.15))/.3;
  let min=Infinity;
  root.traverseVisible(o=>{
    if(!o.isMesh)return;
    const attr=o.geometry.attributes.position;
    for(let i=0;i<attr.count;i++){
      point.fromBufferAttribute(attr,i).applyMatrix4(o.matrixWorld);
      const floor=exact?height(point.x,point.z):p.y+dx*(point.x-p.x)+dz*(point.z-p.z);
      min=Math.min(min,point.y-floor);
    }
  });
  return min;
}

// Joint rest angles are biased by the losing side and impact. Integrate
// damped angular links in short steps so long frames cannot extend limbs.
function buckle(leg,link,dt,k,side,phase){
  const prox=leg.front>0?-1:1;
  const torque=prox*(.71+.135*leg.side+.084*Math.sin(phase));
  const hold=clamp(k*2.7-.12*leg.side*side,0,1);
  const lower=-prox*(1.61+.18*Math.cos(phase+leg.side));
  const slide=-side*(.18+.21*hold);
  const n=Math.max(1,Math.ceil(dt*90));
  const step=dt/n;
  for(let j=0;j<n;j++){
    link.hip+=(190*(lerp(link.start,torque,hold)-leg.rotation.z)-23*link.hip)*step;
    leg.rotation.z=clamp(leg.rotation.z+step*link.hip,-2.45,2.45);
    link.knee+=(235*(lerp(link.bend,lower,hold)-leg.joint.rotation.z)-25*link.knee)*step;
    leg.joint.rotation.z=clamp(leg.joint.rotation.z+step*link.knee,-2.5,2.5);
    link.swing+=(136*(slide*hold-leg.rotation.x)-19*link.swing)*step;
    leg.rotation.x=clamp(leg.rotation.x+step*link.swing,-.58,.58);
    leg.foot.rotation.z=lerp(leg.foot.rotation.z,prox*.43,step*12);
  }
}

// Damped angular fall with collapsing leg supports and finite forward drift.
// Resolve floor penetration at the lowest visible vertex before sleeping.
export function collapse(a,dt,height=flat){
  if(a.settled)return;
  const p=a.root.position,scale=a.root.scale.x;
  if(!a.fall){
    const hit=a.impacts?.at(-1);
    const direction=hit?.direction?.[2]||Math.sin(a.phase);
    const bias=clamp((hit?.contact?.[0]||0)/Math.max(a.w,.2),-1,1);
    a.fall={elapsed:0,omega:.13,side:direction<0?-1:1,speed:a.velocity||0,
      start:a.body.position.y,bias,
      links:a.legs.map(l=>({start:l.rotation.z,bend:l.joint.rotation.z,
        hip:clamp((a.velocity||0)*.44,0,2),knee:0,swing:direction}))};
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
  const facing=a.root.rotation.y;
  const dx=.5*scale*Math.cos(facing),dz=-.5*scale*Math.sin(facing);
  const grade=Math.atan2(height(p.x+dx,p.z+dz)-height(p.x-dx,p.z-dz),scale);
  // Apply the terrain pitch in root space before rolling onto the side.
  a.body.rotation.order="ZXY";
  a.body.rotation.z=lerp(a.body.rotation.z,grade-.13*f.bias*Math.sin(k*Math.PI),1-Math.exp(-9*dt));
  a.body.position.y=lerp(f.start,a.h*.8-a.y*Math.cos(angle),Math.min(k*2.7,1));
  a.legs.forEach((l,i)=>buckle(l,f.links[i],dt,k,f.side,a.phase+i+f.bias));
  a.neck.rotation.z=lerp(a.neck.rotation.z,-.37,dt*4);
  a.head.rotation.y=lerp(a.head.rotation.y,f.side*.48,dt*5);
  a.root.updateMatrixWorld(true);
  const gap=clearance(a.root,height,k>.86);
  a.body.position.y+=(.004-gap)/scale;
  a.settled=k===1;
}
export function turn(root,target,dt){
  const delta=MathUtils.euclideanModulo(target-root.rotation.y+Math.PI,TAU)-Math.PI;
  root.rotation.y+=clamp(delta,-dt*4.2,dt*4.2);
  return Math.max(0,Math.cos(delta));
}

// Individualized visual reactions use the actual recorded contact and a
// stable identity. No changes to damage, organs, harvests or recovery.
export function woundStyle(seed,zone){
 let hash=0;
 for(const c of String(seed??""))hash=(Math.imul(hash,31)+c.charCodeAt(0))>>>0;
 const variation=(hash%101)/100;
 return {kind:zone==="Abdomen"?"stumble":zone==="Heart"||zone==="Lungs"?"burst":zone==="Neck"||zone==="Head"?"buckle":hash%2?"stumble":"flinch",
  duration:1.1+variation*.65,variation};
}
export function woundPace(style,elapsed){
 if(!style||!Number.isFinite(elapsed)||elapsed<0||elapsed>=style.duration)return 1;
 const u=elapsed/style.duration;
 if(style.kind==="burst")return .64+.36*Math.sin(Math.PI*u*.5);
 if(style.kind==="buckle")return .38+.62*u;
 if(style.kind==="stumble")return .64+.36*u-.23*Math.sin(Math.PI*u*2)**2*(1-u);
 return .72+.28*u;
}
export function collapseStyle(a){
 const zone=a.impacts?.at(-1)?.zone,style=woundStyle(a.genes?.seed,zone);
 const natural=a.naturalLoss===true;
 return {duration: natural?1.19:style.kind==="buckle"?.78+style.variation*.18:style.kind==="stumble"?1.21+style.variation*.19:1.02+style.variation*.23,
  pitch:style.kind==="stumble"?-.22:style.kind==="buckle"?.17:.06,
  drift:natural?.75:style.kind==="buckle"?.46:style.kind==="burst"?1.38:.95};
}

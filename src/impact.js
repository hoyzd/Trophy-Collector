import {validShotPose} from "./v4ShotPose.js";
// Fictional damage zones in normalized torso coordinates. Used for both
// play and the analysis overlay. These are game rules, not ballistic data.
export const volumes=[
  {zone:"Heart",center:[.38,-.23,0],radii:[.092,.092,.138],color:0xf0a14c},
  {zone:"Lungs",center:[.29,0,0],radii:[.49,.73,.48],color:0x80c9d4},
];

// Test the forward half of the actual incoming ray, including glancing
// contacts and quartering views. Keep the interior point in mesh space
// so it follows the same pose transform as the entry point.
export function traceTorso(point,direction){
  const start=point.toArray(),axis=direction.toArray();
  for(const {zone,center,radii} of volumes){
    const p=start.map((s,i)=>(s-center[i])/radii[i]);
    const d=axis.map((v,i)=>v/radii[i]);
    const dot=(a,b)=>a.reduce((sum,x,i)=>sum+x*b[i],0);
    const denominator=dot(d,d);
    if(!denominator)break;
    const t=Math.max(0,-dot(p,d)/denominator);
    const nearest=p.map((x,i)=>x+t*d[i]);
    if(dot(nearest,nearest)<=1){
      return {zone,inside:start.map((x,i)=>x+t*axis[i])};
    }
  }
  return {zone:point.x<0&&point.y<.48?"Abdomen":"Body"};
}

// Ohio retains the last few contacts on a living animal while it recovers.
// Integrate deterioration on the simulation clock, never wall-clock time.
export const recoverySeconds=90;
// First zero of the existing damage curve. No second health roll.
export function collapseDelay(hp,bleed){
  const d=bleed*bleed-2.4*hp;
  return d<0 || hp<=0 || bleed<=0 ? undefined : 2*hp/(bleed+Math.sqrt(d));
}
export function recordInjury(a,now,gun) {
  const r=a.record.trip;
  if(r && r.bolt===now){
    const end=collapseDelay(a.hp,a.bleed);
    if(end!==undefined)r.fade=end;
  }
  a.record.injury={
    at:now, hp:a.hp, bleed:a.bleed, limp:a.limp, distance:a.lastDistance,
    ...(Number.isInteger(r?.site)&&r.site>=0&&r.site<8?{site:r.site}:{}),
    ...(a.ticket && r?.fade!==undefined ? {pendingTag:a.ticket,...(gun!==undefined?{gun}:{})}:{}),
    ...(a.genes?.farmRack || a.ticket && r?.fade!==undefined ? {genes:a.genes}:{}),
    impacts:a.impacts.slice(-4)
  };
}
export function condition(wound,now,maxHP){
  const elapsed=Math.max(0,now-wound.at);
  const duration=Math.min(elapsed,wound.bleed/1.2);
  const hp=wound.hp-duration*(wound.bleed-.6*duration);
  const recovery=Math.min(1,Math.max(0,(elapsed-12)/(recoverySeconds-12)));
  return {
    hp:hp<=0?hp:hp+Math.max(0,maxHP-hp)*recovery,
    bleed:Math.max(0,wound.bleed-1.2*elapsed),
    limp:wound.limp*Math.max(0,1-elapsed/recoverySeconds),
  };
}
export function validContact(hit) {
  return hit && (hit.shotPose===undefined||validShotPose(hit.shotPose)) && Array.isArray(hit.path) && hit.path.length<=16 &&
    hit.path.every(i=>Number.isSafeInteger(i)&&i>=0) &&
    [hit.point,hit.direction,hit.contact,...(hit.inside===undefined?[]:[hit.inside])]
      .every(v=>Array.isArray(v)&&v.length===3&&v.every(Number.isFinite));
}
export function validInjury(r,now){
  return r && Number.isFinite(r.at) && r.at>=0 && r.at<=now &&
    (r.site===undefined||Number.isInteger(r.site)&&r.site>=0&&r.site<8) &&
    Number.isFinite(r.hp) && r.hp>0 && r.hp<=78 &&
    Number.isFinite(r.bleed) && r.bleed>=0 && r.bleed<=16 &&
    Number.isFinite(r.limp) && r.limp>=0 && r.limp<=.58 &&
    Number.isFinite(r.distance) && r.distance>0 && r.distance<900 &&
    Array.isArray(r.impacts) && r.impacts.length>0 && r.impacts.length<=4 &&
    r.impacts.every(hit=>validContact(hit) &&
      ["Body","Head","Neck","Lungs","Heart","Horns","Abdomen"].includes(hit.zone));
}

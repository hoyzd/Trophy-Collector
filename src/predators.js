// Free Hunt encounters only. All state lives on active actors. A broken
// approach never removes a resident or counts towards a player's harvest.
const profiles={
  Lion:   {reach:13,limit:1.47,pace:.93,breakAt:4.2,sprint:2.72},
  Leopard:{reach:10,limit:1.06,pace:.82,breakAt:3.3,sprint:2.45},
  Cheetah:{reach:16,limit:1.12,pace:1.22,breakAt:5.6,sprint:3.65}
};
export function suitablePrey(cat,b){
  const profile=profiles[cat.spec.name];
  if(!profile||b.spec.hostile)return false;
  // A young antelope can be small enough even if an adult is out of range.
  return b.spec.size<=profile.limit || (b.genes.maturity<.72 &&
    b.spec.size<profile.limit*1.45 && b.genes.unit<=profile.limit);
}
const natural=new Set(["walk","watch","graze","rest","drink"]);
const available=(a,t)=>natural.has(a.mode)&&!a.hurt&&!a.bleed&&
  !(a.quietUntil>t)&&a.expires>t+1;
const distance=(a,b)=>a.root.position.distanceTo(b.root.position);
// At comparable distances, a resting or feeding animal is a better
// opportunity than an attentive one. Distance and actual terrain still gate
// approaches; the score never creates an animal or guarantees a pursuit.
export function preyOpportunity(prey,gap){
  const posture=prey.mode==="rest"?.68:prey.mode==="graze"||prey.mode==="drink"?.82:prey.mode==="watch"?1.35:1;
  return gap*posture*(.9+.2*Math.max(0,Math.min(1,prey.temper??.5)));
}

// Use the same rock and trunk footprints as local steering. Avoid triangle
// raycasts and don't let a cat pick up a trail through a tree.
export function openLane(a,b,obstacles){
  const p=a.root.position,q=b.root.position;
  const dx=q.x-p.x,dz=q.z-p.z,length=dx*dx+dz*dz;
  if(length<.001)return true;
  for(const o of obstacles){
    const x=o.x-p.x,z=o.z-p.z;
    const u=(x*dx+z*dz)/length;
    if(u>0&&u<1&&(x-u*dx)**2+(z-u*dz)**2<o.r*o.r)return false;
  }
  return true;
}
function stop(cat,t){
  if(cat.mode==="walk"||cat.mode==="trot"){
    cat.mode="watch";
    cat.timer=2;
  }
  delete cat.stalk;
  cat.quietUntil=t+13;
}
function scatter(animal,cat,t){
  animal.dir=animal.root.position.x>=cat.root.position.x?1:-1;
  animal.mode="trot";
  animal.timer=2.6+animal.temper;
  animal.quietUntil=t+10;
}
export function stalking(herd,t,obstacles){
  for(const cat of herd){
    const profile=profiles[cat.spec.name];
    if(!profile)continue;
    if(!cat.stalk){
      if(!available(cat,t)||cat.genes.maturity<.53)continue;
      let best=Infinity,prey;
      for(const b of herd){
        if(b===cat||!suitablePrey(cat,b)||!available(b,t))continue;
        const gap=distance(cat,b);
        if(gap>=profile.reach||herd.some(other=>other.stalk?.prey===b)||!openLane(cat,b,obstacles))continue;
        const opportunity=preyOpportunity(b,gap);
        if(opportunity>=best)continue;
        best=opportunity;prey=b;
      }
      if(!prey)continue;
      cat.stalk={prey,until:t+6+3*cat.temper,pace:profile.pace};
      cat.timer=11;
      cat.mode="walk";
    }
    const state=cat.stalk,b=state.prey;
    if(t>=state.until||!herd.includes(b)||!suitablePrey(cat,b)||cat.hurt||cat.bleed||b.hurt||b.bleed||b.expires<=t||
       cat.mode!==(state.rush?"trot":"walk")||
       (state.rush?b.mode!=="trot":!available(b,t))||
       !openLane(cat,b,obstacles)){
      stop(cat,t);
      continue;
    }
    const gap=distance(cat,b);
    if(gap>profile.reach+1){stop(cat,t);continue}
    cat.dir=b.root.position.x>=cat.root.position.x?1:-1;
    if(state.rush){
      if(gap<2.15)stop(cat,t);
      continue;
    }
    // Close a long gap at a brisk walk and slow for the last few metres.
    state.pace=profile.pace*(1+Math.min(.46,Math.max(0,gap-profile.breakAt-1)*.13));
    // A cat crossing the animal's forward field is easier to spot than
    // one closing from behind. A feeding animal has its head down.
    const p=b.root.position,q=cat.root.position,yaw=b.root.rotation?.y??0;
    const facing=((q.x-p.x)*Math.cos(yaw)-(q.z-p.z)*Math.sin(yaw))/Math.max(.01,gap);
    const attentive=b.mode==="watch"||b.mode==="walk";
    const awareness=(attentive?2.25*Math.max(0,facing):0)+b.temper+(b.mode==="watch"?.95:b.mode==="rest"?-.6:0);
    if(gap>profile.breakAt+awareness)continue;
    scatter(b,cat,t);
    for(const other of herd){
      if(other.spec===b.spec&&other!==b&&available(other,t)&&distance(other,b)<5)
        scatter(other,cat,t);
    }
    if(gap<2.6){stop(cat,t);continue}
    state.rush=true;
    state.until=t+1.4+cat.temper*.65;
    cat.mode="trot";
    state.pace=profile.sprint;
  }
}

// Only a live, uninterrupted pursuit counts. Scans can fall between
// decision ticks, immediately after a shot or after either actor left.
export function pursuitRole(herd,target,t,obstacles){
  const cat=target.stalk?target:herd.find(a=>a.stalk?.prey===target);
  if(!cat?.stalk)return;
  const {prey,rush,until}=cat.stalk;
  if(t>=until||!herd.includes(cat)||!herd.includes(prey)||cat.hurt||cat.bleed||
     prey.hurt||prey.bleed||cat.mode!==(rush?"trot":"walk")||
     (rush?prey.mode!=="trot":!available(prey,t))||!openLane(cat,prey,obstacles))return;
  return target===cat?"hunter":"quarry";
}

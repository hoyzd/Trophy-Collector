// Free Hunt encounters only. All state lives on active actors. A broken
// approach never removes a resident or counts towards a player's harvest.
const profiles={
  Lion:   {reach:13,limit:1.47,pace:.93,breakAt:4.2,sprint:2.72},
  Leopard:{reach:10,limit:1.06,pace:.6,breakAt:3.3,sprint:2.45},
  Cheetah:{reach:16,limit:1.12,pace:1.22,breakAt:5.6,sprint:3.65}
};
const natural=new Set(["walk","watch","graze","rest","drink"]);
const available=(a,t)=>natural.has(a.mode)&&!a.hurt&&!a.bleed&&
  !(a.quietUntil>t)&&a.expires>t+1;
const distance=(a,b)=>a.root.position.distanceTo(b.root.position);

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
      let nearest=profile.reach,prey;
      for(const b of herd){
        if(b===cat||b.spec.hostile||b.spec.size>profile.limit||!available(b,t))continue;
        const gap=distance(cat,b);
        if(gap>=nearest||herd.some(other=>other.stalk?.prey===b)||!openLane(cat,b,obstacles))continue;
        nearest=gap;
        prey=b;
      }
      if(!prey)continue;
      cat.stalk={prey,until:t+6+3*cat.temper,pace:profile.pace};
      cat.timer=11;
      cat.mode="walk";
    }
    const state=cat.stalk,b=state.prey;
    if(t>=state.until||!herd.includes(b)||cat.hurt||cat.bleed||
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
    const awareness=b.temper+(b.mode==="watch"?.95:b.mode==="rest"?-.6:0);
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

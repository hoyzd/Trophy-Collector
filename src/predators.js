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
const available=(a,t)=>natural.has(a.mode)&&!a.departing&&!a.hurt&&!a.bleed&&
  !(a.quietUntil>t)&&a.expires>t+1;
const distance=(a,b)=>a.root.position.distanceTo(b.root.position);
 // Only field actors with a known routine use the hunger gate. Older
 // scripted scenarios keep their authored behavior. A successful feeding
 // interval resets the meal clock, not a mere sighting or failed chase.
export function predatorHungry(cat,t){
 const last=cat.routine?.lastMeal;
 if(!Number.isFinite(last))return true;
 const interval=cat.spec.name==="Cheetah"?36:cat.spec.name==="Leopard"?46:58;
 return t-last>=interval;
}
// At comparable distances, a resting or feeding animal is a better
// opportunity than an attentive one. Distance and actual terrain still gate
// approaches; the score never creates an animal or guarantees a pursuit.
export function preyOpportunity(prey,gap){
  const posture=prey.mode==="rest"?.68:prey.grazeScan?1.3:prey.mode==="graze"||prey.mode==="drink"?.82:prey.mode==="watch"?1.35:1;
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
// Alert calls propagate through nearby same-species companions, not the
// whole map. Delay increases with each link in the warning chain.
export function herdWarning(herd,source,t,obstacles){
 const queue=[{actor:source,delay:0}],best=new Map([[source,0]]),result=[];
 // Process the earliest warning first. A later-discovered shorter route
 // must supersede a slower relay, independent of the active herd order.
 while(queue.length){
  queue.sort((a,b)=>a.delay-b.delay);
  const {actor,delay}=queue.shift();
  if(delay!==best.get(actor))continue;
  if(actor!==source)result.push({actor,delay});
  if(delay>=.84)continue;
  for(const other of herd){
   if(other===source||other.spec!==source.spec||!available(other,t))continue;
   const gap=distance(actor,other);
   if(gap>8||!openLane(actor,other,obstacles))continue;
   const next=delay+.18+gap*.055;
   if(next>1.2||next>=(best.get(other)??Infinity))continue;
   best.set(other,next);
   queue.push({actor:other,delay:next});
  }
 }
 return result;
}
export function evasionGoal(animal,predator,profile){
 const p=animal.root.position,q=predator.root.position;
 let dx=p.x-q.x,dz=p.z-q.z,d=Math.hypot(dx,dz);
 if(d<.01){dx=animal.dir||1;dz=-.25;d=Math.hypot(dx,dz);}
 const bound=(v,min,max)=>Math.max(min,Math.min(max,v));
 return {x:bound(p.x+dx/d*12,-profile.half,profile.half),
  z:bound(p.z+dz/d*12,-profile.far,-10)};
}
// Weather changes how a real approach is detected, not the animal's
// eligibility or a guaranteed kill. A head-up grazing scan is attentive.
export function predatorAwareness(prey,cat,sky){
 const p=prey.root.position,q=cat.root.position,gap=Math.max(.01,distance(cat,prey)),yaw=prey.root.rotation?.y??0;
 const facing=((q.x-p.x)*Math.cos(yaw)-(q.z-p.z)*Math.sin(yaw))/gap;
 const attentive=prey.mode==="watch"||prey.mode==="walk"||prey.grazeScan;
 const sight=sky?.weather==="Mist"?.56:sky?.night?.58:sky?.precipitation?.78:1;
 const sound=sky?.precipitation==="Rain"?.55:sky?.precipitation==="Snow"?.73:1;
 const angle=(sky?.wind??0)*Math.PI/4;
 const downwind=((p.x-q.x)*Math.sin(angle)-(p.z-q.z)*Math.cos(angle))/gap;
 const scent=sky&&downwind>.8?(sky.precipitation?.32:.8):0;
 return (attentive?2.25*Math.max(0,facing)*sight:0)+prey.temper*sound+
  ((prey.mode==="watch"||prey.grazeScan)?.95*sight:prey.mode==="rest"?-.6:0)+scent;
}
export function stalking(herd,t,obstacles,habitat,onCapture,sky){
 if(habitat)for(const animal of herd){
  const warning=animal.predatorWarning;
  if(!warning||warning.at>t)continue;
  delete animal.predatorWarning;
  if(available(animal,t)&&herd.includes(warning.predator)&&warning.predator.mode!=="down"&&!warning.predator.hurt&&!warning.predator.bleed){
   scatter(animal,warning.predator,t);
   animal.evasion={goal:evasionGoal(animal,warning.predator,habitat),until:t+animal.timer};
  }
 }
  for(const cat of herd){
    const profile=profiles[cat.spec.name];
    if(!profile)continue;
    if(cat.feedUntil!==undefined){
      if(cat.mode==="feed"&&cat.feedUntil>t&&herd.includes(cat.feedPrey))continue;
      delete cat.feedUntil;delete cat.feedPrey;
      if(cat.mode==="feed"){cat.mode="watch";cat.timer=2;}
    }
    if(!cat.stalk){
      if(!available(cat,t)||cat.genes.maturity<.53||(habitat&&!predatorHungry(cat,t)))continue;
      let best=Infinity,prey;
      for(const b of herd){
        if(b===cat||!suitablePrey(cat,b)||!available(b,t))continue;
        const gap=distance(cat,b);
        if(gap>=profile.reach*(sky?.weather==="Mist"?.76:sky?.night?.85:1)||herd.some(other=>other.stalk?.prey===b)||!openLane(cat,b,obstacles))continue;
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
      if(habitat&&onCapture){
        const reach=Math.min(1.65,.8+.24*(cat.root.scale?.x??1)+.18*(b.root.scale?.x??1));
        if(gap<=reach){
          if(!b.impacts?.length&&onCapture(cat,b)){
            delete cat.stalk;
            cat.feedPrey=b;cat.feedUntil=t+8+4*cat.temper;
            cat.mode="feed";cat.timer=14;cat.quietUntil=cat.feedUntil+20;
            cat.expires=Math.max(cat.expires,cat.feedUntil+2);
            if(cat.routine)cat.routine.lastMeal=t;
          }else stop(cat,t);
        }
      }else if(gap<2.15)stop(cat,t);
      continue;
    }
    // Close a long gap at a brisk walk and slow for the last few metres.
    state.pace=profile.pace*(1+Math.min(.46,Math.max(0,gap-profile.breakAt-1)*.13));
    // A cat crossing the animal's forward field is easier to spot than
    // one closing from behind. A feeding animal has its head down.
    const awareness=predatorAwareness(b,cat,sky);
    if(gap>profile.breakAt+awareness)continue;
    scatter(b,cat,t);
    if(habitat){
      b.evasion={goal:evasionGoal(b,cat,habitat),until:t+b.timer};
      for(const {actor,delay} of herdWarning(herd,b,t,obstacles)){
        if(!actor.predatorWarning||actor.predatorWarning.at>t+delay)
          actor.predatorWarning={predator:cat,at:t+delay};
      }
    }else for(const other of herd){
      if(other.spec===b.spec&&other!==b&&available(other,t)&&distance(other,b)<5)
        scatter(other,cat,t);
    }
    if(gap<2.6&&!(habitat&&onCapture)){stop(cat,t);continue}
    state.rush=true;
    state.until=t+(habitat&&onCapture?2.4:1.4)+cat.temper*.65;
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

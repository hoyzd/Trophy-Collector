// Abstract game controls, not real equipment or ballistic specifications.
// Separate from firearm handling; no persistent inventory or account writes.
export const archeryStyles=Object.freeze({
  compound:Object.freeze({draw:0.72,reload:0.65,initial:"ready"}),
  crossbow:Object.freeze({draw:0,reload:1.8,initial:"ready"}),
  recurve:Object.freeze({draw:.84,reload:.62,initial:"ready"}),
  longbow:Object.freeze({draw:1.02,reload:.78,initial:"ready"})
});

export const drawStyle=style=>Object.hasOwn(archeryStyles,style)&&style!=="crossbow";
export function archeryState(style,available=1){
  if(!Object.hasOwn(archeryStyles,style)||!Number.isSafeInteger(available)||available<0)
    throw new TypeError("Invalid archery setup");
  const config=archeryStyles[style];
  let phase=available?"ready":"empty",elapsed=0,rounds=available,sequence=0;
  const snapshot=()=>Object.freeze({style,phase,rounds,elapsed,
    progress:phase==="drawing"?Math.min(1,elapsed/config.draw):
      phase==="reloading"?Math.min(1,elapsed/config.reload):phase==="held"||phase==="ready"?1:0});
  function reset(next){phase=next;elapsed=0;}
  function tick(dt,blocked=false){
    if(!Number.isFinite(dt)||dt<0)throw new TypeError("Invalid game time");
    if(blocked){if(phase==="drawing"||phase==="held")reset("ready");return snapshot();}
    if(phase==="drawing"){
      elapsed+=dt;
      if(elapsed>=config.draw)reset("held");
    }else if(phase==="reloading"){
      elapsed+=dt;
      if(elapsed>=config.reload)reset(rounds?"ready":"empty");
    }
    return snapshot();
  }
  function emit(){
    if(!rounds)return null;
    rounds--;sequence++;reset("spent");
    return Object.freeze({style,sequence,projectile:drawStyle(style)?"arrow":"bolt"});
  }
  function press(blocked=false){
    if(blocked||phase!=="ready"||!rounds)return null;
    if(drawStyle(style)){reset("drawing");return null;}
    return emit();
  }
  function release(blocked=false){
    if(!drawStyle(style))return null;
    if(phase==="drawing"||blocked){
      if(phase==="drawing"||phase==="held")reset("ready");
      return null;
    }
    return phase==="held"?emit():null;
  }
  function cancel(){
    if(phase==="drawing"||phase==="held")reset("ready");
    return snapshot();
  }
  function reload(blocked=false){
    if(blocked||phase!=="spent")return false;
    reset(rounds?"reloading":"empty");
    return true;
  }
  return Object.freeze({snapshot,tick,press,release,cancel,reload});
}

// Permanent catalog IDs append to the established 0–8 weapon range.
// All numbers below are fictional gameplay balance values.
export const compoundBow=9,crossbow=10,recurveBow=11,longbow=12;
export const archeryCatalog=Object.freeze({
  [compoundBow]:Object.freeze({name:"Woodland Compound",role:"Compound bow",style:"compound",price:850,xp:0,power:94,accuracy:48,mag:1,hint:"Hold to draw · Release to shoot",upgradeBand:0}),
  [crossbow]:Object.freeze({name:"Timber Crossbow",role:"Crossbow",style:"crossbow",price:1700,xp:350,power:126,accuracy:54,mag:1,hint:"Tap to shoot · Reload after each shot",upgradeBand:1}),
  [recurveBow]:Object.freeze({name:"Willow Recurve",role:"Recurve bow",style:"recurve",price:620,xp:0,power:82,accuracy:39,mag:1,hint:"Traditional archery · Hold and release",upgradeBand:0}),
  [longbow]:Object.freeze({name:"Heritage Longbow",role:"Longbow",style:"longbow",price:1100,xp:200,power:105,accuracy:31,mag:1,hint:"Heritage archery · Hold and release",upgradeBand:1})
});
export const archeryWeapon=id=>Object.hasOwn(archeryCatalog,id)?archeryCatalog[id]:null;
export const archeryAllowed=(id,region,free,story=false)=>!archeryWeapon(id)||(free&&region===7&&!story);

// Virtual presentation state only: no real equipment specifications.
export function archerySightState(snapshot,crossbowAim=false,blocked=false){
  if(blocked||!snapshot)return {raise:0,aligned:false};
  if(drawStyle(snapshot.style)){
    if(snapshot.phase==="held")return {raise:1,aligned:true};
    if(snapshot.phase==="drawing")return {raise:Math.max(0,Math.min(1,snapshot.progress)),aligned:false};
  }
  if(snapshot.style==="crossbow"&&crossbowAim&&snapshot.phase==="ready")return {raise:1,aligned:true};
  return {raise:0,aligned:false};
}

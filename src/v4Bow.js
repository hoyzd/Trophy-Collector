// In-game compound bow interaction, tuned in fictional game units. Not a
// physical ballistics calculator. The controller must attach this to rendered
// equipment and the existing collision/recovery system before exposing a bow.
export const bowTuning=Object.freeze({drawSeconds:.85,comfortableHold:2.6,maxHold:5,
 minRelease:.28,cooldown:.65,arrowSpeed:48,gravity:5.4,maxFlight:4});
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const finite=n=>typeof n==="number"&&Number.isFinite(n);
export function bowState(arrows=5){
 if(!Number.isSafeInteger(arrows)||arrows<0)return null;
 return {mode:"idle",arrows,draw:0,held:0,cooldown:0};
}
export function startDraw(state){
 if(!state||state.mode!=="idle"||state.arrows<=0)return null;
 return {...state,mode:"drawing",draw:0,held:0};
}
export function updateBow(state,seconds){
 if(!state||!finite(seconds)||seconds<0)return null;
 if(state.mode==="cooldown"){
  const cooldown=Math.max(0,state.cooldown-seconds);
  return {...state,cooldown,mode:cooldown?"cooldown":"idle"};
 }
 if(state.mode!=="drawing"&&state.mode!=="holding")return state;
 const draw=Math.min(1,state.draw+seconds/bowTuning.drawSeconds);
 const timeToFull=(1-state.draw)*bowTuning.drawSeconds;
 const held=state.held+Math.max(0,seconds-timeToFull);
 if(held>=bowTuning.maxHold)return {...state,mode:"idle",draw:0,held:0};
 return {...state,mode:draw===1?"holding":"drawing",draw,held};
}
export function cancelDraw(state){
 if(!state||!["drawing","holding"].includes(state.mode))return state;
 return {...state,mode:"idle",draw:0,held:0};
}
export function bowStability(state){
 if(!state)return 0;
 return clamp(state.draw*(1-.55*clamp((state.held-bowTuning.comfortableHold)/(bowTuning.maxHold-bowTuning.comfortableHold),0,1)),0,1);
}
export function releaseBow(state){
 if(!state||!["drawing","holding"].includes(state.mode)||state.arrows<=0)return null;
 if(state.draw<bowTuning.minRelease)return {state:cancelDraw(state),shot:null};
 return {state:{...state,mode:"cooldown",arrows:state.arrows-1,draw:0,held:0,cooldown:bowTuning.cooldown},
  shot:{strength:state.draw,stability:bowStability(state),silent:true}};
}
// Render loop can integrate an abstract projectile and sweep against the
// game's existing scene contacts. Step length is bounded to avoid tunneling.
export function spawnArrow(origin,direction,shot){
 if(!Array.isArray(origin)||origin.length!==3||!origin.every(finite)||
    !Array.isArray(direction)||direction.length!==3||!direction.every(finite)||
    !finite(shot?.strength)||shot.strength<bowTuning.minRelease||shot.strength>1)return null;
 const length=Math.hypot(...direction);
 if(!length)return null;
 return {position:[...origin],velocity:direction.map(n=>n/length*bowTuning.arrowSpeed*shot.strength),age:0,active:true};
}
export function stepArrow(arrow,seconds,sweep){
 if(!arrow?.active||!finite(seconds)||seconds<0||typeof sweep!=="function")return null;
 let a={...arrow,position:[...arrow.position],velocity:[...arrow.velocity]},remaining=Math.min(seconds,.25);
 while(remaining>1e-8&&a.active){
  const dt=Math.min(remaining,.02),before=a.position;
  const next=before.map((n,i)=>n+a.velocity[i]*dt-(i===1?bowTuning.gravity*dt*dt/2:0));
  const contact=sweep(before,next);
  a.age+=dt;a.velocity[1]-=bowTuning.gravity*dt;
  a.position=next;
  if(contact){a.active=false;return {arrow:a,contact}}
  if(a.age>=bowTuning.maxFlight)a.active=false;
  remaining-=dt;
 }
 return {arrow:a,contact:null};
}

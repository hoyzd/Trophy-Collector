import * as T from "../../vendor/three.module.min.js";
import { tuck,restHeight } from "./stride.js";
import { deerRagdoll } from "./ragdoll.js";
import {visitorGait} from "../motion.js";
import { traceTorso } from "../impact.js";
import {shotFrameMatrix,sharedShotRig} from "../v4ShotPose.js";
import {elevation} from "../landscape.js";
import { position,bank,fleeing } from "../farm.js";

// A hit has already intersected the deformed triangles. Use the dominant
// bone to attach its mark so a moving neck carries the contact with it.
export function skinHit(a, hit, ray) {
  const { skinWeight: w, skinIndex: j } = hit.object.geometry.attributes;
  const index = hit.face.a;
  let k = 0;
  for (let l = 1; l < 4; l++)
    if (w.getComponent(index, l) > w.getComponent(index, k)) k = l;
  let part = hit.object.skeleton.bones[j.getComponent(index, k)];
  // Small facial and tongue bones on deep imported hierarchies follow
  // their jaw or skull for the compact saved contact path.
  if(a.anchor)part=a.anchor(part);
  else if(a.skinZone && /Tongue|Eye|HeadTop/.test(part.name))part=a.head;
  const local = (v) => a.root.worldToLocal(v.clone());
  const anchor = (v) => part.worldToLocal(a.root.localToWorld(v));
  const { position: center, scale } = a.torso;
  const p = local(hit.point),
    point = part.worldToLocal(hit.point.clone());
  // Shared ungulate rigs use their actual animated classifier frame.
  // All unrelated models keep the established classifier.
  const frame=sharedShotRig(a.bodyVersion)&&a.shotFrame?shotFrameMatrix(a):null;
  const inv=frame?.clone().invert();
  const normalized=inv?hit.point.clone().applyMatrix4(inv):null;
  const torsoPoint=normalized?normalized.clone().multiply(scale).add(center):p;
  let path = { zone: "Body" };
  if(a.skinZone)path.zone=a.skinZone(part,torsoPoint);
  else if (/Skull|Ear/.test(part.name))
    path.zone = a.genes.length && a.genes.feature!=="Horn" ? "Horns" : "Head";
  else if (part.name === "Neck" && p.y > 0.88) path.zone = "Neck";
  else if (torsoPoint.y > 0.515 && torsoPoint.y < 1.025 && torsoPoint.x < 0.51 && torsoPoint.x > -0.52) path.zone="Torso";
  if(path.zone==="Torso"){
    const dir = inv?hit.point.clone().add(ray).applyMatrix4(inv).sub(normalized):local(hit.point.clone().add(ray)).sub(p).divide(scale);
    path = traceTorso(normalized??p.sub(center).divide(scale), dir);
    if (path.inside){
      const inside=new T.Vector3(...path.inside);
      path.inside=(frame?part.worldToLocal(inside.applyMatrix4(frame)):anchor(inside.multiply(scale).add(center))).toArray();
    }
  }
  return { part, path, point };
}

// Project each side of the actual rack onto the vertical axis. A long
// tine can touch before the muzzle, even with all four feet planted.
function clearGround(a, bend) {
  const rack = a.crownRoot;
  const ground = () => {
    const e = rack.matrixWorld.elements;
    for (const side of rack.children) {
      if (!side.isMesh) continue;
      const p = side.geometry.attributes.position.array;
      for (let i = 0; i < p.length; i += 3)
        if (e[1] * p[i] + e[5] * p[i + 1] + e[9] * p[i + 2] + e[13] < a.ground + 0.009)
          return false;
    }
    return true;
  };
  if (ground()) return;
  let low = a.neck.rotation.z,
    high = low + bend;
  for (let i = 0; i < 8; i++) {
    a.neck.rotation.z = (low + high) / 2;
    a.neck.updateMatrixWorld(true);
    if (ground()) high = a.neck.rotation.z;
    else low = a.neck.rotation.z;
  }
  a.neck.rotation.z = high;
  a.neck.updateMatrixWorld(true);
}

const smooth = T.MathUtils.smoothstep;
const level=()=>0;
export function farmPose(a, w, dt, trail, t, height=level) {
  const { trip } = a.record;
  const q = position(trip, w.seconds);
  a.root.visible = a.shadow.visible = trip.site === w.farm.site && q.here;
  if (!a.root.visible) {
    if(!(a.hp<=0 && trip.fade!==undefined))return;
    // The rig may still be off-camera when its terminal pose is resolved.
    height=(x,z)=>elevation(trip.site,x,z);
  }
  const p = a.root.position;
  a.ground=height(q.x,q.z);
  p.set(q.x, a.ground, q.z);
  a.root.rotation.order = "YXZ";
  const heading=(trip.dir<0?Math.PI:0)+q.yaw+Math.PI*q.turn;
  // A spooked deer may bolt back toward its entry cover.
  const delta=heading-(a.heading??heading);
  a.heading=heading-Math.atan2(Math.sin(delta),Math.cos(delta))*Math.exp(-13*dt);
  a.root.rotation.y=a.heading;
  const alert=trip.alertUntil>w.seconds || q.scanning || trip.decision==="cover";
  let facing=0;
  if(q.resting && trip.peer && !alert){
    const peer=w.regions[7].Whitetail.find(b=>b.seed===trip.peer)?.trip;
    if(peer?.peer===a.record.seed && !(peer.alertUntil>w.seconds)){
      const other=position(peer,w.seconds);
      if(other.resting){
        const angle=Math.atan2(q.z-other.z,other.x-q.x)-a.root.rotation.y;
        facing=Math.atan2(Math.sin(angle),Math.cos(angle));
      }
    }
  }
  a.facing=T.MathUtils.damp(a.facing??0,facing,4,dt);
  a.root.rotation.y+=a.facing;
  // Align the spine with the slope along the path. The bank itself is flat.
  const dx=height(q.x+.5,q.z)-height(q.x-.5,q.z);
  const dz=height(q.x,q.z+.5)-height(q.x,q.z-.5);
  const cos=Math.cos(a.root.rotation.y),sin=Math.sin(a.root.rotation.y);
  a.root.rotation.z=Math.atan(dx*cos-dz*sin);
  a.root.rotation.x=-Math.atan(dx*sin+dz*cos);
  const meeting=facing && Math.abs(facing-a.facing)<.3;
  articulate(a,dt,trail,t,q,trip,alert,meeting&&trip.spar?"spar":undefined);
  if(meeting){
    a.mode=trip.spar?"spar":"social";
    a.head.rotation.y+=.17*Math.sin(3*t+a.phase);
    if(trip.spar)a.neck.rotation.z-=.22+.12*Math.sin(5*t);
  }else if(q.scanning||q.grazeScan)a.head.rotation.y+=.45*Math.sin(t*1.8+a.phase);
}

// The reserve AI owns movement and transitions. Reuse the farm skeleton
// without creating farm trips or changing the reserve's behavior state.
export function reservePose(a,dt,trail,t,height){
  const {root,mode,velocity:speed}=a;
  const {x,z}=root.position;
  root.position.y=a.ground=height(x,z);
  root.rotation.order="YXZ";
  const yaw=root.rotation.y, cos=Math.cos(yaw), sin=Math.sin(yaw);
  const dx=height(x+.5,z)-height(x-.5,z), dz=height(x,z+.5)-height(x,z-.5);
  root.rotation.z=Math.atan(dx*cos-dz*sin);
  root.rotation.x=-Math.atan(dx*sin+dz*cos);
  const fold=T.MathUtils.damp(a.fold||0,mode==="rest"?1:0,5,dt);
  const trip={dir:a.dir,rest:fold>.04,ate:mode==="graze"};
  articulate(a,dt,trail,t,{speed,fold,yaw:0,resting:!speed},trip,mode==="alert",mode);
}

function articulate(a,dt,trail,t,q,trip,alert,mode){
  const p=a.root.position;
  const speed = q.speed;
  a.velocity = speed;
  if(!mode)a.mode=!speed?"watch":fleeing(trip)?"flee":speed>1.42?"trot":"walk";
  const farm=trip.site!==undefined;
  const walking = a.walking ?? (speed ? 1 : 0);
  a.walking = T.MathUtils.damp(walking, speed ? 1 : 0, 9, dt);
  const visitor=!farm&&a.routine?visitorGait(a.spec.type,speed/Math.max(.25,a.genes.unit)):null;
  const run=farm?smooth(speed,2.1,4.2):visitor?.run??smooth(speed,1,2.8);
  a.running=T.MathUtils.damp(a.running??0,run,11,dt);
  a.watching=T.MathUtils.damp(a.watching??0,alert?1:0,7,dt);
  const trot=visitor?.trot??smooth(speed,.95,1.65);
  const stride=farm ? .65+.36*trot+.83*a.running : visitor ? .49+.36*trot+.72*a.running : .49+.45*run;
  const cadence=speed/(trip.arc?1:Math.max(.2,Math.cos(q.yaw)))/(stride*.92*a.genes.unit);
  a.stride=(a.stride??a.phase)+dt*(speed?Math.min(4.8,cadence):1);
  const inertia=T.MathUtils.damp(a.pace??speed,speed,5,dt);
  a.pace=inertia;
  const gait=farm?{stride,trot,stance:.62-.2*trot-.22*a.running,
    alert:a.watching,pitch:(speed-inertia)*.019}:visitor?{stride,trot,stance:visitor.stance,
    alert:a.watching,pitch:T.MathUtils.clamp((speed-inertia)*.019,-.12,.12)}:undefined;
  a.pose(a.stride,a.walking,a.running,a.limp||0,gait);
  a.fold=q.fold;
  if(q.fold>0){
    tuck(a,q.fold);
    p.y-=restHeight(q.fold)*a.genes.unit;
    if(!mode)a.mode="bedded";
  }
  const sip=mode==="drink"||trip.water && q.resting && !alert;
  if(trip.water){
    // Follow the bank tangent and turn toward the creek while stopped.
    const tangent=-Math.atan((bank(q.x+.1)-bank(q.x-.1))*5);
    a.bankTurn=T.MathUtils.damp(a.bankTurn??0,sip?1:0,5,dt);
    a.root.rotation.y+=T.MathUtils.lerp(tangent,-trip.dir*1.22,a.bankTurn);
  }
  const eat=(trip.ate && (q.resting||!farm&&mode==="graze")||farm&&q.grazing) && !a.grazeScan&&!q.grazeScan;
  if(!mode){
    if(eat)a.mode="feeding";
    if(sip)a.mode="drinking";
    if(alert)a.mode="alert";
  }
  let feed = (trip.rest||trip.rise?0:1-a.watching)*
    (q.grazeScan?0:1) * (1 - a.walking*(eat&&(!farm||q.grazing)?.25:1)) *
    (eat||sip ? .96+.04*Math.sin(t*3+a.phase) :
      smooth(Math.sin(t*(farm?.36:.95)+a.phase),-.26,.44)*(trip.decision==="graze"||trip.site===0||trip.site===4?1:.3));
  if(mode){
    const rut=mode==="rub"||mode==="spar";
    const target=rut?.43+.09*Math.sin(6*t):eat||sip?feed:0;
    feed=T.MathUtils.damp(a.feeding||0,target,7,dt);
    if(mode==="rub")a.head.rotation.y+=.4*Math.sin(5*t);
  }
  if(farm){
    feed=T.MathUtils.damp(a.feeding??0,feed,alert?8:4,dt);
    if(!mode && !alert && !eat && !sip && feed>.5)a.mode="graze";
    const wound=a.record.injury;
    if(wound && speed && !q.fold){
      const age=t-(a.struckAt??-10);
      const check=smooth(age,.25,.54)*(1-smooth(age,.54,.94));
      if(check && (a.limp>.35 || a.reflex===2)){
        tuck(a,.32*check);
        p.y-=restHeight(.32*check)*a.genes.unit;
        a.neck.rotation.z-=.43*check;
      }
    }
  }
  a.feeding=feed;
  a.neck.rotation.z += .23*a.watching-feed*1.86;
  a.head.rotation.y -= a.watching*trip.dir*.57;
  a.head.rotation.z -= .14*a.watching;
  a.head.rotation.z -= feed * 0.22;
  if(sip){
    a.neck.rotation.z-=.4*feed;
    a.head.rotation.z+=.8*feed;
  }
  if(a.hurt>0){
    const jolt=Math.sin(Math.PI*a.hurt/.42)*(a.reaction??1);
    a.neck.rotation.z+=jolt*.27;
    a.head.rotation.y+=(a.hitSide??1)*jolt*.18;
    if(a.genes.farmRack && fleeing(trip) && !q.fold){
      // Short bound or a foreleg check, blended back into the escape stride.
      const reflex=a.reflex??parseInt(a.genes.seed.slice(-2),16)%3;
      if(reflex===1){
        p.y+=.14*jolt;
        a.root.rotation.z+=.075*jolt*Math.cos(Math.PI*a.hurt/.42);
      }else if(reflex===2){
        tuck(a,jolt*.24);
        p.y-=restHeight(jolt*.24)*a.genes.unit;
        a.neck.rotation.z-=.42*jolt;
      }
    }
  }
  a.root.updateMatrixWorld(true);
  if (feed > 0.42 && a.genes.length) clearGround(a, feed * 1.86);
  const step = Math.floor(a.stride * 0.92 * 4);
  if (speed && step !== a.lastStep) {
    const foot = ["FrontLeft", "RearRight", "FrontRight", "RearLeft"][step % 4];
    const name = foot.replace(/Left|Right/, "Foot$&");
    trail.step(a, a.bone(name).getWorldPosition(new T.Vector3()), t);
  }
  a.lastStep = step;
  shadow(a);
}
function shadow(a) {
  a.shadow.position.copy(a.root.position);
  a.shadow.position.y = a.ground + 0.009;
  a.shadow.rotation.z=a.root.rotation.y;
  a.shadow.scale.set(a.genes.unit * 0.81, a.genes.unit * 0.24, 1);
}
// Fold the chains, roll about the ribcage, and stop at the lowest
// skinned vertex or rack point, sampling local ground after each step.
export function fall(a, dt, height=level) {
  if (a.settled) return;
  const site=a.record?.trip?.site;
  if(site!==undefined && !a.root.visible)height=(x,z)=>elevation(site,x,z);
  // Opt-in only for Ohio free-hunt whitetails; campaign and every other
  // species retain their established collapse until separately validated.
  if(a.ragdollEnabled){
    deerRagdoll(a,dt,height);
    shadow(a);
    return;
  }
  a.fall = (a.fall || 0) + dt;
  const last=a.impacts.at(-1)??{};
  const hindFirst=last.zone==="Abdomen" || last.contact?.[0]<-.15;
  const critical=a.record?.trip && ["Neck","Head","Heart"].includes(last.zone);
  const duration=critical?.72:1.03+.16*(.5+.5*Math.sin(a.phase))+.08*(a.genes.unit-1);
  const bend=smooth(a.fall,0,critical?.4:.62),roll=smooth(a.fall,critical?.08:.19,duration);
  if(a.record?.trip){
    a.stride=(a.stride||0)+dt*(a.velocity||0)*(1-bend)/1.6;
    a.bone("Spine").rotation.z*=1-bend;
  }
  const front=smooth(a.fall,hindFirst ? .16 : 0,.62);
  const rear=smooth(a.fall,hindFirst?0:.15,.68);
  a.pose(a.stride??0,(a.walking??0)*(1-bend),a.running??0);
  // A resting deer already has folded limbs. Keep the roll low.
  const folded=a.fold||0;
  tuck(a,folded);
  a.neck.rotation.z-=(a.feeding??0)*1.86*(1-bend);
  for (const side of ["Left", "Right"]) {
    a.bone("FrontLower" + side).rotation.z -= (1-folded)*front * 1.6;
    a.bone("FrontElbow" + side).rotation.z += (1-folded)*front * 0.67;
    a.bone("RearLower" + side).rotation.z += (1-folded)*rear * 1.12;
    a.bone("RearStifle" + side).rotation.z -= (1-folded)*rear * 0.59;
  }
  a.neck.rotation.z -= bend * 0.71;
  a.root.rotation.x =
    ((last.direction?.[2]??(a.dir>0?1:-1)) > 0 ? 1 : -1) * roll * 1.53;
  a.root.position.y = 0;
  const drift=Math.min(1.35,a.velocity||0)*dt*(1-roll);
  a.root.position.x+=Math.cos(a.root.rotation.y)*drift;
  a.root.position.z-=Math.sin(a.root.rotation.y)*drift;
  a.root.updateMatrixWorld(true);
  const v = new T.Vector3();
  let bottom = Infinity;
  for (const mesh of [
    ...a.meshes,
    ...a.crownRoot.children.filter((o) => o.isMesh),
  ]) {
    const attr = mesh.geometry.attributes.position;
    for (let i = 0; i < attr.count; i += roll === 1 ? 1 : 9) {
      mesh.getVertexPosition(i, v).applyMatrix4(mesh.matrixWorld);
      bottom = Math.min(bottom, v.y-height(v.x,v.z));
    }
  }
  a.ground=height(a.root.position.x,a.root.position.z);
  a.root.position.y = -bottom;
  a.settled = roll === 1;
  shadow(a);
}

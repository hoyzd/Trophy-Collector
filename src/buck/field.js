import * as T from "../../vendor/three.module.min.js";
import { tuck,restHeight } from "./stride.js";
import { traceTorso } from "../impact.js";
import { position,bank } from "../farm.js";

// A hit has already intersected the deformed triangles. Use the dominant
// bone to attach its mark so a moving neck carries the contact with it.
export function skinHit(a, hit, ray) {
  const { skinWeight: w, skinIndex: j } = hit.object.geometry.attributes;
  const index = hit.face.a;
  let k = 0;
  for (let l = 1; l < 4; l++)
    if (w.getComponent(index, l) > w.getComponent(index, k)) k = l;
  const part = hit.object.skeleton.bones[j.getComponent(index, k)];
  const local = (v) => a.root.worldToLocal(v.clone());
  const anchor = (v) => part.worldToLocal(a.root.localToWorld(v));
  const { position: center, scale } = a.torso;
  const p = local(hit.point),
    point = part.worldToLocal(hit.point.clone());
  let path = { zone: "Body" };
  if (/Skull|Ear/.test(part.name))
    path.zone = a.genes.length ? "Horns" : "Head";
  else if (part.name === "Neck" && p.y > 0.88) path.zone = "Neck";
  else if (p.y > 0.515 && p.y < 1.025 && p.x < 0.51 && p.x > -0.52) {
    const dir = local(hit.point.clone().add(ray)).sub(p).divide(scale);
    path = traceTorso(p.sub(center).divide(scale), dir);
    if (path.inside)
      path.inside = anchor(
        new T.Vector3(...path.inside).multiply(scale).add(center),
      ).toArray();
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
  if (!a.root.visible) return;
  const p = a.root.position;
  a.ground=height(q.x,q.z);
  p.set(q.x, a.ground, q.z);
  a.root.rotation.order = "YXZ";
  a.root.rotation.y = (trip.dir < 0 ? Math.PI : 0)+q.yaw;
  // Align the spine with the slope along the path. The bank itself is flat.
  const gradient=height(q.x,q.z+.5)-height(q.x,q.z-.5);
  a.root.rotation.z=-Math.atan(gradient*Math.sin(a.root.rotation.y));
  a.root.rotation.x=-Math.atan(gradient*Math.cos(a.root.rotation.y));
  const speed = q.speed;
  a.velocity = speed;
  a.mode = speed > 1 ? "flee" : speed ? "walk" : "watch";
  const walking = a.walking ?? (speed ? 1 : 0);
  a.walking = T.MathUtils.damp(walking, speed ? 1 : 0, 9, dt);
  a.stride =
    (a.stride ?? a.phase) +
    dt * (speed ? Math.min(4, speed / Math.cos(q.yaw) / ((.49+.45*smooth(speed,1,2.8)) * .92 * a.genes.unit)) : 1);
  const run=smooth(speed,1,2.8);
  a.running=T.MathUtils.damp(a.running??0,run,11,dt);
  a.pose(a.stride,a.walking,a.running,a.limp||0);
  a.fold=q.fold;
  if(q.fold>0){
    tuck(a,q.fold);
    p.y-=restHeight(q.fold)*a.genes.unit;
    a.mode="bedded";
  }
  const alert=trip.alertUntil>w.seconds;
  a.watching=T.MathUtils.damp(a.watching??0,alert?1:0,7,dt);
  const sip=trip.water && q.resting && !alert;
  if(trip.water){
    // Follow the bank tangent and turn toward the creek while stopped.
    const tangent=-Math.atan((bank(q.x+.1)-bank(q.x-.1))*5);
    a.bankTurn=T.MathUtils.damp(a.bankTurn??0,sip?1:0,5,dt);
    a.root.rotation.y+=T.MathUtils.lerp(tangent,-trip.dir*1.22,a.bankTurn);
  }
  const eat=trip.ate && q.resting;
  if(eat)a.mode="feeding";
  if(sip)a.mode="drinking";
  if(alert)a.mode="alert";
  const feed = (trip.rest||trip.rise?0:1-a.watching)*
    (1 - a.walking) *
    (eat||sip ? .96+.04*Math.sin(t*3+a.phase) :
      smooth(Math.sin(t*.95+a.phase),-.26,.44)*(trip.site===0?1:.3));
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
  a.fall = (a.fall || 0) + dt;
  const last=a.impacts.at(-1);
  const hindFirst=last.zone==="Abdomen" || last.contact?.[0]<-.15;
  const duration=1.03+.16*(.5+.5*Math.sin(a.phase))+.08*(a.genes.unit-1);
  const bend=smooth(a.fall,0,.62),roll=smooth(a.fall,.19,duration);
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
    (a.impacts.at(-1).direction[2] > 0 ? 1 : -1) * roll * 1.53;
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

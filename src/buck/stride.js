// Sagittal solve in metres. GLB rest frames are parallel, so the vectors
// between joint origins give both the authored lengths and rest angles.
import { MathUtils } from "../../vendor/three.module.min.js";
const angle = ({ x, y }) => Math.atan2(x, -y);
const tau = 2 * Math.PI;


function legChain(bone, front, right) {
  const name = front ? "Front" : "Rear",
    side = right ? "Right" : "Left";
  const upper = bone(name + "Upper" + side);
  const hinge = bone(name + (front ? "Elbow" : "Stifle") + side);
  const lower = bone(name + "Lower" + side);
  const foot = bone(name + "Foot" + side);
  const offset = hinge.position;
  const a = lower.position.length(),
    b = foot.position.length();
  const restA = angle(lower.position),
    restB = angle(foot.position);
  const rest = offset.clone().add(lower.position).add(foot.position);
  const phase = (front ? 0 : 0.26) + (right ? 0.5 : 0);
  const neutral = (right ? 1 : -1) * (front ? 0.071 : -0.083);
  return function plant(cycle,walk,drop,run,limp,gait,pitch) {
    // Shorter stance and staggered pairs at a bound, preserving the
    // direction of the planted foot through the gait transition.
    const stance=gait?.stance ?? .62-.28*run;
    const stride=gait?.stride ?? .49+.45*run;
    // Diagonal pairs at a trot, then adjacent fore and hind pairs with
    // suspension between push-off and the next landing.
    const diagonal=front?phase:(right?1:.5);
    const paired=(front?0:.46)+(right?.09:0);
    const stepPhase=gait ? MathUtils.lerp(MathUtils.lerp(phase,diagonal,gait.trot),paired,run)
                      : phase+run*((front?0:.19)-(right?.33:0));
    const u=(cycle+stepPhase)%1;
    const swing = Math.max(0, (u - stance) / (1 - stance));
    // Constant rearward speed during stance. Ease forward in swing,
    // matching the planted velocity at both ends of the return arc.
    const dx = stride * (stance / 2 - u + MathUtils.smoothstep(swing, 0, 1));
    const reach = MathUtils.lerp(neutral, dx, walk);
    const lift = walk * Math.sin(Math.PI * swing) ** 2;
    let goalX = rest.x + reach;
    let goalY =
      rest.y +
      drop +
      (front ? 0.001 : -0.0015) +
      ((front ? .085 : .077)+run*.055+(front&&right?limp*.09:0))*lift;
    // The upper joints are children of the pitching spine. Transform
    // the desired contact back to spine space before solving either leg.
    if(pitch){
      const c=Math.cos(pitch),s=Math.sin(pitch);
      const x=goalX+upper.position.x,y=goalY+upper.position.y;
      goalX=x*c+y*s-upper.position.x;
      goalY=y*c-x*s-upper.position.y;
    }
    // Keep the carpus nearly straight under load. Fold the elbow to
    // meet the requested reach before solving the distal two links.
    let total = reach * 0.96 + 0.24 * lift;
    if (front) {
      const span = Math.hypot(goalX, goalY),
        humerus = offset.length();
      const distal = a + b - 0.0006 - 0.072 * lift;
      const pivot = Math.acos(
        MathUtils.clamp(
          (span ** 2 + humerus ** 2 - distal ** 2) / (2 * span * humerus),
          -1,
          1,
        ),
      );
      total = Math.atan2(goalX, -goalY) - pivot - angle(offset);
    }
    const sin = Math.sin(total),
      cos = Math.cos(total);
    const x = goalX - offset.x * cos + offset.y * sin;
    const y = goalY - offset.x * sin - offset.y * cos;
    const cosine = MathUtils.clamp(
      (x * x + y * y - a * a - b * b) / (2 * a * b),
      -0.99999,
      0.99999,
    );
    const bend = (front ? -1 : 1) * Math.acos(cosine);
    const fore =
      Math.atan2(x, -y) -
      Math.atan2(b * Math.sin(bend), a + b * Math.cos(bend));
    const middle = fore - restA,
      distal = fore + bend - restB;
    upper.rotation.z = total;
    hinge.rotation.z = middle - total;
    lower.rotation.z = distal - middle;
    foot.rotation.z = -distal - pitch - 0.42 * lift;
  };
}

export function strideRig(bone) {
  const spine = bone("Spine"),
    atRest = spine.position.y;
  const legs = [true, false].flatMap((front) =>
    [true, false].map((right) => legChain(bone, front, right)),
  );
  const neck = bone("Neck"),
    head = bone("Skull"),
    tail = bone("Tail");
  const ears = [bone("EarLeft"), bone("EarRight")];
  return function pose(time, walk=0, run=0, limp=0, gait) {
    const cycle = time * 0.92;
    const wave = tau * cycle;
    const drop=.003+walk*(.025+.006*Math.cos(2*wave)
      +run*.022*(1+Math.sin(wave))+limp*.024*(1+Math.cos(wave)));
    const bound=gait ? run*walk : 0;
    // Lift the body only during the unsupported part of a bound,
    // between forefoot push-off and the first hindfoot landing.
    const flight=MathUtils.clamp((cycle%1-.20)/.25,0,1);
    const suspension=bound*.056*Math.sin(Math.PI*flight)**2;
    spine.position.y = atRest - drop + suspension;
    if(gait)spine.rotation.z=bound*.075*Math.sin(wave)+gait.pitch;
    for (const plant of legs) plant(cycle,walk,drop,run,limp,gait,gait?spine.rotation.z:0);
    neck.rotation.y = (0.14 - 0.112 * walk) * Math.sin(time * 1.8);
    neck.rotation.z =
      -0.065 +
      0.06 * Math.sin(1.45 * time) -
      walk * (0.115 + 0.041 * Math.sin(2 * wave));
    head.rotation.y = (0.19 - 0.138 * walk) * Math.sin(time * 1.8);
    head.rotation.z =
      0.048 * Math.cos(time * 1.45) +
      walk * (0.09 + 0.031 * Math.sin(2 * wave - 0.46));
    tail.rotation.z = 1.24 - 0.13 * walk - 1.05*run*walk + 0.043 * Math.sin(2.74 * time);
    tail.rotation.y =
      0.12 * Math.sin(time * 2) +
      0.28 * Math.max(0, Math.sin(time * 3.7)) ** 11;
    if(gait){
      neck.rotation.z+=bound*.12*Math.sin(wave-.4)+.15*gait.alert;
      head.rotation.z-=bound*.1*Math.sin(wave-.7);
      tail.rotation.z-=gait.alert*.55;
    }
    ears.forEach((ear, i) => {
      ear.rotation.x = (i ? -1 : 1) * (-0.24 + 0.07 * Math.sin(2.1 * time + i));
      ear.rotation.y =
        (i ? -1 : 1) *
        0.59 *
        Math.max(0, Math.sin(2.56 * time + i * 3.1)) ** 14;
      if(gait)ear.rotation.y+=(i?1:-1)*gait.alert*(.42+.15*Math.sin(time*5+i*2));
    });
  };
}

// Fold the carpi back under the chest and the hocks forward under the
// pelvis. Angles are relative to the standing leg solve on this frame.
export function tuck(a,amount){
  if(amount<=0)return;
  for(const side of ["Left","Right"]){
    const fold=(joint,target)=>{
      const r=a.bone(joint+side).rotation;
      r.z=MathUtils.lerp(r.z,target,amount);
    };
    fold("FrontUpper",-.38);
    fold("FrontElbow",1.78);
    fold("FrontLower",-3.13);
    fold("FrontFoot",-.13);
    fold("RearUpper",.89);
    fold("RearStifle",-1.66);
    fold("RearLower",1.97);
    fold("RearFoot",-.22);
  }
  a.neck.rotation.z-=.18*amount;
}

// Lowest skin vertex (rig metres) sampled every 5% through the fold.
// Interpolate rather than skinning the entire mesh on the CPU per frame.
const lift=[0,-.0027,-.0026,.001,.0081,.0189,.0331,.0506,.0716,.0958,.1231,
  .1533,.1861,.2215,.2593,.2991,.3407,.3839,.4284,.4739,.52];
export function restHeight(fold){
  const p=fold*(lift.length-1), i=Math.min(lift.length-2,Math.floor(p));
  return MathUtils.lerp(lift[i],lift[i+1],p-i);
}

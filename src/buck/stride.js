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
  return function plant(cycle,walk,drop,run,limp) {
    // Shorter stance and staggered pairs at a bound, preserving the
    // direction of the planted foot through the gait transition.
    const stance=.62-.28*run, stride=.49+.45*run;
    const u=(cycle+phase+run*((front?0:.19)-(right ? .33 : 0)))%1;
    const swing = Math.max(0, (u - stance) / (1 - stance));
    // Constant rearward speed during stance. Ease forward in swing,
    // matching the planted velocity at both ends of the return arc.
    const dx = stride * (stance / 2 - u + MathUtils.smoothstep(swing, 0, 1));
    const reach = MathUtils.lerp(neutral, dx, walk);
    const lift = walk * Math.sin(Math.PI * swing) ** 2;
    const goalX = rest.x + reach;
    const goalY =
      rest.y +
      drop +
      (front ? 0.001 : -0.0015) +
      ((front ? .085 : .077)+run*.055+(front&&right?limp*.09:0))*lift;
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
    foot.rotation.z = -distal - 0.42 * lift;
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
  return function pose(time, walk=0, run=0, limp=0) {
    const cycle = time * 0.92;
    const wave = tau * cycle;
    const drop=.003+walk*(.025+.006*Math.cos(2*wave)
      +run*.022*(1+Math.sin(wave))+limp*.024*(1+Math.cos(wave)));
    spine.position.y = atRest - drop;
    for (const plant of legs) plant(cycle,walk,drop,run,limp);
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
    ears.forEach((ear, i) => {
      ear.rotation.x = (i ? -1 : 1) * (-0.24 + 0.07 * Math.sin(2.1 * time + i));
      ear.rotation.y =
        (i ? -1 : 1) *
        0.59 *
        Math.max(0, Math.sin(2.56 * time + i * 3.1)) ** 14;
    });
  };
}

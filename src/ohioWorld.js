import * as T from "../vendor/three.module.min.js";
import { randomStream } from "./dna.js";
import { conditions } from "./farm.js";
import { light } from "./world.js";

// Plots use the same local coordinates. The wildlife schedule, not the
// camera, determines which residents occupy each clearing.
export function ohioWorld(scene, w, assets = {}) {
  light(scene);
  const [sky, sun] = scene.children;
  scene.fog = new T.FogExp2(0xe6cba3, 0.022);
  scene.background = scene.fog.color;
  const plots = [],
    shape = {
      box: new T.BoxGeometry(),
      log: new T.CylinderGeometry(0.38, 0.5, 1, 7),
      cone: new T.ConeGeometry(0.5, 1, 9),
      leaf: new T.DodecahedronGeometry(0.5),
      grass: new T.ConeGeometry(0.5, 1, 3),
    };
  const mat = new T.MeshLambertMaterial({ flatShading: true });
  function build(i) {
    const parent = new T.Group(),
      rng = randomStream("Ohio/" + i),
      batches = new Map(),
      blocks = [];
    const field = i === 0,
      creek = i === 1,
      trail = i === 3,
      feed = i === 2;
    const rand = (min, max) => min + rng() * (max - min);
    const pick = (arr) => arr[Math.floor(rng() * arr.length)];
    function add(type, color, x, y, z, sx, sy, sz, rz = 0, ry = 0, tag = "") {
      const key = type + tag;
      if (!batches.has(key)) batches.set(key, { type, tag, list: [] });
      const obj = new T.Object3D();
      obj.position.set(x, y, z);
      obj.rotation.set(0, ry, rz);
      obj.scale.set(sx, sy, sz);
      obj.updateMatrix();
      batches.get(key).list.push([obj.matrix, new T.Color(color)]);
    }
    const box = (c, ...v) => add("box", c, ...v);
    const tree = (x, z, h) => {
      const r = h * 0.024;
      // Keep the original placement stream and trunk blockers identical.
      if (assets.tree) {
        const lean=rand(-.04,.04);
        const tone=pick([0xffffff,0xffdb95,0xffbf72,0xe3edca,0xffe0ae,0xf6d999,0xffcd81]);
        for(let n=0;n<9;n++)rng();
        blocks.push({x,z,r,h:h*.64});
        add("tree",tone,x,h*.49,z,h*.94,h,1,lean,Math.atan2(-x,-z));
        add("leaf",0x514d2a,x,-.062,z,h*.43,.142,h*.3);
        return;
      }
      add(
        "log",
        0x493825,
        x,
        h * 0.38,
        z,
        r * 2,
        0.76 * h,
        r * 2,
        rand(-0.04, 0.04),
      );
      blocks.push({ x, z, r, h: h * 0.64 });
      const color = pick([
        0x465636, 0x687138, 0x846f31, 0x9b5c27, 0x646531, 0x485a3c, 0x5e6832,
      ]);
      for (let n = -1; n <= 1; n++) {
        const side = n * rand(0.1, 0.2);
        if (n)
          add(
            "log",
            0x594535,
            x + side * h * 0.5,
            h * 0.51,
            z,
            r,
            0.36 * h,
            r,
            -side * 3,
          );
        add(
          "leaf",
          color,
          x + side * h,
          h * (n ? 0.71 : 0.9),
          z + rand(-1, 1),
          h * 0.46,
          h * 0.52,
          h * 0.47,
          rand(-1, 1),
        );
      }
      add("leaf", 0x514d2a, x, -0.062, z, h * 0.43, 0.142, h * 0.3);
    };
    // Flat footing throughout the travel lanes. Furrows and trails live
    // in a painted ground texture so the hooves can use the level IK rig.
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 1024;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = field ? "#99804e" : creek ? "#686944" : "#777744";
    ctx.fillRect(0, 0, 1024, 1024);
    for (let k = 0; k < 68; k++) {
      ctx.fillStyle = field ? "#53371035" : "#3e412624";
      if (field) ctx.fillRect(k * 16, 0, 6, 1024);
      else {
        ctx.beginPath();
        ctx.arc(rng() * 1024, rng() * 1024, rand(6, 80), 0, 7);
        ctx.fill();
      }
    }
    if (trail || feed) {
      ctx.strokeStyle = "#ab8659";
      ctx.lineWidth = trail ? 19 : 36;
      ctx.beginPath();
      ctx.moveTo(0, 452);
      ctx.bezierCurveTo(290, 385, 537, 495, 1024, 403);
      ctx.stroke();
      if (trail) {
        ctx.lineWidth = 13;
        ctx.beginPath();
        ctx.moveTo(180, 240);
        ctx.quadraticCurveTo(455, 495, 821, 647);
        ctx.stroke();
      }
    }
    for (let k = 0; k < 56000; k++) {
      ctx.fillStyle = pick(["#472a1740", "#f7d88347", "#27220946"]);
      ctx.fillRect(rng() * 1024, rng() * 1024, rand(1, 5), rand(0.6, 2.5));
    }
    const map = new T.CanvasTexture(canvas);
    map.colorSpace = T.SRGBColorSpace;
    map.anisotropy = 4;
    const floor = new T.Mesh(
      new T.PlaneGeometry(112, 112),
      new T.MeshLambertMaterial({
        map, aoMap:assets.litter ?? null, aoMapIntensity:field?.46:.66
      }),
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.z = -7;
    parent.add(floor);
    box(0x655838, 0, -0.3, -55, 220, 0.5, 220);
    for (let n = 0; n < 24; n++)
      add(
        "leaf",
        0x667352,
        rand(-95, 95),
        -6,
        rand(-94, -57),
        rand(32, 74),
        rand(18, 39),
        36,
      );
    for (let n = 0; n < (field ? 68 : 128); n++)
      tree(
        rand(-53, 53),
        rand(-57, field ? -47 : creek ? -24 : -21),
        rand(6, 15),
      );
    for (const side of [-1, 1]) {
      for (let n = 0; n < 23; n++)
        tree(
          side * rand(field ? 32 : 14, field ? 47 : 25),
          rand(-36, 6),
          rand(6, 15),
        );
      if (!field)
        for (let n = 0; n < 5; n++)
          tree(side * rand(6, 14), rand(-8, -4), rand(7, 13));
    }
    if (field) {
      // Gabled barn, silo and pasture fence across the stubble.
      box(0x912f1e, -16, 2.8, -39, 10, 5.6, 9);
      for (const s of [-1, 1]) {
        box(0x383a34, -16 + s * 2.65, 6.6, -39, 6.1, 0.28, 10, -0.45 * s);
        box(0xe1ca9d, -16 + s * 2.1, 2, -34.4, 0.2, 4, 0.22);
      }
      box(0x542e21, -16, 1.95, -34.45, 4, 3.9, 0.22);
      box(0xe1ca9d, -16, 4, -34.25, 4.5, 0.23, 0.2);
      add("log", 0xaaa59a, -8, 4, -42, 4, 8, 4);
      add("leaf", 0x777572, -8, 8, -42, 3.45, 2.7, 3.45);
      for (let j = -13; j <= 13; j++)
        box(0x60432d, 2.3 * j, 0.69, -33, 0.12, 1.4, 0.12);
      for (const y of [0.52, 1.03]) box(0x906443, 0, y, -33, 60, 0.11, 0.09);
      for (let j = 0; j < 30; j++)
        for (let n = 0; n < 48; n++)
          add(
            "log",
            0xb58b39,
            (j - 14.5) * 1.38 + rand(-0.15, 0.15),
            0.085,
            -n * 0.7,
            0.05,
            0.17,
            0.05,
            rand(-0.34, 0.34),
          );
    }
    if (creek) {
      box(0x598887, 0, 0.001, -8.2, 56, 0.006, 3.7);
      for (let j = 0; j < 180; j++)
        box(
          0x9db8aa,
          rand(-16, 16),
          0.006,
          rand(-9.92, -6.42),
          rand(0.04, 0.67),
          0.002,
          0.017,
        );
      for (let j = 0; j < 90; j++) {
        // Keep the random stream intact when thinning imported stones.
        const x=rand(-16,16), z=pick([-6.4,-9.95])+rand(-.25,.25);
        const width=rand(.15,.77), height=rand(.11,.44);
        if (assets.stone && j%2) continue;
        add(
          assets.stone ? "stone" : "leaf",
          assets.stone ? 0xe0d4ad : 0x78715c,
          x, .03, z, width, height, .48, 0, assets.stone ? j : 0,
        );
      }
    }
    for (let n = 0; n < 1750; n++) {
      const x = rand(-21, 21),
        z = rand(-29, 0);
      if ((creek && z < -6 && z > -10) || (trail && Math.abs(z + 15) < 2))
        continue;
      const h =
        Math.abs(x) > 13 || (z < -21 && !field)
          ? rand(0.21, 0.86)
          : rand(0.045, 0.18);
      const color=pick(field ? [0xbd9b4c,0x937232] : [0x757c34,0x9e9046,0x465c21]);
      const lean=rand(-.36,.36);
      if (!assets.grass) {
        add("grass",color,x,h*.46,z,h*.51,h,h*.46,lean);
      } else if (n%4===0 || (z > -9 && Math.abs(x)<9)) {
        add("grass",field?0xffcc73:0xffefb2,x,h*.47,z,h*.98,h,h*.93,lean*.5,n);
      }
    }
    // Low ground cover and timber outside the shooting lanes. Separate
    // randomness avoids shifting deer, fixture or camera coordinates.
    const detail=randomStream("margin/"+i);
    for(const side of [-1,1]){
      if(assets.stump)add("stump",0xffffff,side*10,.22,-14,1.4,.55,1.4,0,side);
      if(!field && assets.timber)
        add("timber",0xffffff,side*7.6,.12,-18,4,.35,.36,0,side*.33);
      for(let n=0;n<16;n++){
        const x=side*(1.6+detail()*9), z=-(3+detail()*2);
        if(!field && assets.fern && Math.abs(x)>3)
          add("fern",0xffefba,x,.122,z,.65,.26,.64,0,n);
        if(assets.shrub && !field && n%2===0)
          add("shrub",0xffdb9c,x*1.6,.46,-22-detail()*2,1.1,1,1.1,0,n);
      }
    }
    const foodZ = field ? -17 : feed ? -11 : -13;
    add("cone", 0xedad24, -1.5, 0.134, foodZ, 1.1, 0.27, 1.1, 0, 0, "corn");
    for (let j = 0; j < 58; j++)
      add(
        "leaf",
        0xffcc45,
        -1.5 + rand(-0.65, 0.65),
        0.034,
        foodZ + rand(-0.57, 0.57),
        0.063,
        0.06,
        0.07,
        0,
        0,
        "corn",
      );
    const feederZ = field ? -24 : -19;
    add("log", 0x3e513d, 3, 1.66, feederZ, 0.94, 1.12, 0.94, 0, 0, "feeder");
    add("cone", 0x323b2a, 3, 2.31, feederZ, 1.03, 0.26, 1.03, 0, 0, "feeder");
    for (const k of [-1, 1])
      add(
        "log",
        0x4e4436,
        3 + 0.42 * k,
        0.69,
        feederZ,
        0.08,
        1.52,
        0.08,
        0.21 * k,
        0,
        "feeder",
      );
    box(0x584332, -4, 0.75, -8, 0.14, 1.5, 0.14, 0, 0, "camera");
    box(0x26362d, -4, 1.39, -7.92, 0.27, 0.37, 0.21, 0, 0, "camera");
    box(0xe5a655, -4, 1.45, -7.8, 0.075, 0.075, 0.02, 0, 0, "camera");
    for (const { tag, list, type } of batches.values()) {
      const asset=assets[type];
      const batch = new T.InstancedMesh(asset?.geometry ?? shape[type],
        asset?.material ?? mat, list.length);
      list.forEach(([matrix, color], n) => {
        batch.setMatrixAt(n, matrix);
        batch.setColorAt(n, color);
      });
      batch.userData.tag = tag;
      parent.add(batch);
    }
    scene.add(parent);
    return { parent, blocks };
  }
  let current;
  function switchTo(i) {
    if (current) current.parent.visible = false;
    current = plots[i] ??= build(i);
    current.parent.visible = true;
    for (const obj of current.parent.children)
      if (obj.userData.tag) obj.visible = w.farm.plots[i][obj.userData.tag];
  }
  function animate() {
    const { hour, weather } = conditions(w);
    const lightness = Math.sin(((hour - 6) * Math.PI) / 12);
    scene.fog.density =
      (weather === "Mist" ? 0.028 : 0.017) + (w.farm.site === 0 ? -0.006 : 0);
    scene.background
      .set(weather === "Clear" ? 0xf7c492 : 0xbac0b4)
      .lerp(new T.Color(0xb8d2dc), lightness * 0.82);
    sun.intensity =
      (weather === "Clear" ? 2.28 : 1.34) * (0.76 + 0.24 * lightness);
    sun.position.set(12 - hour, 3 + lightness * 6, 4);
    sky.intensity = 1.45;
  }
  switchTo(w.farm.site);
  return Object.assign(animate, {
    height: () => 0,
    water: (x, z) => w.farm.site === 1 && z < -6.3 && z > -10.1,
    switchTo,
    blocked({ ray }, distance) {
      const { x, y, z } = ray.direction;
      const blockers = current.blocks;
      const plot = w.farm.plots[w.farm.site];
      const hit = ({ x: px, z: pz, r, h }) => {
        const t = (px * x + pz * z) / (x * x + z * z);
        return (
          t > 0 &&
          t < distance &&
          ray.origin.y + t * y < h &&
          Math.hypot(px - t * x, pz - t * z) < r
        );
      };
      return (
        blockers.some(hit) ||
        (plot.feeder &&
          hit({ x: 3, z: w.farm.site === 0 ? -24 : -19, r: 0.46, h: 2.45 })) ||
        (plot.camera && hit({ x: -4, z: -8, r: 0.15, h: 1.6 }))
      );
    },
  });
}

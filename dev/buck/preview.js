import * as T from "../../vendor/three.module.min.js";
import { studio } from "../../src/studio.js";
import { examine } from "../../src/examine.js";
import { deer } from "../../src/reserve.js";
import { genetics, seedId } from "../../src/genetics.js";
import { randomStream } from "../../src/dna.js";
import { world, shadow } from "../../src/world.js";
import { prepare } from "../../src/buck/model.js";

const params = new URLSearchParams(location.search);
const spec = deer[0],
  seed = params.get("seed") || "ccccccccccccccccccccccccccccccaf";
const numeric = (key, fallback, lo, hi) => {
  const n = Number(params.get(key) ?? fallback);
  return Number.isFinite(n) ? T.MathUtils.clamp(n, lo, hi) : fallback;
};
const g = genetics(spec, seed, 0, false, {
  rack: params.has("old") ? 2 : 3,
  months: 12 * numeric("age", 6, 0, 12),
  month: Math.trunc(numeric("month", 9, 0, 11)),
  form: params.get("form"),
});
if (params.has("coat")) g.coat = params.get("coat");
const nav = document.querySelector("#angles"),
  motion = document.querySelector("#motion"),
  main = document.querySelector("main");
const mode = params.get("view") || "quarter",
  harvest = mode === "harvest";
const clean = params.has("clean") || harvest;
nav.hidden = document.querySelector("#title").hidden = clean;
if (harvest) main.hidden = true;
const settings = document.querySelector("#settings");
const edit = document.querySelector("#edit");
edit.onclick = () => {
  settings.hidden = !settings.hidden;
  edit.setAttribute("aria-expanded", String(!settings.hidden));
};
const inputs = settings.elements;
for (const [i, label] of "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec"
  .split(" ")
  .entries())
  inputs.month.add(new Option(label, i));
inputs.month.value = g.month;
inputs.age.value = g.age;
inputs.seed.value = seed;
for (const key of ["form", "coat"]) inputs[key].value = params.get(key) || "";
document.querySelector("#random").onclick = () => {
  inputs.seed.value = seedId();
};
settings.onsubmit = (event) => {
  event.preventDefault();
  for (const [key, val] of new FormData(settings)) {
    if (val) params.set(key, val);
    else params.delete(key);
  }
  location.search = params;
};
// Use the same measured curves at both resolutions. A distant animal
// and a small studio do not benefit from a multi-million-cell volume.
const high =
  params.has("full") ||
  (mode !== "field" && innerHeight >= 600 && innerWidth >= 850);
const build = params.has("old") ? undefined : await prepare(high);
const view = harvest
  ? examine(
      {
        mode: "Lab harvest",
        g,
        spec,
        r: {
          nickname: "October ridge",
          zones: [],
          c: 6,
          distance: 16,
          reward: 0,
        },
        score: g.score,
      },
      () => {},
      build,
    )
  : studio(main, spec, g, false, undefined, build);
const { scene, renderer, camera, model } = view;
const { root } = model,
  U = g.unit;
const target = (x, y, z = 0) => new T.Vector3(x, y, z).multiplyScalar(U);
const presets = {
  side: [0, 0.008, null, 1.053],
  front: [Math.PI / 2, 0.008, g.length > 50 ? target(0.1, 0.98) : null, 0.88],
  rear: [-Math.PI / 2, 0.008, g.length > 50 ? target(-0.05, 0.9) : null, 0.98],
  quarter: [
    0.82,
    0.054,
    g.length > 50 ? target(0.134, 0.916) : null,
    g.length > 50 ? 0.987 : 0.92,
  ],
  face: [0.78, 0.058, target(0.718, 1.276), 4.45],
  rack: [1.38, 0.103, target(0.7, 1.57), 3.01],
};
function setup() {
  const bg = document.createElement("canvas");
  bg.width = 1024;
  bg.height = 1024;
  const ctx = bg.getContext("2d");
  const skyGlow = ctx.createRadialGradient(571, 475, 15, 539, 451, 730);
  skyGlow.addColorStop(0, "#767b6e");
  skyGlow.addColorStop(0.55, "#424f4c");
  skyGlow.addColorStop(1, "#1e2c30");
  ctx.fillStyle = skyGlow;
  ctx.fillRect(0, 0, 1024, 1024);
  scene.background = new T.CanvasTexture(bg);
  scene.background.colorSpace = T.SRGBColorSpace;
  const [sky, key, rim] = scene.children;
  sky.color.set(0xf6fbff);
  sky.groundColor.set(0xdfc8ba);
  sky.intensity = 1.37;
  key.position.set(4.4, 4.9, 4.3);
  key.intensity = 2.53;
  key.color.set(0xffeed8);
  rim.position.set(-2, 3, -4);
  rim.color.set(0xd8e8ff);
  rim.intensity = 2.47;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFShadowMap;
  key.shadow.radius = high ? 3.6 : 1.35;
  key.castShadow = true;
  const resolution = high ? 2048 : 768;
  key.shadow.mapSize.set(resolution, resolution);
  // The key light is fixed in world space. Orbit and zoom reuse the
  // depth texture. Only skeleton motion can invalidate it here.
  key.shadow.autoUpdate = false;
  key.shadow.needsUpdate = true;
  if (model.pose) {
    const animate = model.pose;
    model.pose = (...args) => {
      animate(...args);
      key.shadow.needsUpdate = true;
    };
  }
  Object.assign(key.shadow.camera, {
    left: -1.8,
    right: 1.8,
    bottom: -1.8,
    top: 1.8,
    near: 0.1,
    far: 12,
  });
  key.shadow.normalBias = 0.003;
  key.shadow.bias = -0.00009;
  const ground = new T.Mesh(
    new T.PlaneGeometry(50, 50),
    new T.ShadowMaterial({ opacity: 0.25 }),
  );
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);
}
function field() {
  scene.clear();
  const random = Math.random;
  try {
    Math.random = randomStream("habitat");
    const land = world(scene, 6, 0);
    root.position.set(0, land.height(0, -16), -16);
  } finally {
    Math.random = random;
  }
  root.rotation.y = -0.39;
  scene.add(root);
  const floor = shadow(scene);
  floor.position.copy(root.position);
  floor.position.y += 0.022;
  floor.scale.set(0.82, 0.22, 1);
  camera.fov = 43;
  const eye = new T.Vector3(0, 1.46, 0),
    target = new T.Vector3(0, 1, -16);

  const frame = () =>
    view.frame(0, Math.atan2(0.46, 16), target, 1, eye.distanceTo(target));
  frame();
  main.style.pointerEvents = "none";
  new ResizeObserver(frame).observe(main);
}
if (mode === "field") {
  field();
} else {
  setup();
  const preset = Object.hasOwn(presets, mode) ? presets[mode] : presets.quarter;
  view.frame(...(params.has("old") ? [0.82, 0.054, null, 0.987] : preset));
}
let frame;
function action(group, text, active, cb) {
  const b = document.createElement("button");
  b.textContent = text;
  b.setAttribute("aria-pressed", String(active));
  b.onclick = () => {
    for (const other of group.children)
      other.setAttribute("aria-pressed", String(other === b));
    cb();
  };
  group.append(b);
}
for (const [name, label] of Object.entries({
  side: "Side",
  front: "Front",
  rear: "Rear",
  quarter: "Three-quarter",
  face: "Face",
  rack: "Antlers",
  field: "Field · 16 m",
  harvest: "Harvest",
}))
  action(nav, label, name === mode, () => {
    params.set("view", name);
    if (presets[name] && mode !== "field" && !harvest) {
      history.replaceState(null, "", "?" + params);
      view.frame(...presets[name]);
    } else location.search = params;
  });
if (model.pose && mode !== "field") {
  let elapsed = 0,
    walking = 0;
  for (const [i, label] of ["Look", "Walk", "Pause"].entries())
    action(motion, label, i === 2, () => {
      cancelAnimationFrame(frame);
      if (i === 2) return;
      let last = performance.now();
      function tick(t) {
        const dt = T.MathUtils.clamp((t - last) / 1000, 0, 0.2);
        last = t;
        elapsed += dt;
        walking = T.MathUtils.damp(walking, i, 6, dt);
        model.pose(elapsed, walking);
        view.draw();
        frame = requestAnimationFrame(tick);
      }
      frame = requestAnimationFrame(tick);
    });
}
if (harvest)
  document.querySelector("dialog").addEventListener("close", () => {
    params.delete("view");
    location.search = params;
  });
window.review = { view, presets, g, field };

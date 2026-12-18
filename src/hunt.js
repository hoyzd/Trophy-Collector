import {habitat,visitor,advance,calendar,express,monthSeconds} from "./population.js";
import {shedField} from "./sheds.js";
import {species} from "./game.js";
import { tuning, encounter, effectiveness, deploy, fieldValue, harvest, waitTime } from "./free.js";
import { genetics, inspect, describe } from "./genetics.js";
import { reloadTime } from "./inventory.js";
import * as T from "../vendor/three.module.min.js";
import { animal, rifle } from "./models.js";
import { world, shadow, light } from "./world.js";
import { fauna, hunts, stats, sway, ratings, rate, alarm } from "./game.js";
import { sound } from "./audio.js";
let renderer, frame;
export function stop() {
  cancelAnimationFrame(frame);
  if (renderer) {
    renderer.domElement.remove();
    renderer.dispose();
    renderer.forceContextLoss();
    renderer = null;
  }
}
function setup(el) {
  stop();
  renderer = new T.WebGLRenderer({
    antialias: devicePixelRatio < 2,
    alpha: true,
  });
  renderer.setPixelRatio(Math.min(1.5, devicePixelRatio));
  renderer.autoClear = false;
  el.prepend(renderer.domElement);
  let camera = new T.PerspectiveCamera(43, 1, 0.025, 180),
    scene = new T.Scene();
  function resize() {
    let w = el.clientWidth,
      h = el.clientHeight;
    if (!h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  resize();
  return { scene, camera, resize };
}
export function preview(el, g, q) {
  let { scene, camera, resize } = setup(el);
  light(scene);
  let model = rifle(scene, g, q),
    angle = 0,
    prev;
  el.onpointerdown = (e) => {
    el.setPointerCapture(e.pointerId);
    prev = e.clientX;
  };
  el.onpointermove = (e) => {
    if (el.hasPointerCapture(e.pointerId)) {
      angle += (e.clientX - prev) * 0.012;
      prev = e.clientX;
    }
  };
  function loop(t) {
    frame = requestAnimationFrame(loop);
    if (camera.aspect !== el.clientWidth / el.clientHeight) resize();
    camera.position.z = Math.max(1.78, 5.3 / camera.aspect);
    model.rotation.set(-0.14, angle + 0.17 * Math.sin(t * 0.0007), 0.07);
    renderer.clear();
    renderer.render(scene, camera);
  }
  loop(0);
}
export function classify(hit, s) {
  let zone = hit.object.userData.zone;
  if (zone === "Torso") {
    let { x, y } = hit.object.worldToLocal(hit.point.clone());
    if (Math.hypot(x - 0.38, y + 0.23) < 0.092) return "Heart";
    if (((x - 0.29) / 0.49) ** 2 + (y / 0.73) ** 2 <= 1) return "Lungs";
    if (x < 0 && y < 0.48) return "Abdomen";
    return "Body";
  }
  return rate(zone, s);
}
const actions = ["graze", "walk", "drink", "watch", "rest"];
export function play(el, h, s, done, save) {
  const account = h.free ? s.freeHunt : s;
  const equipment = slot => h.kit?.find(item=>item.slot===slot);
  const cover = equipment("cover")?.base;
  const equipped = h.free ? h.gun : account.gun;
  let nextVisit = h.free ? waitTime(h) : Infinity;
  let { scene, camera, resize } = setup(el),
    animate = world(scene, h.c, h.i),
    gun = stats(account,equipped);
  let hands = new T.Scene(),
    eye = new T.PerspectiveCamera(49, camera.aspect, 0.01, 10);
  light(hands);
  let weapon = rifle(hands, equipped, gun.silent);
  weapon.rotation.order = "YXZ";
  if (cover) el.classList.add(cover);
  camera.position.y = cover==="stand" ? 3.3 : 1.46;
  camera.rotation.order = "YXZ";
  const ray = new T.Raycaster(),
    zero = new T.Vector2(),
    herd = [],
    kills = [];
  let left = h.time,
    t = 0,
    pitch = cover==="stand" ? -.15 : -0.039,
    yaw = 0,
    zoom = false,
    glass = false, nextScan = 0,
    ammo = gun.mag,
    cool = 0,
    reloadDuration = 1.42,
    reload = 0,
    paused = false,
    last = performance.now(),
    message = 0,
    finish = 0,
    ended = false;
  let joy = [0, 0],
    keys = {},
    drag = null;
  const $ = (id) => el.querySelector("#" + id);
  const wildlife=h.free?habitat(account,h.c,h.species):null;
  const active=new Set();
  const sheds=h.free&&h.c===6?shedField(scene,wildlife,$("collect"),save,notify):null;
  function spawn(spec, index, target,record) {
    let genes = record?express(wildlife,spec,record):genetics(spec,undefined,h.free ? effectiveness(h.kit,h.c,spec) : 0,target && h.boss);
    if (target && index === 0 && h.minimum)
      while (genes.score < h.minimum) genes = genetics(spec);
    let a = animal(scene, spec, target && h.boss, genes);
    a.genes = genes;
    a.record=record;
    if(record)active.add(record.seed);
    let offset = [
      0.82, -2.5, 3.2, -1.9, 0.92, 3.8, 1.82, -3.8, 0.65, 2.22, -1.46,
    ][h.i];
    let x = target ? [offset, -3.7, 4.5][index] : index ? 6 : -6;
    if (h.free) x = Math.random()<.5 ? -11 : 11;
    a.root.position.set(
      x,
      0,
      h.free ? -12-Math.random()*8 : -(target ? 12 + h.i * 0.49 + index * 1.3 : 18 + index),
    );
    a.root.rotation.y = x < 0 ? Math.PI : 0;
    Object.assign(a, {
      spec,
      target,
      expires:t+55+Math.random()*30,
      hp: h.free ? 46+spec.size*32 : target ? h.hp : 110,
      mode: h.free ? "walk" : target ? "watch" : "graze",
      timer: h.free ? 10+Math.random()*5 : 2 + Math.random() * 4,
      alert: 0,
      hurt: 0,
      phase: Math.random() * 6,
      shadow: shadow(scene),
      zones: [],
      attack: 0,
      dir: h.free ? -Math.sign(x) : x < 0 ? -1 : 1,
    });
    herd.push(a);
  }
  if (!h.free) {
    for (let i = 0; i < (h.boss ? 1 : 3); i++) spawn(h.animal, i, true);
    const others = hunts.filter((m) => m.c === h.c && m.id !== h.id);
    for (let i = 0; i < 2; i++) spawn(others[(h.i + i) % others.length].animal, i, false);
  }
  function removeAnimal(a) {
    active.delete(a.genes.seed);
    a.dispose?.();
    scene.remove(a.root,a.shadow);
    a.shadow.geometry.dispose();
    a.shadow.material.dispose();
    a.root.traverse(o=>{
      if (o.geometry?.type === "CylinderGeometry" || o.userData.mark) o.geometry.dispose();
      if (o.userData.mark) o.material.dispose();
    });
    herd.splice(herd.indexOf(a),1);
  }
  function visit() {
    if (t < nextVisit || herd.length >= tuning.maxHerd) return;
    const first=encounter(h);
    for(const spec of new Set([first,...h.species])){
      const record=visitor(wildlife,h.c,spec,effectiveness(h.kit,h.c,spec),active);
      if(record){spawn(spec,0,true,record);save();break}
    }
    nextVisit = t + waitTime(h);
  }
  function notify(msg) {
    $("notice").textContent = msg;
    message = 1.7;
  }
  function end(reason) {
    if (ended) return;
    ended = true;
    if(h.free)save();
    window.onkeydown = window.onkeyup = document.onvisibilitychange = null;
    stop();
    done(reason, kills);
  }
  function aim() {
    let [x, y] = sway(t, h.boss, gun.accuracy);
    camera.rotation.set(pitch + y, yaw + x, 0);
    camera.updateMatrixWorld();
  }
  function fire() {
    if (glass || paused || finish || cool > 0 || reload > 0 || ended) return;
    if (!ammo) {
      load();
      return;
    }
    ammo--;
    cool = 0.51;
    sound(gun.silent ? "quiet" : "fire");
    ray.setFromCamera(zero, camera);
    let nearest, who;
    for (let a of herd) {
      if (a.mode === "down") continue;
      alarm(a, gun.silent);
      let hit = ray
        .intersectObject(a.root, true)
        .find((hit) => hit.object.userData.zone);
      if (hit && (!nearest || hit.distance < nearest.distance)) {
        nearest = hit;
        who = a;
      }
    }
    if (!who) {
      notify("Miss");
      return;
    }
    let a = who,
      z = classify(nearest, a.spec);
    let mark = new T.Mesh(
      new T.SphereGeometry(0.022, 7, 6),
      new T.MeshBasicMaterial({ color: 0x611c17 }),
    );
    mark.position.copy(a.body.worldToLocal(nearest.point.clone()));
    mark.userData.mark=true;
    a.body.add(mark);
    a.hurt = 0.42;
    a.zones.push(z);
    a.hp -=
      gun.power *
      {
        Heart: 1.65,
        Lungs: 1,
        Neck: 0.86,
        Head: 1,
        Horns: 1,
        Abdomen: 0.64,
        Body: 0.41,
      }[z];
    if (!a.target) {
      end("Protected wildlife hit");
      return;
    }
    notify(
      (z === "Horns" ? "Head" : z) +
        " · " +
        ratings[z] +
        "%  /  " +
        (a.hp <= 0 ? "Down" : Math.ceil(a.hp) + " HP"),
    );
    if (a.hp <= 0) {
      a.mode = "down";
      if (h.free) {
        a.expires=t+4;
        const report=harvest(account,h,a,nearest.distance);
        save();
        sound("win");
        $("receipt").textContent=a.spec.name+" · "+describe(a.genes)+" · +"+report.reward+" CR";
        $("receipt").hidden=false;
        notify("Harvest saved");
        message=4;
        return;
      }
      if (a.genes.score < h.minimum) return end("Below minimum trophy score");
      kills.push({zones:a.zones, genes:a.genes, distance:Math.round(nearest.distance)});
      if (kills.length === h.count) finish = 1.24;
    }
  }
  function load() {
    if (!paused && !reload && ammo < gun.mag && !finish) {
      reload = reloadDuration = reloadTime(account, save);
      sound("reload");
    }
  }
  function binoculars() {
    if (paused || finish) return;
    glass = !glass;
    if(!glass)$("collect").hidden=true;
    nextScan = 0;
    el.classList.toggle("glassing",glass);
    el.classList.toggle("scoped",!glass && zoom);
    $("binoculars").textContent = glass ? "Exit" : "8×";
    $("inspection").textContent = "";
  }
  function scan() {
    sheds?.scan(camera,glass);
    ray.setFromCamera(zero,camera);
    let nearest = Infinity, target;
    for (const a of herd) {
      if (a.mode === "down") continue;
      const hit = ray.intersectObject(a.root,true)[0];
      if (hit && hit.distance < nearest) {
        target = a;
        nearest = hit.distance;
      }
    }
    $("inspection").textContent = target ?
      inspect(target.spec,target.genes,h.free ? fieldValue(target.spec) : h.pay,account.stock.optics) +
      (!target.target ? " · Protected" : target.genes.score < h.minimum ? " · Below minimum" : " · Eligible")
      : "Center an animal to inspect";
  }
  function scope() {
    if (glass) return;
    if (paused) return;
    zoom = !zoom;
    el.classList.toggle("scoped", zoom);
    $("scope").textContent = zoom ? "1×" : "4×";
  }
  function pause(value) {
    paused = value;
    keys = {};
    reset();
    drag = null;
    $("pausePanel").hidden = !paused;
  }
  function reset() {
    joy = [0, 0];
    $("stick").firstElementChild.style.transform = "";
  }
  for (let [id, fn] of Object.entries({
    fire,
    binoculars,
    scope,
    reload: load,
    pause: () => pause(true),
    resume: () => pause(false),
    quit: () => end("Hunt abandoned"),
  })) {
    $(id).onpointerdown = (e) => {
      e.preventDefault();
      fn();
    };
  }
  let stick = $("stick");
  stick.onpointerdown = (e) => {
    stick.setPointerCapture(e.pointerId);
    stick.onpointermove(e);
  };
  stick.onpointermove = (e) => {
    if (!stick.hasPointerCapture(e.pointerId)) return;
    let b = stick.getBoundingClientRect(),
      x = e.clientX - b.left - b.width / 2,
      y = e.clientY - b.top - b.height / 2,
      d = Math.max(1, Math.hypot(x, y) / (b.width * 0.39));
    x /= d;
    y /= d;
    stick.firstElementChild.style.transform =
      "translate(" + x + "px," + y + "px)";
    let f = Math.hypot(x, y) / (b.width * 0.39) ** 2;
    joy = [x * f, y * f];
  };
  stick.onlostpointercapture = reset;
  let canvas = renderer.domElement;
  canvas.onpointerdown = (e) => {
    canvas.setPointerCapture(e.pointerId);
    drag = [e.clientX, e.clientY];
  };
  canvas.onpointermove = (e) => {
    if (!drag || paused) return;
    let f = (s.sensitivity * camera.fov * 0.01745) / el.clientHeight;
    yaw -= (e.clientX - drag[0]) * f;
    pitch -= (e.clientY - drag[1]) * f;
    drag = [e.clientX, e.clientY];
  };
  canvas.onlostpointercapture = () => (drag = null);
  window.onkeydown = (e) => {
    keys[e.code] = 1;
    if (!e.repeat)
      ({ Space: fire, KeyB: binoculars, KeyR: load, KeyZ: scope, Escape: () => pause(!paused) })[
        e.code
      ]?.();
  };
  window.onkeyup = (e) => delete keys[e.code];
  document.onvisibilitychange = () => {
    if (document.hidden) pause(true);
  };
  function move(a, dt) {
    let p = a.root.position,
      m = a.mode,
      fast = ["charge", "flee"].includes(m),
      walking = fast || m === "walk";
    a.hurt = Math.max(0, a.hurt - dt);
    if (m === "down") {
      a.body.rotation.x = Math.min(1.53, a.body.rotation.x + dt * 2.9);
      a.body.position.y = Math.sin(a.body.rotation.x) * 0.23;
      return;
    }
    if ((a.timer -= dt) < 0 && !fast) {
      a.timer = 2 + Math.random() * 4;
      a.mode = actions[Math.floor(Math.random() * actions.length)];
      if (a.mode === "drink" && p.z > -17) a.mode = "graze";
      if (Math.abs(p.x) > 6) a.dir = -Math.sign(p.x);
    }
    let speed = a.spec.speed * (fast ? 0.75 : 0.113) * (a.hurt > 0 ? 0.32 : 1);
    if (m === "charge") {
      let dist = Math.hypot(p.x, p.z);
      a.root.rotation.y = Math.atan2(p.z, -p.x);
      if (dist > 2.6 * a.root.scale.x + 0.74)
        p.multiplyScalar(1 - (speed * dt) / dist);
      else if ((a.attack += dt) > 1.65 && !finish) return "Overrun by wildlife";
    } else if (walking) {
      a.root.rotation.y = a.dir > 0 ? 0 : Math.PI;
      p.x += a.dir * dt * speed;
      if (m === "flee") p.z -= dt * 1.35;
      if (Math.abs(p.x) > 22 && a.target) return "Target escaped";
    }
    a.phase += dt * (walking ? speed * 3 : 1);
    a.legs.forEach(
      (leg, i) =>
        (leg.rotation.z = walking
          ? Math.sin(a.phase + (i === 0 || i === 3 ? 0 : Math.PI)) * 0.53
          : 0),
    );
    let bow =
      a.spec.type === "tall"
        ? -2.47
        : a.spec.type === "croc"
          ? -0.18
          : a.spec.type === "bird"
            ? -2.06
            : -1.92;
    a.neck.rotation.z +=
      ((m === "graze" || m === "drink"
        ? bow
        : m === "alert"
          ? 0.32
          : 0.054 * Math.sin(a.phase)) -
        a.neck.rotation.z) *
      dt *
      4;
    a.body.rotation.z = a.hurt * 0.44;
    a.body.position.y +=
      ((m === "rest"
        ? -0.36
        : walking
          ? 0.047 * Math.abs(Math.sin(a.phase))
          : 0.011 * Math.sin(a.phase)) +
        (a.spec.size < 1.3 ? Math.sin(a.hurt * 7.48) * 0.22 : 0) -
        a.body.position.y) *
      dt *
      11;
    a.shadow.position.set(p.x + 0.16, 0.021, p.z);
    a.shadow.scale.set(a.root.scale.x * 0.97, a.root.scale.x * 0.42, 1);
    a.shadow.rotation.z = a.root.rotation.y;
  }
  function loop(now) {
    if (ended) return;
    frame = requestAnimationFrame(loop);
    let dt = Math.min(0.08, (now - last) / 1000);
    last = now;
    if (paused || innerWidth < innerHeight) return;
    if (camera.aspect !== el.clientWidth / el.clientHeight) resize();
    t += dt;
    animate(t);
    if (finish) {
      finish -= dt;
      if (finish <= 0) return end("");
    } else if ((left -= dt) <= 0) return end("Time expired");
    if (Math.floor(t / 5) !== Math.floor((t - dt) / 5)) sound("bird");
    if (
      Math.floor(t * 3) !== Math.floor((t - dt) * 3) &&
      herd.some((a) => ["walk", "charge", "flee"].includes(a.mode))
    )
      sound("step");
    if (h.free) {
      if(wildlife.seconds%monthSeconds+dt>=monthSeconds){
        advance(wildlife,dt,species,active,(c,spec)=>c===h.c?effectiveness(h.kit,c,spec):0);
        sheds?.sync();
        save();
      }else wildlife.seconds+=dt;
      visit();
    }
    for (let i=herd.length-1;i>=0;i--) {
      const a=herd[i];
      if (h.free && t>a.expires) {
        if (a.mode==="down") { removeAnimal(a); continue; }
        a.mode="flee";
      }
      let reason = move(a, dt);
      if (h.free && reason) {
        removeAnimal(a);
        if (reason==="Overrun by wildlife") notify("Forced back into cover");
        continue;
      }
      if (reason === "Target escaped") {
        a.target = false;
        a.root.visible = false;
        a.mode = "down";
        if (!finish && herd.filter(x=>x.target && x.mode!=="down" && x.genes.score>=h.minimum).length < h.count-kills.length)
          return end(reason);
      } else if (reason) return end(reason);
    }
    let f = dt * s.sensitivity * (glass ? .13 : zoom ? 0.25 : 1.15);
    yaw = T.MathUtils.clamp(
      yaw -
        f * (joy[0] + ((keys.ArrowRight || 0) - (keys.ArrowLeft || 0)) * 0.42),
      -1.54,
      1.54,
    );
    pitch = T.MathUtils.clamp(
      pitch -
        f * (joy[1] + ((keys.ArrowDown || 0) - (keys.ArrowUp || 0)) * 0.42),
      -1.34,
      1.18,
    );
    camera.fov += ((glass ? 5.5 : zoom ? 11 : 43)-camera.fov)*Math.min(1,dt*13);
    camera.updateProjectionMatrix();
    aim();
    if (glass && t >= nextScan) { scan(); nextScan = t + .16; }
    cool = Math.max(0, cool - dt);
    if (reload) {
      reload = Math.max(0, reload - dt);
      if (!reload) ammo = gun.mag;
    }
    message -= dt;
    if (message<0 && h.free) $("receipt").hidden=true;
    if (message < 0)
      $("notice").textContent = herd.some((a) => a.mode === "charge")
        ? "CHARGING"
        : herd.some((a) => a.target && a.mode === "flee")
          ? "FLEEING"
          : "";
    $("clock").textContent =
      h.free ? account.credits+" CR · M"+(calendar(wildlife).month+1) : kills.length + "/" + h.count + "   •   " + Math.ceil(left) + "s";
    $("ammo").textContent = reload ? "Reloading" : ammo + " / " + gun.mag;
    let focus = herd.find((a) => a.mode !== "down" && a.target);
    if (h.free && equipment("range")) {
      // The HUD tracks the animal closest to the sight line.
      let best = Infinity;
      for (const a of herd) {
        if (a.mode==="down") continue;
        const angle=Math.abs(Math.atan2(-a.root.position.x,-a.root.position.z)-yaw);
        if (angle<best) {best=angle; focus=a;}
      }
    }
    if (!focus) { $("bearing").textContent=""; $("distance").textContent=""; }
    if (focus) {
      $("distance").textContent =
        h.free && !equipment("range") ? "" :
        Math.round(focus.root.position.distanceTo(camera.position)*(equipment("range")?.tier===2?10:1))/
        (equipment("range")?.tier===2?10:1)+" m";
      let v = focus.root.position.clone();
      v.y = focus.root.scale.x * 0.88;
      v.project(camera);
      $("bearing").textContent =
        Math.abs(v.x) > 0.94 || v.z > 1
          ? v.x < 0
            ? "◀"
            : "▶"
          : Math.abs(v.y) > 1
            ? v.y < 0
              ? "▼"
              : "▲"
            : "";
    }
    renderer.clear();
    renderer.render(scene, camera);
    if (!glass && (!zoom || reload)) {
      let k = Math.sin((reload / reloadDuration) * Math.PI),
        kick = cool ** 5 * 24;
      eye.aspect = camera.aspect;
      eye.updateProjectionMatrix();
      weapon.rotation.set(
        -0.08 - k * 0.6,
        1.23 - k * 0.59,
        0.074 + kick * 0.12,
      );
      weapon.position.set(0.62, -0.72 - k * 0.18, -2.27 + kick * 0.21);
      renderer.clearDepth();
      renderer.render(hands, eye);
    }
  }
  loop(last);
  if (h.free) {
    if (!deploy(account,h)) return end("Invalid setup");
    save();
    notify("Watch the tree line");
  }
}

import {anatomy} from "./anatomy.js";
import { randomStream } from "./genetics.js";
import * as T from "../vendor/three.module.min.js";
const sphere = new T.SphereGeometry(1, 16, 12),
  box = new T.BoxGeometry();
export function group(parent, x = 0, y = 0, z = 0) {
  let o = new T.Group();
  o.position.set(x, y, z);
  parent.add(o);
  return o;
}
const library = new Map();
function material(color) {
  if (typeof color !== "string") return color;
  if (!library.has(color))
    library.set(
      color,
      new T.MeshStandardMaterial({
        color,
        metalness: color === "#343638" ? 0.78 : 0,
        roughness: 0.56,
      }),
    );
  return library.get(color);
}
function mesh(p, geo, c, x, y, z, zone = "Body") {
  let o = new T.Mesh(geo, material(c));
  o.position.set(x, y, z);
  o.userData.zone = zone;
  p.add(o);
  return o;
}
export function oval(p, c, x, y, z, w, h, d, zone) {
  let o = mesh(p, sphere, c, x, y, z, zone);
  o.scale.set(w, h, d);
  return o;
}
function block(p, c, x, y, z, w, h, d) {
  let o = mesh(p, box, c, x, y, z);
  o.scale.set(w, h, d);
  return o;
}
export function rod(p, c, a, b, r, end = r, zone) {
  let u = new T.Vector3(...a),
    v = new T.Vector3(...b),
    mid = u.clone().lerp(v, 0.5);
  let o = mesh(
    p,
    new T.CylinderGeometry(end, r, u.distanceTo(v), 12),
    c,
    ...mid.toArray(),
    zone,
  );
  o.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), v.sub(u).normalize());
  return o;
}
const coats=new Map();
function coat(name, color, genes) {
  const key = genes ? name + genes.coat + genes.shade + (genes.version===2?"v2"+(genes.month<3?"winter":"")+(genes.age<1?"young":""):"") : name;
  if(coats.has(key)){
    const cached=coats.get(key);
    coats.delete(key);
    coats.set(key,cached);
    return cached;
  }
  const variant = genes?.coat;
  color = {Albino:"#fff5ed", Leucistic:"#ece8cf", Melanistic:"#1e1c1c", Pale:"#d8bc94"}[variant] || color;
  let canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 256;
  let ctx = canvas.getContext("2d");
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, 512, 256);
  const r = randomStream(key);
  for (let i = 0; i < (name.startsWith("wood") ? 5500 : genes?.version===2?10500:40000); i++) {
    ctx.fillStyle = r() < 0.5 ? "#ffffff16" : "#180b0020";
    ctx.fillRect(
      r() * 512,
      r() * 256,
      name.startsWith("wood") ? r() * 102 : 3,
      1,
    );
  }
  if (["Zebra", "Okapi", "Kudu", "Bongo", "Wildebeest"].includes(name)) {
    ctx.fillStyle = ["Zebra", "Wildebeest"].includes(name)
      ? "#271c16"
      : "#fff0cf";
    for (let i = 0; i < 512; i += name === "Zebra" ? 17 : 33) {
      let w = name === "Zebra" ? 10 : 4;
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.bezierCurveTo(i + 40, 130, i - 34, 130, i, 246);
      ctx.bezierCurveTo(i - 28 + w, 130, i + 40 + w, 130, i + w, 0);
      ctx.fill();
    }
  }
  if (["Leopard", "Cheetah", "Giraffe"].includes(name))
    for (let i = 0; i < 200; i++) {
      let x = r() * 512,
        y = r() * 256;
      ctx.fillStyle = name === "Giraffe" ? "#834723" : "#28190f";
      ctx.beginPath();
      ctx.arc(x, y, name === "Giraffe" ? 13 : 5, 0, 7);
      ctx.fill();
      if (name === "Leopard") {
        ctx.fillStyle = color;
        ctx.fillRect(x - 2, y - 2, 5, 5);
      }
    }
  if (variant === "Piebald") {
    ctx.fillStyle = "#f6eddb";
    for (let i=0;i<16;i++) {
      ctx.beginPath();
      ctx.ellipse(r()*512,r()*256,30+r()*40,20+r()*22,r()*3,0,7);
      ctx.fill();
    }
  }
  if (variant === "Albino" || variant === "Leucistic") {
    ctx.fillStyle = color+"dc";
    ctx.fillRect(0,0,512,256);
  }
  if(genes?.version===2){
    if(["Whitetail","Mule","Elk","Moose","Impala","Gazelle","Springbok"].includes(name)){
      ctx.fillStyle=variant==="Melanistic"?"#0008":"#ffe9b3bb";
      for(const edge of [0,256]){
        ctx.beginPath();ctx.ellipse(211,edge,205,29,0,0,Math.PI*2);ctx.fill();
      }
      if(["Whitetail","Mule","Elk"].includes(name)){
        ctx.beginPath();ctx.ellipse(50,126,38,65,0,0,Math.PI*2);ctx.fill();
        if(genes.age<1)for(let i=0;i<76;i++){
          ctx.beginPath();ctx.ellipse(58+r()*305,63+r()*125,5,3,0,0,Math.PI*2);ctx.fill();
        }
      }
    }
    if(name.endsWith(" gold")){
      // A pale, broken shoulder blaze distinguishes the authored legends.
      ctx.fillStyle="#e0c6998c";
      for(const y of [82,174])for(let i=0;i<3;i++){
        ctx.beginPath();ctx.ellipse(356+i*12,y,3,26-i*4,y<128?.43:-.43,0,Math.PI*2);ctx.fill();
      }
    }
    for(let i=0;i<6200;i++){
      const x=r()*512,y=r()*256;
      ctx.strokeStyle=i%2?"#fce5bb28":"#2e140b30";
      ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-3-6*r(),y+(y-128)*.023);ctx.stroke();
    }
  }
  let map = new T.CanvasTexture(canvas);
  if (name.startsWith("wood")) {
    map.wrapS = map.wrapT = T.RepeatWrapping;
    map.repeat.set(0.42, 2.2);
  }
  let mat = new T.MeshStandardMaterial({ map,vertexColors:genes?.version===2,roughness:genes?.version===2?.91:1 });
  if (genes) mat.color.setScalar((.72 + genes.shade*.07)*(genes.version===2 && genes.month<3?1.16:1));
  if(coats.size>=20){
    const oldest=coats.keys().next().value;
    const old=coats.get(oldest);
    old.map.dispose();
    old.dispose();
    coats.delete(oldest);
  }
  coats.set(key,mat);
  return mat;
}
export function animal(scene, s, boss, genes) {
  let root = group(scene),
    body = group(root),
    t = s.type,
    cat = ["cat", "mane"].includes(t),
    heavy = ["hippo", "elephant", "bull", "rhino", "pig"].includes(t),
    croc = t === "croc",
    bird = t === "bird";
  let dark = "#261e19",
    ivory = "#ebd8af",
    skin = coat(
      s.name + (boss ? " gold" : ""),
      boss
        ? {
            Lion: "#743417",
            Buffalo: "#272324",
            Hippo: "#533836",
            Rhino: "#dad1bb",
            Leopard: "#231f1d",
            Elephant: "#58433f",
          }[s.name]
        : s.color,
      genes,
    );
  if(genes.version===2){
    scene.remove(root);
    return anatomy(scene,s,boss,genes,skin,oval);
  }
  let y = croc ? 0.26 : cat ? 0.72 : 0.88,
    h = croc ? 0.16 : heavy ? 0.43 : cat ? 0.23 : 0.3,
    w = croc ? 1 : bird ? 0.44 : 0.73;
  let torso = oval(
    body,
    skin,
    0,
    y,
    0,
    w,
    h,
    h * 0.85,
    "Torso",
  );
  let neck = group(body, w * 0.68, y + h * 0.32);
  let length =
    t === "tall"
      ? 1.45
      : bird
        ? 1.1
        : s.name === "Okapi"
          ? 0.73
          : heavy || cat || croc
            ? 0.12
            : 0.49;
  let dx = bird ? 0.12 : 0.29,
    r = heavy ? 0.25 : cat ? 0.16 : croc ? 0.1 : bird ? 0.074 : 0.145;
  rod(neck, skin, [0, 0, 0], [dx, length, 0], r * 1.35, r * 0.7, "Neck");
  let head = group(neck, dx, length, 0);
  if (t === "mane")
    oval(neck, genes.maneColor, 0.14, 0.11, 0, 0.29, 0.34, 0.32, "Neck").scale.multiplyScalar(genes.mane);
  oval(head, skin, 0, 0, 0, r * 1.13, r, r, "Head");
  let nose = croc ? 0.58 : cat || bird ? r : 1.45 * r;
  oval(
    head,
    cat ? ivory : skin,
    nose * 0.66,
    -r * 0.47,
    0,
    nose * 0.83,
    r * 0.61,
    r * 0.71,
    "Head",
  );
  oval(
    head,
    dark,
    nose * 1.38,
    -r * 0.46,
    0,
    r * 0.23,
    r * 0.32,
    r * 0.58,
    "Head",
  );
  if (t === "rhino")
    rod(head, ivory, [0.33, -0.03, 0], [0.33+.08*genes.curve, 0.32*genes.scale, 0], 0.09, 0.004, "Head");
  if (t === "elephant") {
    rod(head, skin, [0.4, -0.08, 0], [0.51, -0.71, 0], 0.11, 0.055, "Head");
    rod(head, skin, [0.51, -0.71, 0], [0.68, -0.79, 0], 0.055, 0.043, "Head");
  }
  let legs = [];
  for (let side of [-1, 1]) {
    let z = r * side;
    oval(head, dark, r * 0.58, r * 0.21, z * 0.85, 0.023, 0.024, 0.018, "Head");
    if (!croc && !bird)
      oval(
        head,
        skin,
        -0.06,
        r * 0.72,
        z,
        t === "elephant" ? 0.16 : 0.048,
        t === "elephant" ? 0.29 : cat ? 0.061 : 0.111,
        t === "elephant" ? 0.2 : 0.045,
        "Head",
      ).rotation.x = side * 0.82;
    if (["pig", "elephant","hippo"].includes(t))
      rod(
        head,
        ivory,
        [0.18, -0.17, z * 0.59],
        [.18+(t === "elephant" ? .59 : .24)*genes.scale, -.17+(t === "elephant" ? .09 : .21)*genes.curve, z],
        0.04,
        0.002,
        "Head",
      );
    if (s.horn && t !== "rhino") {
      let points =
        t === "bull"
          ? [
              [0, 0.17, z * 0.55],
              [0, 0.09, z * 1.8],
              [0.08, 0.26, z * 2],
              [0.12, 0.37, z * 1.7],
            ]
          : [
              [0, 0.11, z * 0.52],
              [-0.14, 0.34, z * 1.29],
              [t === "twist" ? -0.07 : -0.18, 0.5, z * 1.54],
              [
                t === "spear" ? -0.48 : t === "lyre" ? 0.01 : -0.25,
                t === "spike" ? 0.58 : 0.78,
                z * 1.34,
              ],
            ];
      if (t === "tall")
        points = [
          [0, 0.1, z * 0.6],
          [0, 0.26, z * 0.8],
        ];
      for (const point of points.slice(1)) {
        point[0] *= genes.curve;
        point[1] = points[0][1]+(point[1]-points[0][1])*genes.scale*(side>0?genes.symmetry:1);
        point[2] *= genes.curve;
      }
      for (let i = 1; i < points.length; i++)
        rod(
          head,
          dark,
          points[i - 1],
          points[i],
          0.059 / i,
          i === points.length - 1 ? 0.003 : 0.059 / (i + 1),
          "Head",
        );
    }
    for (let front of bird ? [0] : [-1, 1]) {
      let leg = group(body, w * 0.64 * front, y, side * h * 0.52);
      legs.push(leg);
      let b = heavy ? 0.13 : cat ? 0.069 : 0.059,
        knee = front < 0 ? -0.1 : 0.03;
      oval(leg, skin, 0, -h * 0.32, 0, b * 1.48, h * 0.93, b * 1.22);
      rod(leg, skin, [0, -h * 0.44, 0], [knee, -y * 0.65, 0], b, b * 0.62);
      rod(
        leg,
        skin,
        [knee, -y * 0.65, 0],
        [0, -y + 0.04, 0],
        b * 0.62,
        b * 0.47,
      );
      oval(leg, dark, 0.02, -y + 0.04, 0, b * 0.79, 0.048, b * 0.68);
    }
  }
  if (!bird) {
    rod(
      body,
      skin,
      [-w * 0.83, y + 0.06, 0],
      [-w * (croc ? 2.56 : cat ? 1.95 : 1.18), croc ? 0.05 : y - 0.39, 0],
      croc ? 0.14 : 0.047,
      0.012,
    );
  }
  root.scale.setScalar(s.size * genes.size * (boss ? 1.19 : 1));
  return { root, body, legs, neck, torso };
}
export function rifle(scene, g, silent) {
  let root = group(scene),
    metal = "#343638",
    black = "#17191a",
    gold = "#c08e43",
    wood = coat(
      "wood" + g,
      ["#804126", "#aa6635", "#592e19", "#323837", "#69301d","#954c25","#657c62","#552615","#803c25"][g]??"#675a46",
    );
  let stock = new T.Shape();
  stock.moveTo(-1.58, 0.01);
  for (let [x, y] of [
    [-1.04, 0.02],
    [-0.84, -0.073],
    [-0.6, 0.04],
    [0.84, 0.04],
    [0.77, -0.086],
    [-0.59, -0.126],
    [-0.77, -0.32],
    [-0.91, -0.29],
    [-0.86, -0.17],
    [-1.58, -0.36],
  ])
    stock.lineTo(x, y);
  mesh(
    root,
    new T.ExtrudeGeometry(stock, {
      depth: 0.12,
      bevelThickness: 0.026,
      bevelSize: 0.021,
      bevelSegments: 4,
    }),
    wood,
    0,
    0,
    -0.06,
  );
  block(root, black, -1.61, -0.17, 0, 0.05, 0.41, 0.17);
  const tube = (x, X, y, r, c = metal, R = r) =>
    rod(root, c, [x, y, 0], [X, y, 0], r, R);
  tube(-0.68, 1.57, 0.1, 0.066, metal, 0.033 + g * 0.003);
  tube(-0.71, 0.18, 0.1, 0.089);
  if (silent) tube(1.51, 1.96, 0.1, 0.077, black);
  block(root, metal, -0.16, -0.13, 0, 0.23, 0.18, 0.136);
  for (let x of [-0.51, -0.04]) {
    block(root, black, x, 0.227, 0, 0.071, 0.16, 0.1);
    tube(x - 0.04, x + 0.04, 0.34, 0.091, g === 4 ? gold : metal);
  }
  tube(-0.91, 0.22, 0.34, 0.073, black);
  tube(-0.93, -0.64, 0.34, 0.11);
  tube(0.12, 0.33, 0.34, 0.074, black, 0.136);
  tube(0.33, 0.47, 0.34, 0.136);
  for (let x of [-0.91, 0.44])
    tube(x, x + 0.016, 0.34, x < 0 ? 0.113 : 0.138, gold);
  tube(-0.94, -0.93, 0.34, 0.09, "#275060");
  rod(root, metal, [-0.28, 0.34, 0], [-0.28, 0.48, 0], 0.068);
  rod(root, metal, [-0.56, 0.1, 0.06], [-0.56, -0.01, 0.2], 0.017);
  oval(root, black, -0.56, -0.01, 0.2, 0.044, 0.044, 0.044);
  let guard = mesh(
    root,
    new T.TorusGeometry(0.102, 0.012, 8, 26),
    metal,
    -0.54,
    -0.128,
    0,
  );
  guard.scale.x = 1.35;
  rod(root, black, [-0.55, -0.11, 0], [-0.52, -0.19, 0], 0.015);
  return root;
}

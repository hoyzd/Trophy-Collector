// Inspection surface. Sweep implicit tapered segments in cm,
// union each branch once, then extract one indexed surface per side.
// No part of this sampled volume is serialized in animal or trophy data.
import * as T from "../vendor/three.module.min.js";
import { formation, boneRadius } from "./trophy.js";
import {stampRenderedCrown,workerCrownPaths} from "./v4RenderedCrown.js";

export function skin(parts, velvet, high, mule, shade) {
  const bounds = new T.Box3();
  for (const p of parts)
    for (const v of p.path) bounds.expandByPoint(new T.Vector3(...v));
  const pad = 2 + Math.max(...parts.map((p) => p.radius * (p.palm ? 4 : 1.6)));
  bounds.expandByScalar(pad);
  const size = bounds.getSize(new T.Vector3());
  const step = Math.max(
    0.235,
    Math.max(size.x, size.y, size.z) / (high ? 205 : 115),
    Math.cbrt((size.x * size.y * size.z) / (high ? 3300000 : 385000)),
  );
  const [nx, ny, nz] = size.divideScalar(step).ceil().addScalar(1).toArray();
  const n = nx * ny * nz,
    slab = nx * ny;
  const field = new Float32Array(n).fill(8),
    sweep = new Float32Array(n).fill(8);
  const closest = new Uint16Array(n),
    segment = new Uint16Array(n);
  const all = [null],
    cells = [],
    origin = bounds.min;
  for (const p of parts) {
    const path = p.path.map((v) =>
      new T.Vector3(...v).sub(origin).divideScalar(step),
    );
    const last = path.length - 1;
    // Paired mule forks crowd each other. Preserve the scored beam base
    // and all centerlines but taper sooner above the pedicle.
    function radius(t) {
      const width = mule ? (p.kind === "Beam" ?
        1 - .28 * T.MathUtils.smoothstep(t,.04,.47) : .69) : 1;
      return Math.max(step * .77, boneRadius(p,t) * width);
    }
    let u = new T.Vector3(1, 0, 0);
    for (let k = 0; k < last; k++) {
      const a = path[k],
        b = path[k + 1],
        delta = b.clone().sub(a),
        q = 1 / delta.lengthSq();
      const axis = delta.clone().normalize();
      const v = axis.clone().cross(u).normalize();
      u = v.clone().cross(axis).normalize();
      // Keep the end cap connected to the final cell, even at grazing angles.
      const R = radius(k / last),
        dr = radius((k + 1) / last) - R;
      const wide = p.palm ? 1 + 2 * Math.sin((Math.PI * k) / last) ** 2 : 1;
      const m = ((R + Math.max(0, dr)) * wide + 1.6) / step;
      const sid = all.push({ a, delta, q, u, v, p, k, last }) - 1;
      const x0 = Math.max(0, Math.floor(Math.min(a.x, b.x) - m)),
        x1 = Math.min(nx - 1, Math.ceil(Math.max(a.x, b.x) + m));
      const y0 = Math.max(0, Math.floor(Math.min(a.y, b.y) - m)),
        y1 = Math.min(ny - 1, Math.ceil(Math.max(a.y, b.y) + m));
      const z0 = Math.max(0, Math.floor(Math.min(a.z, b.z) - m)),
        z1 = Math.min(nz - 1, Math.ceil(Math.max(a.z, b.z) + m));
      for (let z = z0; z <= z1; z++)
        for (let y = y0; y <= y1; y++) {
          let j = slab * z + nx * y + x0;
          const dy = y - a.y,
            dz = z - a.z,
            partial = dy * delta.y + dz * delta.z;
          for (let x = x0; x <= x1; x++, j++) {
            const dx = x - a.x;
            const f = Math.min(1, Math.max(0, (dx * delta.x + partial) * q));
            const dist =
              step *
                Math.sqrt(
                  (dx - f * delta.x) ** 2 +
                    ((dy - f * delta.y) / wide) ** 2 +
                    (dz - f * delta.z) ** 2,
                ) -
              (R + dr * f);
            if (dist < sweep[j]) {
              if (sweep[j] === 8) cells.push(j);
              sweep[j] = dist;
              segment[j] = sid;
            }
          }
        }
    }
    for (const i of cells) {
      const a = field[i],
        b = sweep[i];
      const smooth = p.radius * (mule ? .44 : .84);
      const h = Math.max(0, smooth - Math.abs(a - b));
      field[i] = Math.min(a, b) - (0.25 * h * h) / smooth;
      if (b < a) closest[i] = segment[i];
      sweep[i] = 8;
    }
    cells.length = 0;
  }
  const vert = [],
    colors = [],
    index = [],
    lookup = new Int32Array(n).fill(-1);
  const strides = [1, nx, slab],
    corners = [0, 1, nx, nx + 1, slab, slab + 1, slab + nx, slab + nx + 1];
  const edges = [];
  for (let i = 0; i < 8; i++)
    for (let a = 0; a < 3; a++)
      if (!(i & (1 << a))) edges.push([i, i + (1 << a)]);
  const pale = new T.Color(velvet ? 0x836448 : 0xe9daba),
    dark = new T.Color(velvet ? 0x473529 : 0x614028);
  if(shade!==undefined && !velvet){
    dark.lerp(new T.Color(0xa88762),shade*.17);
    pale.lerp(new T.Color(0xfff7e0),shade*.12);
  }
  function cell(i) {
    if (lookup[i] !== -1) return lookup[i];
    const start = new T.Vector3(
      i % nx,
      Math.floor(i / nx) % ny,
      Math.floor(i / slab),
    );
    let x = 0,
      y = 0,
      z = 0,
      m = 0,
      near = i;
    for (const [a, b] of edges) {
      const j = i + corners[a],
        k = i + corners[b],
        va = field[j],
        vb = field[k];
      if (va < 0 === vb < 0) continue;
      near = va < 0 ? j : k;
      const t = va / (va - vb);
      x += (a & 1) + (b - a === 1 ? t : 0);
      y += ((a >> 1) & 1) + (b - a === 2 ? t : 0);
      z += (a >> 2) + (b - a === 4 ? t : 0);
      m++;
    }
    const pos = start.add(new T.Vector3(x / m, y / m, z / m));
    const { a, delta, q, u, v, p, k, last } = all[closest[near]];
    const rad = pos.clone().sub(a);
    const f = Math.min(1, Math.max(0, delta.dot(rad) * q));
    rad.addScaledVector(delta, -f).normalize();
    const t = (k + f) / last,
      beam = p.kind === "Beam";
    const angle = Math.atan2(v.dot(rad), u.dot(rad));
    const swirl =
      angle +
      0.083 * Math.sin(angle * 3 + t * 7) +
      0.047 * Math.sin(angle * 5 - t * 11) +
      t * 0.37;
    const channel =
      (Math.sin(swirl * 14) +
        0.49 * Math.sin(swirl * 27 + 0.2 * t) +
        0.34 * Math.sin(7 * angle + 3 * t)) *
      (1 - t);
    const rose = beam ? Math.exp(-(((t - 0.038) / 0.036) ** 2)) : 0;
    const pearl = rose * Math.cos(19 * angle + t * 42) * Math.sin(116 * t);
    const tip = T.MathUtils.smoothstep(t, beam ? 0.68 : 0.38, 1);
    const grain = 0.045 * Math.sin(135 * angle + 221 * t);
    const foot = beam
      ? 0
      : Math.max(0, Math.min(1, (p.path[0][1] - parts[0].path[0][1]) / 23));
    const base = beam ? 0.075 + 0.49 * t : 0.11 + 0.38 * foot;
    const bright = base + 0.5 * tip + 0.063 * channel + grain + 0.22 * pearl;
    const color = dark.clone().lerp(pale, T.MathUtils.clamp(bright, 0, 1));
    const bumps =
      (velvet ? 0.3 : 1) *
      (0.037 * channel +
        0.18 * pearl +
        0.032 * Math.sin(7 * angle + 12 * t) * (1 - t));
    pos.multiplyScalar(step).add(origin).addScaledVector(rad, bumps);
    colors.push(color.r, color.g, color.b);
    vert.push(pos.x, pos.y, pos.z);
    return (lookup[i] = vert.length / 3 - 1);
  }
  for (let z = 1; z < nz - 1; z++)
    for (let y = 1; y < ny - 1; y++)
      for (let x = 1, i = z * slab + y * nx + 1; x < nx - 1; x++, i++) {
        if (field[i] > 2 * step) continue;
        for (let d = 0; d < 3; d++) {
          if (field[i] < 0 === field[i + strides[d]] < 0) continue;
          const j = strides[(d + 1) % 3],
            k = strides[(d + 2) % 3];
          const a = cell(i),
            b = cell(i - j),
            c = cell(i - j - k),
            e = cell(i - k);
          if (field[i] < 0) index.push(a, b, c, a, c, e);
          else index.push(a, c, b, a, e, c);
        }
      }
  const geo = new T.BufferGeometry();
  const sum = new Float32Array(colors.length),
    degree = new Uint16Array(colors.length / 3);
  for (let j = 0; j < index.length; j++) {
    const a = index[j],
      b = index[j % 3 === 2 ? j - 2 : j + 1];
    degree[a]++;
    for (let k = 0; k < 3; k++) sum[3 * a + k] += colors[3 * b + k];
  }
  for (let i = 0; i < colors.length; i++)
    colors[i] = 0.45 * colors[i] + (0.55 * sum[i]) / degree[Math.floor(i / 3)];
  geo.setAttribute("position", new T.Float32BufferAttribute(vert, 3));
  geo.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
  geo.setIndex(index);
  geo.computeVertexNormals();
  return geo;
}
function transferredGeometry(buffers){
  const geo=new T.BufferGeometry();
  for(const name of ["position","normal","color"])
    geo.setAttribute(name,new T.BufferAttribute(buffers[name],3));
  geo.setIndex(new T.BufferAttribute(buffers.index,1));
  return geo;
}
export function fusedCrown(parent, spec, g, sideOnly, high = false, surfaces) {
  const root = new T.Group();
  root.scale.setScalar(0.01 / g.unit);
  parent.add(root);
  const workerPaths=workerCrownPaths(surfaces,spec,g,sideOnly);
  // Never combine a stale or partial surface with a fresh set of focus markers.
  if(surfaces && !workerPaths)surfaces=undefined;
  const paths = workerPaths??formation(spec, g, sideOnly);
  // Invisible point clouds supply exact per-segment framing in the real viewer.
  const marker = new T.PointsMaterial({ visible: false });
  for (const p of paths) {
    const points = new T.Points(
      new T.BufferGeometry().setFromPoints(
        p.path.map((v) => new T.Vector3(...v)),
      ),
      marker,
    );
    points.raycast = () => {};
    root.add(points);
  }
  for (const side of [-1, 1]) {
    const parts = paths.filter((p) => p.side === side);
    if (!parts.length) continue;
    const velvet = g.stage === "Velvet";
    const geo = surfaces?.[side] ? transferredGeometry(surfaces[side]) : skin(parts, velvet, high, spec.name === "Mule",g.farmRack?g.shade:undefined);
    const mesh = new T.Mesh(
      geo,
      new T.MeshStandardMaterial({
        vertexColors: true,
        roughness: velvet ? 0.98 : 0.71,
      }),
    );
    root.add(mesh);
  }
  stampRenderedCrown(root,spec,g,paths,{source:workerPaths?"fused-worker":"fused-sync",sideOnly});
  return root;
}

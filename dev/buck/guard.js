import * as T from "../../vendor/three.module.min.js";
import { randomStream } from "../../src/dna.js";

// One skinned draw for short, tapered guard hairs at the edges of longer
// fur. The roots sample the actual shaped surface and its painted UVs.
// Use the same rig and pigment shader, without alpha sorting or physics.
export function guardCoat(body, g) {
  const geometry = body.geometry,
    { position, normal, uv, skinIndex, skinWeight } = geometry.attributes;
  const index = geometry.index.array;
  const rand = randomStream(g.seed + "/guard");
  // Write into bounded GPU-ready buffers. 54k vertices fit Uint16 indices.
  const capacity = 18000 * 3;
  const out = new T.BufferGeometry(),
    points = new Float32Array(capacity * 3),
    normals = new Float32Array(capacity * 3),
    tex = new Float32Array(capacity * 2),
    bones = new Uint16Array(capacity * 4),
    weights = new Float32Array(capacity * 4),
    faces = new Uint16Array(capacity * 2);
  let used = 0;
  const a = new T.Vector3(),
    b = new T.Vector3(),
    c = new T.Vector3(),
    root = new T.Vector3(),
    n = new T.Vector3();
  const growth = new T.Vector3(),
    width = new T.Vector3(),
    tuft = new T.Vector3();
  const winter = g.month < 3 || g.month === 11;
  const sample = (attr, ids, bary, k) =>
    ids.reduce((s, id, j) => s + attr.getComponent(id, k) * bary[j], 0);
  for (let j = 0; j < index.length; j += 3) {
    const ids = [index[j], index[j + 1], index[j + 2]];
    a.fromBufferAttribute(position, ids[0]);
    const { x, y, z } = a;
    if (y < 0.47 || x > 0.755) continue;
    const ear = y > 1.28 && Math.abs(z) > 0.087;
    const tail = x < -0.513 && y > 0.87;
    const bib = x > 0.382 && y > 0.69 && y < 1.166;
    const crest = !tail && !bib && y > 0.925 && x < 0.445;
    const belly = y < 0.652 && Math.abs(x) < 0.25;
    if (!(ear || tail || bib || crest || belly)) continue;
    b.fromBufferAttribute(position, ids[1]);
    c.fromBufferAttribute(position, ids[2]);
    const area =
      tuft.subVectors(b, a).cross(width.subVectors(c, a)).length() * 0.5;
    const count = Math.floor(
      rand() + area * (ear ? 47500 : tail ? 30400 : bib ? 16500 : 10800),
    );
    for (let i = 0; i < count && used < capacity; i++) {
      const r = Math.sqrt(rand()),
        t = r * rand(),
        bary = [1 - r, r - t, t];
      root
        .copy(a)
        .multiplyScalar(bary[0])
        .addScaledVector(b, bary[1])
        .addScaledVector(c, bary[2]);
      n.set(
        sample(normal, ids, bary, 0),
        sample(normal, ids, bary, 1),
        sample(normal, ids, bary, 2),
      ).normalize();
      if (
        (crest && n.y < 0.25) ||
        (belly && n.y > -0.38) ||
        (bib && n.x < 0.085)
      )
        continue;
      // Comb back along the topline, down the bib and toward ear tips.
      growth.set(-0.92, -0.28, 0.31 * (rand() - 0.5));
      if (ear) growth.set(-0.48, 0.39, Math.sign(z));
      if (bib) growth.set(-0.37, -1, 0.46 * (rand() - 0.5));
      growth.addScaledVector(n, -growth.dot(n));
      if (growth.lengthSq() < 0.001) continue;
      growth
        .normalize()
        .addScaledVector(n, 0.39 + 0.51 * rand())
        .normalize();
      width
        .crossVectors(growth, n)
        .normalize()
        .addScaledVector(n, rand() - 0.5);
      growth.addScaledVector(width, (rand() - 0.5) * 0.42);
      width.multiplyScalar(0.00042 + rand() * 0.00063);
      const length =
        (winter ? 1.25 : 1) *
        (0.57 + 0.62 * rand()) *
        (ear ? 0.006 : tail ? 0.016 : bib ? 0.009 : 0.007);
      const u = sample(uv, ids, bary, 0),
        v = sample(uv, ids, bary, 1);
      const joints = new Map();
      for (let k = 0; k < 3; k++)
        for (let l = 0; l < 4; l++) {
          const id = skinIndex.getComponent(ids[k], l),
            w = bary[k] * skinWeight.getComponent(ids[k], l);
          if (w > 0) joints.set(id, (joints.get(id) || 0) + w);
        }
      const blend = [...joints].sort((a, b) => b[1] - a[1]).slice(0, 4);
      const sum = blend.reduce((s, p) => s + p[1], 0);
      const start = used;
      for (const side of [-1, 1, 0]) {
        tuft.copy(root).addScaledVector(width, side);
        if (!side) tuft.addScaledVector(growth, length);
        else tuft.addScaledVector(n, -0.0011);
        tuft.toArray(points, 3 * used);
        n.toArray(normals, 3 * used);
        tex[2 * used] = u;
        tex[2 * used + 1] = v;
        for (let k = 0; k < blend.length; k++) {
          bones[4 * used + k] = blend[k][0];
          weights[4 * used + k] = blend[k][1] / sum;
        }
        used++;
      }
      // Same outward normal on both sides keeps the painted fur continuous.
      const i0 = 2 * start;
      faces[i0] = faces[i0 + 5] = start;
      faces[i0 + 1] = faces[i0 + 4] = start + 1;
      faces[i0 + 2] = faces[i0 + 3] = start + 2;
    }
  }
  function attribute(data, size) {
    return new T.BufferAttribute(data.subarray(0, used * size), size);
  }
  out.setAttribute("position", attribute(points, 3));
  out.setAttribute("normal", attribute(normals, 3));
  out.setAttribute("uv", attribute(tex, 2));
  out.setAttribute("skinIndex", attribute(bones, 4));
  out.setAttribute("skinWeight", attribute(weights, 4));
  out.setIndex(new T.BufferAttribute(faces.subarray(0, 2 * used), 1));
  const fur = new T.SkinnedMesh(out, body.material);
  fur.name = "Guard coat";
  fur.frustumCulled = false;
  fur.receiveShadow = true;
  fur.bind(body.skeleton, body.bindMatrix);
  body.parent.add(fur);
  return fur;
}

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
  const out = new T.BufferGeometry(),
    points = [],
    normals = [],
    tex = [],
    bones = [],
    weights = [],
    faces = [];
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
    for (let i = 0; i < count && faces.length < 6 * 18000; i++) {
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
      const start = points.length / 3;
      for (const side of [-1, 1, 0]) {
        tuft.copy(root).addScaledVector(width, side);
        if (!side) tuft.addScaledVector(growth, length);
        else tuft.addScaledVector(n, -0.0011);
        points.push(...tuft);
        normals.push(...n);
        tex.push(u, v);
        for (let k = 0; k < 4; k++) {
          bones.push(blend[k]?.[0] || 0);
          weights.push((blend[k]?.[1] || 0) / sum);
        }
      }
      // Same outward normal on both sides keeps the painted fur continuous.
      faces.push(start, start + 1, start + 2, start + 2, start + 1, start);
    }
  }
  out.setAttribute("position", new T.Float32BufferAttribute(points, 3));
  out.setAttribute("normal", new T.Float32BufferAttribute(normals, 3));
  out.setAttribute("uv", new T.Float32BufferAttribute(tex, 2));
  out.setAttribute("skinIndex", new T.Uint16BufferAttribute(bones, 4));
  out.setAttribute("skinWeight", new T.Float32BufferAttribute(weights, 4));
  out.setIndex(faces);
  const fur = new T.SkinnedMesh(out, body.material);
  fur.name = "Guard coat";
  fur.frustumCulled = false;
  fur.receiveShadow = true;
  fur.bind(body.skeleton, body.bindMatrix);
  body.parent.add(fur);
  return fur;
}

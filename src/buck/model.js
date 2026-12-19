import { guardCoat } from "./guard.js";
import { weather } from "./antler.js";
import { strideRig } from "./stride.js";
import { pelage } from "./coat.js";
import * as T from "../../vendor/three.module.min.js";
import { GLTFLoader } from "./loaders/GLTFLoader.js";
import { fusedCrown } from "../bone.js";
import { profiles } from "../profiles.js";

// Keep one immutable decoded template. Cloning an Object3D alone would
// leave the clone bound to the original bones and share mutable vertices.
let source;
function instance(template) {
  const root = template.clone(),
    clones = new Map();
  function link(a, b) {
    clones.set(a, b);
    a.children.forEach((child, i) => link(child, b.children[i]));
  }
  link(template, root);
  for (const [original, copy] of clones) {
    if (!copy.isSkinnedMesh) continue;
    copy.geometry = original.geometry.clone();
    copy.material = original.material.clone();
    const rig = original.skeleton;
    copy.bind(
      new T.Skeleton(
        rig.bones.map((b) => clones.get(b)),
        rig.boneInverses,
      ),
      original.bindMatrix,
    );
    copy.boundingSphere = new T.Sphere(new T.Vector3(0, 0.75, 0), 1.45);
    copy.userData.zone = "Skin";
  }
  return root;
}
export async function prepare(high = true) {
  source ??= new GLTFLoader()
    .loadAsync(new URL("buck.glb", import.meta.url).href)
    .catch((err) => {
      source = undefined;
      throw err;
    });
  const glb = await source;
  return function create(scene, spec, boss, g) {
    const root = instance(glb.scene),
      bone = (name) => root.getObjectByName(name);
    const head = bone("Skull"),
      neck = bone("Neck"),
      socket = bone("Pedicles");
    scene.add(root);
    root.scale.setScalar(g.unit);
    const meshes = [];
    root.traverse((o) => {
      if (!o.isSkinnedMesh) return;
      meshes.push(o);
      // Conservative skin bounds above include raised feet and dropped neck.
      o.frustumCulled = true;
      o.castShadow = o.receiveShadow = true;
      const mat = o.material;
      mat.side = T.FrontSide;
      mat.map.anisotropy = 8;
      // Shape the socket and the eye together, preserving the painted
      // canthus. Slightly hood the eye toward the nose.
      const geo = o.geometry,
        p = geo.getAttribute("position");
      for (let i = 0; i < p.count; i++) {
        const x = p.getX(i),
          y = p.getY(i),
          z = p.getZ(i);
        const socket = Math.exp(
          -(((x - 0.706) / 0.047) ** 2 + ((y - 1.286) / 0.035) ** 2),
        );
        const taper =
          1 - T.MathUtils.smoothstep(Math.abs(x - 0.707), 0.014, 0.044);
        p.setY(i, y - socket * (0.215 * (y - 1.286) + 0.102 * (x - 0.706)));
        p.setZ(i, z * (1 - 0.021 * socket * taper));
      }
      if (mat.normalMap) {
        pelage(mat, g);
        mat.normalMap.anisotropy = 4;
        mat.normalScale.setScalar(0.61);
        for (let i = 0; i < p.count; i++) {
          const x = p.getX(i),
            y = p.getY(i),
            z = p.getZ(i);
          const core =
            T.MathUtils.smoothstep(y, 0.36, 0.67) *
            (1 - T.MathUtils.smoothstep(y, 0.88, 1.16));
          const bulge = (a, b, w, h) =>
            Math.exp(-(((x - a) / w) ** 2 + ((y - b) / h) ** 2));
          const muscle =
            0.108 * bulge(0.322, 0.742, 0.091, 0.188) -
            0.035 * bulge(0.18, 0.726, 0.05, 0.106) +
            0.089 * bulge(-0.333, 0.735, 0.113, 0.195);
          const muzzle =
            bulge(0.894, 1.192, 0.012, 0.008) *
            T.MathUtils.smoothstep(Math.abs(z), 0.005, 0.024);
          const lid = bulge(0.703, 1.286, 0.026, 0.014);
          const stifle = bulge(-0.274, 0.551, 0.103, 0.096);
          const brow = bulge(0.688, 1.311, 0.052, 0.013);
          const cheek = bulge(0.673, 1.234, 0.05, 0.036);
          const jaw = bulge(0.785, 1.175, 0.065, 0.019);
          const withers = bulge(0.236, 1.007, 0.156, 0.107);
          const neck = bulge(0.495, 1.018, 0.172, 0.146);
          const slender =
            (g.sex === "Female" ? 0.11 : 0) + 0.15 * (1 - g.maturity);
          const ear =
            T.MathUtils.smoothstep(Math.abs(z), 0.089, 0.143) *
            T.MathUtils.smoothstep(y, 1.27, 1.34);
          const split =
            Math.exp(
              -(((Math.abs(z) - (x > 0 ? 0.088 : 0.098)) / 0.0038) ** 2),
            ) *
            (1 - T.MathUtils.smoothstep(y, 0.012, 0.045)) *
            T.MathUtils.smoothstep(
              x,
              x > 0 ? 0.34 : -0.36,
              x > 0 ? 0.38 : -0.31,
            );
          p.setXYZ(
            i,
            x * (1 + core * (g.frame - 1)) +
              0.022 * stifle -
              0.0055 * muzzle -
              0.006 * split -
              0.018 * ear,
            y +
              (y - 0.74) * core * (g.chest - 1) +
              0.019 * withers -
              0.005 * jaw +
              0.008 * split +
              0.016 * ear,
            z *
              (1 +
                muscle +
                core * (g.chest - 1) +
                0.122 * lid -
                0.228 * muzzle +
                0.068 * brow +
                0.04 * cheek +
                (0.092 - slender) * neck -
                0.44 * slender * core +
                0.054 * ear),
          );
        }
        geo.computeVertexNormals();
      } else {
        geo.computeVertexNormals();
        mat.roughness = 0.21;
        // Small sky and key catchlights on the cornea even beneath rack shadows.
        mat.onBeforeCompile = (shader) => {
          shader.fragmentShader = shader.fragmentShader.replace(
            "#include <opaque_fragment>",
            `
     vec3 reflection=reflect(-normalize(vViewPosition),normal);
     float light=max(0.,dot(reflection,normalize(vec3(.32,.54,.77))));
     outgoingLight+=vec3(.037,.051,.062)*smoothstep(.48,1.,reflection.y)
       +vec3(.88,.88,.77)*pow(light,237.)+vec3(.079,.087,.094)*pow(light,42.);
     #include <opaque_fragment>`,
          );
        };
        if (g.coat === "Albino") {
          mat.map = null;
          mat.color.set(0xa96050);
        }
      }
    });
    if (high)
      guardCoat(
        meshes.find((m) => m.material.normalMap),
        g,
      );
    const crownRoot = fusedCrown(socket, spec, g, undefined, high);
    weather(crownRoot, g.stage, high);
    crownRoot.position.set(0.03, -profiles.Whitetail[5] * 0.84, 0);
    crownRoot.traverse((o) => {
      if (o.isMesh) {
        o.castShadow = o.receiveShadow = true;
        o.userData = { zone: "Head", part: "Rack" };
      }
    });
    // Normalized torso frame for the shared directional impact volumes.
    const torso = {
      position: new T.Vector3(-0.025, 0.757, 0),
      scale: new T.Vector3(0.5 * g.frame, 0.238 * g.chest, 0.187 * g.chest),
    };
    const place = strideRig(bone);
    function pose(t, walk = 0, run = 0, limp = 0) {
      place(t, walk, run, limp);
      root.updateMatrixWorld(true);
    }
    pose(0);
    return {
      root,
      torso,
      bone,
      jaw: 0.294,
      head,
      neck,
      crownRoot,
      pose,
      meshes,
      dispose() {
        const resources = new Set();
        root.traverse((o) => {
          if (o.isMesh || o.isPoints) {
            for (const r of [o.skeleton, o.geometry, o.material])
              if (r) resources.add(r);
          }
        });
        for (const r of resources) {
          r.dispose();
        }
      },
    };
  };
}

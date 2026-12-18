import { pelage } from "./coat.js";
import * as T from "../../vendor/three.module.min.js";
import { GLTFLoader } from "./loaders/GLTFLoader.js";
import { fusedCrown } from "../../src/bone.js";
import { profiles } from "../../src/profiles.js";

export async function prepare(high = true) {
  const glb = await new GLTFLoader().loadAsync(
    new URL("buck.glb", import.meta.url).href,
  );
  // Each viewer owns one skeleton and its GPU resources.
  return function create(scene, spec, boss, g) {
    const root = glb.scene,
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
      o.frustumCulled = false;
      o.castShadow = o.receiveShadow = true;
      const mat = o.material;
      mat.side = T.FrontSide;
      mat.map.anisotropy = 8;
      if (mat.normalMap) {
        pelage(mat, g);
        mat.normalMap.anisotropy = 4;
        mat.normalScale.setScalar(0.61);
        const geo = o.geometry,
          p = geo.getAttribute("position");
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
          p.setXYZ(
            i,
            x * (1 + core * (g.frame - 1)) + 0.022 * stifle - 0.004 * muzzle,
            y + (y - 0.74) * core * (g.chest - 1),
            z * (1 + muscle + core * (g.chest - 1) + 0.1 * lid - 0.21 * muzzle),
          );
        }
        geo.computeVertexNormals();
      } else {
        mat.roughness = 0.19;
        // Small sky and key catchlights on the cornea even beneath rack shadows.
        mat.onBeforeCompile = (shader) => {
          shader.fragmentShader = shader.fragmentShader.replace(
            "#include <opaque_fragment>",
            `
     vec3 reflection=reflect(-normalize(vViewPosition),normal);
     float light=max(0.,dot(reflection,normalize(vec3(.32,.54,.77))));
     outgoingLight+=vec3(.09,.13,.15)*smoothstep(.36,1.,reflection.y)
       +vec3(.88,.88,.77)*pow(light,164.)+vec3(.17,.2,.22)*pow(light,24.);
     #include <opaque_fragment>`,
          );
        };
        if (g.coat === "Albino") {
          mat.map.dispose();
          mat.map = null;
          mat.color.set(0xa96050);
        }
      }
    });
    const crownRoot = fusedCrown(socket, spec, g, undefined, high);
    crownRoot.position.set(0.03, -profiles.Whitetail[5] * 0.84, 0);
    crownRoot.traverse((o) => {
      if (o.isMesh) o.castShadow = o.receiveShadow = true;
    });
    function pose(t, walk = 0) {
      neck.rotation.y = 0.14 * Math.sin(t * 1.8);
      neck.rotation.z = -0.065 + 0.06 * Math.sin(1.45 * t);
      head.rotation.y = 0.19 * Math.sin(t * 1.8);
      head.rotation.z = 0.048 * Math.cos(t * 1.45);
      bone("Tail").rotation.z = 1.24;
      bone("Tail").rotation.y = 0.27 * Math.sin(t * 2);
      for (const [i, side] of ["Left", "Right"].entries()) {
        bone("Ear" + side).rotation.x =
          (i ? -1 : 1) * (-0.235 + 0.14 * Math.sin(3 * t + i));
        for (const leg of ["Front", "Rear"]) {
          const n =
            t * 5 + i * Math.PI + (leg === "Front" ? 0 : Math.PI * 0.59);
          const a =
              (1 - walk) * (i ? 1 : -1) * (leg === "Front" ? 0.095 : -0.116) +
              0.28 * walk * Math.cos(n),
            b =
              (leg === "Front" ? -1 : 1) *
              0.58 *
              walk *
              Math.max(0, Math.sin(n));
          bone(leg + "Upper" + side).rotation.z = a - b * 0.39;
          bone(leg + "Lower" + side).rotation.z = b;
          bone(leg + "Foot" + side).rotation.z = -a - b * 0.79;
        }
      }
      root.position.y = -0.0034 * g.unit;
      root.updateMatrixWorld(true);
    }
    pose(0);
    return {
      root,
      head,
      neck,
      crownRoot,
      pose,
      meshes,
      dispose() {
        const resources = new Set();
        root.traverse((o) => {
          if (o.isMesh || o.isPoints) {
            for (const r of [
              o.skeleton,
              o.geometry,
              o.material,
              o.material.map,
              o.material.normalMap,
            ])
              if (r) resources.add(r);
          }
        });
        for (const r of resources) {
          r.dispose();
          r.image?.close?.();
        }
      },
    };
  };
}

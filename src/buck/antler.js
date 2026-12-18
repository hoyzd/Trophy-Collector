// Surface treatment for the skinned proof only. The indexed triangles,
// attachment and centre lines are exactly those of the measured rack.
import { noise } from "./coat.js";

// Smooth the shading frame through the shoulder of each tine. The
// implicit union already supplies shared vertices at those junctions.
function fair(geometry) {
  const triangles = geometry.index.array;
  const degree = new Uint8Array(geometry.attributes.position.count);
  for (const i of triangles) degree[i]++;
  const sum = new Float32Array(3 * degree.length);
  for (const attribute of [
    geometry.attributes.normal,
    geometry.attributes.color,
  ]) {
    const data = attribute.array;
    for (let pass = 0; pass < 3; pass++) {
      sum.fill(0);
      for (let j = 0; j < triangles.length; j++) {
        const a = 3 * triangles[j],
          b = 3 * triangles[j % 3 === 2 ? j - 2 : j + 1];
        sum[a] += data[b];
        sum[a + 1] += data[b + 1];
        sum[a + 2] += data[b + 2];
      }
      for (let v = 0; v < degree.length; v++) {
        if (!degree[v]) continue;
        for (let i = v * 3; i < v * 3 + 3; i++)
          data[i] += 0.51 * (sum[i] / degree[v] - data[i]);
      }
    }
  }
  geometry.normalizeNormals();
}

const finish = `
#include <color_fragment>
// Positions are centimetres in skull space. Vary pore size, weather
// the lower beam and switch to finer, smoother bone at the tips.
float relief=1.-smoothstep(.12,.68,length(fwidth(rest)));
float tip=smoothstep(.31,.69,diffuseColor.g);
float root=1.-smoothstep(3.,9.,length(rest-pedicle));
float stain=noise3(rest*.78);
float fleck=noise3(rest*4.9);
float grit=noise3(rest*16.);
float pore=smoothstep(.62,.88,grit);
float bead=smoothstep(.39,.85,noise3(rest*1.69+.55*fleck))*root;
float grain=relief*((fleck-.5)*.41+(grit-.5)*.31-pore*.21);
diffuseColor.rgb*=mix(vec3(.78,.67,.55),vec3(1.12,1.10,1.08),tip);
diffuseColor.rgb*=1.+(.31*(stain-.5)+grain+.55*bead-.32*root)*(1.-.64*tip);
`;

export function weather(crown, stage, high) {
  if (!high) return;
  const markers = crown.children.filter((child) => child.isPoints);
  const meshes = crown.children.filter((child) => child.isMesh);
  for (const mesh of meshes) {
    fair(mesh.geometry);
    if (stage === "Velvet") continue;
    // Each side starts with a marked beam, followed by any marked tines.
    const points = markers.find(
      (marker) =>
        Math.sign(marker.geometry.attributes.position.getZ(0)) ===
        Math.sign(mesh.geometry.attributes.position.getZ(0)),
    );
    const position = points.geometry.attributes.position;
    const base = position.array.slice(0, 3);
    mesh.material.onBeforeCompile = (shader) => {
      shader.uniforms.pedicle = { value: base };
      shader.vertexShader =
        "varying vec3 rest;\n" +
        shader.vertexShader.replace(
          "#include <begin_vertex>",
          "#include <begin_vertex>\nrest=position;",
        );
      shader.fragmentShader =
        noise +
        "uniform vec3 pedicle;\n" +
        shader.fragmentShader
          .replace("#include <color_fragment>", finish)
          .replace(
            "#include <roughnessmap_fragment>",
            `#include <roughnessmap_fragment>
         roughnessFactor=mix(.89,.52,tip);`,
          )
          .replace(
            "#include <normal_fragment_maps>",
            `#include <normal_fragment_maps>
         float height=.011*grain+.085*bead;
         vec3 du=dFdx(-vViewPosition),dv=dFdy(-vViewPosition);
         vec3 a=cross(dv,normal), b=cross(normal,du);
         float scale=dot(du,a);
         vec3 slope=dFdx(height)*a+dFdy(height)*b;
         normal=normalize(normal-sign(scale)*slope/max(abs(scale),.00000001)*.007);`,
          );
    };
  }
}

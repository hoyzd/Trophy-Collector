// Detail in unposed coordinates so pigment boundaries travel with the skin.
import { randomStream } from "../../src/dna.js";

const noise = `
varying vec3 rest;
float hash(vec3 p){
  vec3 q=fract(p*vec3(.1031,.1030,.0973));
  q+=dot(q,q.yxz+33.33);
  return fract((q.x+q.y)*q.z);
}
float noise3(vec3 p){
  vec3 a=floor(p), f=fract(p);
  f=f*f*(3.-2.*f);
  vec2 h=mix(vec2(hash(a),hash(a+vec3(0,0,1))),
             vec2(hash(a+vec3(1,0,0)),hash(a+vec3(1,0,1))),f.x);
  vec2 k=mix(vec2(hash(a+vec3(0,1,0)),hash(a+vec3(0,1,1))),
             vec2(hash(a+vec3(1,1,0)),hash(a+vec3(1,1,1))),f.x);
  vec2 r=mix(h,k,f.y);
  return mix(r.x,r.y,f.z);
}
float gaussian(vec3 p){return exp(-dot(p,p));}
`;
const diffuse = `
#include <map_fragment>
vec3 p=vec3(rest.xy,abs(rest.z));
float guard=smoothstep(.51,.67,rest.x);

float nose=smoothstep(.85,.901,p.x)*(1.-smoothstep(1.196,1.219,p.y));

float pads=1.-smoothstep(.042,.061,p.y);
float leather=max(pads,nose);
float mottling=noise3(rest*vec3(8,18,18));
float coat=noise3(rest*vec3(19,51,43));
float crest=gaussian((p-vec3(.655,1.329,0.))/vec3(.114,.046,.087));
float orbit=gaussian((p-vec3(.704,1.286,.074))/vec3(.05,.025,.025));
float curl=.028*(mottling-.5)+.004*(coat-.5);
float flow=mix(.21,-.45,guard)+.16*sin(p.x*5.);
vec3 fiber=vec3(rest.x,rest.y-flow*rest.x+curl,rest.z+curl*.23);
float body=smoothstep(.37,.69,p.y);
fiber=mix(vec3(rest.y,rest.x+.18*rest.y,rest.z),fiber,body);
float clump=noise3(fiber*vec3(119,482,396));
float strand=noise3(fiber*vec3(322,1650,1280));
float coatDetail=(clump-.5)*.48+(strand-.5)*.87;
float fine=clamp(.0021/max(.00001,length(fwidth(rest))),.08,1.);
float grain=1.+(.16*(mottling-.5)+.19*(coat-.5)+coatDetail*fine*(1.-guard*.32))*(1.-leather);
vec3 pigment=diffuseColor.rgb;
float value=dot(pigment,vec3(.3,.56,.14));
vec3 pearl=vec3(.91,.84,.72)*(.46+value*.74);
pigment*=mix(vec3(.90,.83,.81),vec3(1.19,1.12,1.04),tone);
pigment=mix(pigment,vec3(value*.94),winter*.23);
pigment*=1.-.36*crest-.32*orbit;
float throat=gaussian((p-vec3(.637,1.121,0.))/vec3(.071,.078,.072));
pigment=mix(pigment,pearl,.34*throat);
float white=0.;
if(morph==1||morph==2)white=1.;
if(morph==3)white=smoothstep(.48,.57,noise3(rest*6.1+offset)+.16*(mottling-.5));
if(morph==4)pigment=vec3(.018,.014,.012)+.055*pigment;
if(morph==5)pigment=mix(pigment,pearl,.57);
pigment=mix(pigment,pearl,white*(1.-leather)*(1.-orbit*.59));
float hoof=gaussian((p-vec3(.344,.023,.1))/vec3(.08,.036,.07));
pigment*=1.-.46*pads-.12*hoof;
float pores=hash(floor(rest*1270.));
pigment=mix(pigment,morph==1?vec3(.49,.22,.17):vec3(.019,.015,.014)*(.66+pores*.51),nose);
float nostril=gaussian(vec3((p.x-.894)/.013,(p.y-1.192+.31*(p.x-.894))/.006,(p.z-.029)/.012));
pigment*=1.-.95*smoothstep(.16,.56,nostril);
diffuseColor.rgb=pigment*grain;
`;
export function pelage(mat, g) {
  mat.onBeforeCompile = (shader) => {
    const coat = [
      "Natural",
      "Albino",
      "Leucistic",
      "Piebald",
      "Melanistic",
      "Pale",
    ].indexOf(g.coat);
    Object.assign(shader.uniforms, {
      morph: { value: coat },
      tone: { value: g.shade * 0.25 },
      winter: { value: g.month < 3 || g.month === 11 ? 1 : 0 },
      offset: { value: randomStream(g.seed + "/marking")() * 39 },
    });
    shader.vertexShader =
      "varying vec3 rest;\n" +
      shader.vertexShader.replace(
        "#include <begin_vertex>",
        "#include <begin_vertex>\nrest=position;",
      );
    shader.fragmentShader =
      noise +
      "uniform float tone, winter, offset;uniform int morph;\n" +
      shader.fragmentShader
        .replace("#include <map_fragment>", diffuse)
        .replace(
          "#include <roughnessmap_fragment>",
          "#include <roughnessmap_fragment>\nroughnessFactor=mix(.89,.31+.16*pores,leather);",
        )
        .replace(
          "#include <normal_fragment_maps>",
          `#include <normal_fragment_maps>
 normal=normalize(normal+(.09*(1.-leather)*coatDetail*fine+.065*nose*(pores-.5))*vec3(.47,.83,.04));`,
        );
  };
}

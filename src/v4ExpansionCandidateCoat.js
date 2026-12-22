import {candidateCubSpots} from "./v4ExpansionMammalShape.js";
import {randomStream} from "./dna.js";
// Pigment is evaluated in linear color space. Geometry remains unchanged,
// and a stable inherited identity determines the individual marking pattern.
export const candidateCoatKinds=Object.freeze(["Natural","Pale","Leucistic","Albino","Melanistic","Piebald"]);
export function candidateCoatIndex(genes){return Math.max(0,candidateCoatKinds.indexOf(genes?.coat));}
export function candidateMarking(genes){
 const r=randomStream((genes?.seed??"review-default")+"/"+(genes?.dna??"")+"/coat-marking");
 return {phase:r()*Math.PI*2,offset:r()*Math.PI*2,scale:.82+r()*.45,contrast:.87+r()*.26};
}
export function candidateCoatShader(material,genes,height,species,{nativeCentered=false}={}){
 const kind=candidateCoatIndex(genes),shade=Number.isFinite(genes?.shade)?Math.max(0,Math.min(4,genes.shade)):2;
 const marks=candidateMarking(genes);
 material.color.setScalar(.94+.03*shade);
 material.onBeforeCompile=shader=>{
  shader.uniforms.candidateJuvenile={value:candidateCubSpots(species,genes)};shader.uniforms.candidateCoat={value:kind};shader.uniforms.candidateHeight={value:height};
  shader.uniforms.candidateBear={value:species==="Black bear"?1:0};shader.uniforms.candidateBighorn={value:species==="Bighorn sheep"?1:0};
  shader.uniforms.candidatePhase={value:marks.phase};shader.uniforms.candidateOffset={value:marks.offset};
  shader.uniforms.candidateScale={value:marks.scale};shader.uniforms.candidateContrast={value:marks.contrast};
  shader.vertexShader="varying vec3 candidateRest;\n"+shader.vertexShader.replace("#include <begin_vertex>","#include <begin_vertex>\ncandidateRest="+(nativeCentered?"vec3(position.z,position.y+1.,-position.x)":"position")+";");
  shader.fragmentShader="varying vec3 candidateRest; uniform float candidateCoat; uniform float candidateHeight; uniform float candidateBear; uniform float candidateBighorn; uniform float candidatePhase; uniform float candidateOffset; uniform float candidateScale; uniform float candidateContrast; uniform float candidateJuvenile;\n"+`
    float patchHash(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}
    float patchNoise(vec3 p){
      vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
      return mix(mix(mix(patchHash(i),patchHash(i+vec3(1,0,0)),f.x),
        mix(patchHash(i+vec3(0,1,0)),patchHash(i+vec3(1,1,0)),f.x),f.y),
        mix(mix(patchHash(i+vec3(0,0,1)),patchHash(i+vec3(1,0,1)),f.x),
        mix(patchHash(i+vec3(0,1,1)),patchHash(i+vec3(1,1,1)),f.x),f.y),f.z);
    }
  `+shader.fragmentShader.replace("#include <map_fragment>",`
    #include <map_fragment>
    float l=dot(diffuseColor.rgb,vec3(.2126,.7152,.0722));
    float detail=smoothstep(.012,.11,l);
    float hair=smoothstep(.035,.16,candidateRest.y/candidateHeight);
    // Black source fur must not be mistaken for protected dark facial detail.
    // Protect the forward muzzle and eye region with a spatial blend.
    float bearFur=1.-smoothstep(.53,.83,candidateRest.x);
    float w=hair*mix(detail,max(detail,bearFur),candidateBear);
    float textureDetail=mix(.65+.55*l,.67+.33*smoothstep(.005,.10,l),candidateBear);
    vec3 pale=mix(vec3(.67,.57,.43),vec3(.42,.19,.075),candidateBear)*textureDetail;
    if(candidateCoat==1.)diffuseColor.rgb=mix(diffuseColor.rgb,pale,mix(.4,.91,candidateBear)*w);
    if(candidateCoat==2.)diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.78,.73,.64)*textureDetail,.89*w);
    if(candidateCoat==3.)diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.88,.80,.74)*(.85+.15*l),.92*hair);
    if(candidateCoat==4.)diffuseColor.rgb=mix(diffuseColor.rgb,vec3(l)*(.17+.11*l),.86*hair);
    vec3 patchSpace=candidateRest/max(.15,candidateHeight)*2.8*candidateScale+vec3(candidatePhase,candidateOffset,2.7*candidatePhase);
    float shape=.77*patchNoise(patchSpace)+.23*patchNoise(patchSpace*2.8+vec3(7.3,2.1,9.));
    if(candidateCoat==5.)diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.78,.73,.64)*textureDetail,w*smoothstep(.59,.64,shape));
    if(candidateCoat==0.)diffuseColor.rgb*=1.+.045*hair*(candidateContrast-1.)*sin(candidateRest.x*15.+candidateOffset);
    // Short hollow bighorn coat: subtle elongated original-space microfur,
    // excluding muzzle/eyes and hooves. Stable on the same moving surface.
    float sheepFur=candidateBighorn*hair*(1.-smoothstep(.33,.49,candidateRest.x));
    vec3 furSpace=vec3(candidateRest.x*155.,candidateRest.y*58.,candidateRest.z*155.);
    float furGrain=.65*patchNoise(furSpace)+.35*patchNoise(furSpace*1.75+vec3(11.,7.,3.));
    diffuseColor.rgb*=1.+sheepFur*.22*(furGrain-.5);
    // Cougar cubs show temporary darker spots; this fades with age rather
    // than being mislabelled as an inherited permanent coat mutation.
    vec3 cellSpace=candidateRest/max(.15,candidateHeight)*8.5+vec3(candidatePhase,candidateOffset,0.);
    vec3 cell=floor(cellSpace),cellUV=fract(cellSpace)-.5;
    vec3 shift=vec3(patchHash(cell),patchHash(cell+11.),patchHash(cell+23.))*.26-.13;
    float spot=1.-smoothstep(.17,.25,length(cellUV-shift));
    diffuseColor.rgb*=1.-candidateJuvenile*.52*hair*spot;
  `);
 };
}

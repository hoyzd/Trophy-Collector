import {randomStream} from "./dna.js";
// Pigment is evaluated in linear color space. Geometry remains unchanged,
// and a stable inherited identity determines the individual marking pattern.
export const candidateCoatKinds=Object.freeze(["Natural","Pale","Leucistic","Albino","Melanistic","Piebald"]);
export function candidateCoatIndex(genes){return Math.max(0,candidateCoatKinds.indexOf(genes?.coat));}
export function candidateMarking(genes){
 const r=randomStream((genes?.seed??"review-default")+"/"+(genes?.dna??"")+"/coat-marking");
 return {phase:r()*Math.PI*2,offset:r()*Math.PI*2,scale:.82+r()*.45,contrast:.87+r()*.26};
}
export function candidateCoatShader(material,genes,height,species){
 const kind=candidateCoatIndex(genes),shade=Number.isFinite(genes?.shade)?Math.max(0,Math.min(4,genes.shade)):2;
 const marks=candidateMarking(genes);
 material.color.setScalar(.94+.03*shade);
 material.onBeforeCompile=shader=>{
  shader.uniforms.candidateCoat={value:kind};shader.uniforms.candidateHeight={value:height};
  shader.uniforms.candidateBear={value:species==="Black bear"?1:0};
  shader.uniforms.candidatePhase={value:marks.phase};shader.uniforms.candidateOffset={value:marks.offset};
  shader.uniforms.candidateScale={value:marks.scale};shader.uniforms.candidateContrast={value:marks.contrast};
  shader.vertexShader="varying vec3 candidateRest;\n"+shader.vertexShader.replace("#include <begin_vertex>","#include <begin_vertex>\ncandidateRest=position;");
  shader.fragmentShader="varying vec3 candidateRest; uniform float candidateCoat; uniform float candidateHeight; uniform float candidateBear; uniform float candidatePhase; uniform float candidateOffset; uniform float candidateScale; uniform float candidateContrast;\n"+shader.fragmentShader.replace("#include <map_fragment>",`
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
    float shape=sin(candidateRest.x*12.*candidateScale+sin(candidateRest.y*13.+candidatePhase)+candidateOffset)+.46*cos(candidateRest.z*17.+candidatePhase);
    if(candidateCoat==5.)diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.78,.73,.64)*textureDetail,w*smoothstep(.36,.59,shape));
    if(candidateCoat==0.)diffuseColor.rgb*=1.+.045*hair*(candidateContrast-1.)*sin(candidateRest.x*15.+candidateOffset);
  `);
 };
}

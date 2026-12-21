// Pigment is evaluated in linear color space, preserving dark eyes and
// nose detail. This is a candidate review palette, not yet a release claim.
export const candidateCoatKinds=Object.freeze(["Natural","Pale","Leucistic","Albino","Melanistic","Piebald"]);
export function candidateCoatIndex(genes){return Math.max(0,candidateCoatKinds.indexOf(genes?.coat));}
export function candidateCoatShader(material,genes,height){
 const kind=candidateCoatIndex(genes),shade=Number.isFinite(genes?.shade)?Math.max(0,Math.min(4,genes.shade)):2;
 material.color.setScalar(.94+.03*shade);
 material.onBeforeCompile=shader=>{
  shader.uniforms.candidateCoat={value:kind};shader.uniforms.candidateHeight={value:height};
  shader.vertexShader="varying vec3 candidateRest;\n"+shader.vertexShader.replace("#include <begin_vertex>","#include <begin_vertex>\ncandidateRest=position;");
  shader.fragmentShader="varying vec3 candidateRest; uniform float candidateCoat; uniform float candidateHeight;\n"+shader.fragmentShader.replace("#include <map_fragment>",`
    #include <map_fragment>
    float l=dot(diffuseColor.rgb,vec3(.2126,.7152,.0722));
    float detail=smoothstep(.012,.11,l);
    float hair=smoothstep(.035,.16,candidateRest.y/candidateHeight);
    float w=detail*hair;
    vec3 pale=vec3(.67,.57,.43)*(.65+.55*l);
    if(candidateCoat==1.)diffuseColor.rgb=mix(diffuseColor.rgb,pale,.4*w);
    if(candidateCoat==2.)diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.78,.73,.64)*(.70+.30*l),.8*w);
    if(candidateCoat==3.)diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.88,.80,.74)*(.85+.15*l),.92*hair);
    if(candidateCoat==4.)diffuseColor.rgb*=.19+.12*l;
    if(candidateCoat==5.)diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.78,.73,.64),w*smoothstep(.42,.62,sin(candidateRest.x*12.+sin(candidateRest.y*13.))+.46*cos(candidateRest.z*17.)));
  `);
 };
}

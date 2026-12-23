import * as T from "../vendor/three.module.min.js";
import {randomStream} from "./dna.js";
import {alligatorJuvenileBandStrength} from "./v4AlligatorReview.js";
// Existing source texture pigment logic shared between distinct crocodilian species.
export function crocodilianCoat(mat,g,species="Crocodile"){
 const variant=["Natural","Pale","Leucistic","Albino","Melanistic","Piebald"].indexOf(g.coat);
 if(variant<0)throw Error("Unsupported crocodile coat");
 const seed=randomStream(String(g.seed)+"/croc-v2-coat")()*6;
 mat.color.setScalar(.92+.12*(g.shade??.5));
 // Pigment variants preserve donor scale detail; do not recolor eyes or teeth.
 const juvenile=species==='American alligator'?alligatorJuvenileBandStrength(g):0;
 mat.onBeforeCompile=shader=>{
   shader.uniforms.variant={value:new T.Vector2(variant,seed)};
   shader.vertexShader="varying vec3 rest;\n"+shader.vertexShader.replace("#include <begin_vertex>","#include <begin_vertex>\nrest=position;");
   shader.fragmentShader="varying vec3 rest;uniform vec2 variant;\n"+shader.fragmentShader.replace("#include <map_fragment>",`
     #include <map_fragment>
     float detail=dot(diffuseColor.rgb,vec3(.299,.587,.114));
     vec3 pale=vec3(.62,.57,.43)*(.48+detail);
     if(variant.x==1.)diffuseColor.rgb=mix(diffuseColor.rgb,pale,.38);
     if(variant.x==2.)diffuseColor.rgb=mix(diffuseColor.rgb,pale,.76);
     if(variant.x==3.)diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.78,.66,.57)*(.55+detail),.86);
     if(variant.x==4.)diffuseColor.rgb*=.26;
     if(variant.x==5.)diffuseColor.rgb=mix(diffuseColor.rgb,pale,smoothstep(.48,.65,sin(rest.z*12.+variant.y)+.62*cos(rest.x*23.+rest.y*11.))*.88);
   `);
   if(species==="American alligator"){
    shader.uniforms.gatorJuvenile={value:juvenile};
    shader.fragmentShader="uniform float gatorJuvenile;\n"+shader.fragmentShader.replace("#include <map_fragment>",`
      #include <map_fragment>
      float gatorLateral=smoothstep(.045,.15,rest.y)*(1.-smoothstep(.39,.51,abs(rest.x)));
      float gatorBody=smoothstep(-.55,-.28,rest.z);
      float gatorBand=smoothstep(.46,.82,sin(rest.z*19.5+.55*sin(rest.x*9.2+variant.y)+.25*sin(rest.z*5.4)));
      float gatorDetail=dot(diffuseColor.rgb,vec3(.299,.587,.114));
      vec3 gatorYellow=vec3(.70,.56,.22)*(.62+gatorDetail*.5);
      diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*.70,gatorJuvenile*gatorBody*gatorLateral*.42);
      diffuseColor.rgb=mix(diffuseColor.rgb,gatorYellow,gatorBand*gatorBody*gatorJuvenile*gatorLateral*(variant.x==3.?.15:.75));
    `);
   }
 };
}

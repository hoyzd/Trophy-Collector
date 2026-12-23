import * as T from "../vendor/three.module.min.js";
// Real geographic water palette and animated surface treatment. Geometry,
// shoreline, collision, animal navigation and saved weather remain the
// existing shared expansion world systems; this is rendering only.
const palette=Object.freeze({
 colorado:[0x466a73,0x7b8b70,.82],florida:[0x385b52,0x6d8265,.56],
 brazil:[0x4c6553,0x887b60,.68],canada:[0x456a73,0x778e7c,.86],
 texas:[0x667454,0x9a8a61,.70],alaska:[0x4b7583,0x9aa99d,.94],
 "australian-outback":[0x746c4a,0xa18a5b,.60],montana:[0x496b71,0x82907a,.80],
 siberia:[0x44656c,0x7a8c74,.80],louisiana:[0x405b4b,0x887c55,.54],
 "new-zealand":[0x487986,0x8da9a1,.94],himalayas:[0x517c8a,0xa2b0a2,.96]
});
export function expansionWaterAppearance(profile){
 if(!profile?.water||!Object.hasOwn(palette,profile.id))return null;
 const [deep,shallow,windResponse]=palette[profile.id],w=profile.water;
 return {deep,shallow,windResponse,kind:w.kind==="channel"?1:w.kind==="marsh"?2:0,
  center:[w.x,w.z],radii:[w.rx,w.rz],bend:w.bend??0,phase:w.phase};
}
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
export function expansionWaterSurface(profile){
 const cfg=expansionWaterAppearance(profile);if(!cfg)return null;
 const uniforms={
  waterTime:{value:0},waterWeather:{value:new T.Vector4(1,0,0,1)},
  waterDeep:{value:new T.Color(cfg.deep)},waterShallow:{value:new T.Color(cfg.shallow)},
  waterCenterRadii:{value:new T.Vector4(...cfg.center,...cfg.radii)},
  waterKind:{value:new T.Vector4(cfg.kind,cfg.bend,cfg.phase,cfg.windResponse)}
 };
 const material=new T.MeshStandardMaterial({color:0xffffff,roughness:.30,metalness:.04});
 material.customProgramCacheKey=()=>"phase7-regional-water-v1";
 material.onBeforeCompile=shader=>{
  Object.assign(shader.uniforms,uniforms);
  shader.vertexShader="varying vec2 regionalWaterXZ;\n"+shader.vertexShader.replace("#include <begin_vertex>","#include <begin_vertex>\nregionalWaterXZ=vec2(position.x,-position.y);");
  shader.fragmentShader=`
    varying vec2 regionalWaterXZ;
    uniform float waterTime;
    uniform vec4 waterWeather,waterCenterRadii,waterKind;
    uniform vec3 waterDeep,waterShallow;
    float waterDistance(){
      // GLSL rendering counterpart of the exact shared physical shoreline:
      // lake, curved channel and irregular marsh metric; no changed geometry.
      float v=(regionalWaterXZ.y-waterCenterRadii.y)/waterCenterRadii.w;
      float u=(regionalWaterXZ.x-waterCenterRadii.x-(waterKind.x==1.?waterKind.y*sin(3.14159265*v):0.))/waterCenterRadii.z;
      float phi=atan(v,u),r=waterKind.x==2.?1.+.13*sin(3.*phi+waterKind.z)+.08*cos(5.*phi-waterKind.z):1.;
      return (u*u+v*v)/(r*r);
    }
    vec2 waterRipple(){
      vec2 wind=waterWeather.xy;
      vec2 q=vec2(dot(regionalWaterXZ,wind),dot(regionalWaterXZ,vec2(-wind.y,wind.x)));
      float f=waterKind.w,t=waterTime;
      float warp=.65*sin(q.y*.57+q.x*.17+t*.13)+.27*sin(q.x*.91-q.y*.45-t*.2);
      return vec2(sin(q.x*7.7+q.y*2.1+warp+t*(.8+f)*1.1)+.38*sin(q.x*13.6-q.y*4.9-t*1.15+warp*.8),
       sin(q.y*9.4+q.x*1.7-t*.87+warp*.5)+.30*sin(q.y*18.4+q.x*4.4+t*1.9));
    }
  `+shader.fragmentShader
   .replace("#include <color_fragment>",`#include <color_fragment>
     float edge=smoothstep(.65,.995,waterDistance());
     vec2 ripple=waterRipple();float rain=waterWeather.z;
     float tiny=sin(regionalWaterXZ.x*39.+sin(regionalWaterXZ.y*28.-waterTime*2.5))*sin(regionalWaterXZ.y*41.+waterTime*4.);
     float shimmer=pow(clamp(.48+.33*ripple.x,0.,1.),15.)*(.55+.45*sin(regionalWaterXZ.y*3.7+regionalWaterXZ.x*2.4+waterTime*.35));
     vec3 tone=mix(waterDeep,waterShallow,edge*.84);
     // Rain impacts are irregular localized outward rings, not bright
     // periodic dots. Keep their motion and visibility tied to precipitation.
     vec2 rainCell=floor(regionalWaterXZ*2.4),rainLocal=fract(regionalWaterXZ*2.4)-.5;
     float seed=fract(sin(dot(rainCell,vec2(12.9898,78.233)))*43758.5453);
     float life=fract(waterTime*.9+seed),dist=length(rainLocal-vec2(seed-.5,fract(seed*17.)-.5)*.21);
     float ring=(1.-smoothstep(.014,.045,abs(dist-life*.55)))*(1.-life)*smoothstep(.12,.45,seed);
     diffuseColor.rgb=tone*(.94+.026*ripple.x+.019*ripple.y+rain*.036*tiny)+vec3(.045,.055,.050)*shimmer*waterWeather.w+vec3(.075,.087,.077)*rain*ring;
   `)
   .replace("#include <normal_fragment_maps>",`#include <normal_fragment_maps>
     vec2 rippleNormal=waterRipple();
     normal=normalize(normal+vec3(rippleNormal.x,rippleNormal.y,0.)*(.034+.045*waterWeather.z)*waterKind.w);
   `);
 };
 return {material,uniforms,update(t,weather){
  if(Number.isFinite(t))uniforms.waterTime.value=t;
  if(weather){
   const a=Number.isFinite(weather.wind)?weather.wind*Math.PI/4:0;
   uniforms.waterWeather.value.set(Math.cos(a),Math.sin(a),weather.precipitation==="Rain"?1:weather.precipitation==="Snow"?.25:0,clamp(weather.light??1,.12,1));
   material.roughness=weather.precipitation==="Rain"?.38:.29;
  }
 }};
}

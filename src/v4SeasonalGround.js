// Shared staged landscape seasonal covering; physical terrain and routes
// never change on a season transition. Cold-region and elevation-specific
// snow stays deterministic in physical world space, not a uniform tint.
const climates=Object.freeze({
 colorado:[.64,.24,.11],canada:[.90,.34,.15],alaska:[.94,.46,.24],
 montana:[.75,.23,.12],siberia:[.96,.43,.20],"new-zealand":[.40,.10,.07],
 himalayas:[.90,.44,.29]
});
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const smooth=(a,b,v)=>{const t=clamp((v-a)/(b-a));return t*t*(3-2*t)};
const highSites=Object.freeze({colorado:[5],alaska:[3],montana:[2],himalayas:[1,5],"new-zealand":[3]});
export function seasonalSnowTarget(profile,weather){
 const climate=climates[profile?.id];if(!climate||!weather)return 0;
 const high=highSites[profile.id]?.includes(profile.site)??false;
 const [winter,spring,autumn]=climate;
 let cover=weather.season==="Winter"?winter:weather.season==="Spring"?spring:weather.season==="Autumn"?autumn:0;
 if(high)cover=Math.max(cover,weather.season==="Summer"?.12:.19)+(weather.season==="Winter"?.08:.06);
 if(weather.precipitation==="Snow")cover+=.08;
 return clamp(cover);
}
// Mirrors the shader's broad, stable patches for exact deterministic tests.
// Ground positions use world metres and actual mesh upward normals.
export function seasonalSnowMask({x,z,y,up,phase=0,relief=1},cover){
 if(![x,z,y,up,phase,relief,cover].every(Number.isFinite)||relief<=0)return 0;
 const patch=.52+.22*Math.sin(x*.18+z*.11+phase)+.15*Math.cos(z*.23-x*.13+phase*.6)+.08*Math.sin(x*.67-z*.49);
 const altitude=clamp(y/relief,-.25,.85)*.15;
 const slope=smooth(.46,.85,Math.abs(up));
 const drift=clamp(.5+.5*Math.sin(x*.37+z*.23+phase)*Math.cos(z*.19-x*.29));
 return smooth(.44,.63,cover*.82+patch*.49+altitude-.22*drift**3)*slope*Math.min(1,cover*2.4);
}
export function installSeasonalGround(material,profile){
 if(!material||!climates[profile?.id])return null;
 const amount={value:0},phase={value:profile.phase??0},relief={value:Math.max(1,profile.relief??1)};
 const old=material.onBeforeCompile;
 material.onBeforeCompile=shader=>{
  old?.call(material,shader);
  shader.uniforms.seasonalCover=amount;shader.uniforms.seasonalPhase=phase;shader.uniforms.seasonalRelief=relief;
  shader.vertexShader="varying vec3 seasonalWorld; varying float seasonalUp;\n"+shader.vertexShader.replace("#include <begin_vertex>","#include <begin_vertex>\nseasonalWorld=vec3(position.x,-position.y,position.z); seasonalUp=abs(normal.z);");
  shader.fragmentShader="varying vec3 seasonalWorld; varying float seasonalUp; uniform float seasonalCover; uniform float seasonalPhase; uniform float seasonalRelief;\n"+shader.fragmentShader.replace("#include <color_fragment>",`
   #include <color_fragment>
   float seasonalPatch=.52+.22*sin(seasonalWorld.x*.18+seasonalWorld.y*.11+seasonalPhase)+.15*cos(seasonalWorld.y*.23-seasonalWorld.x*.13+seasonalPhase*.6)+.08*sin(seasonalWorld.x*.67-seasonalWorld.y*.49);
   float seasonalAltitude=clamp(seasonalWorld.z/seasonalRelief,-.25,.85)*.15;
   float seasonalDrift=clamp(.5+.5*sin(seasonalWorld.x*.37+seasonalWorld.y*.23+seasonalPhase)*cos(seasonalWorld.y*.19-seasonalWorld.x*.29),0.,1.);
   float snow=smoothstep(.44,.63,seasonalCover*.82+seasonalPatch*.49+seasonalAltitude-.22*pow(seasonalDrift,3.))*smoothstep(.46,.85,seasonalUp)*min(1.,seasonalCover*2.4);
   // Fine grains of accumulated ground snow, with soft boundaries and
   // the actual original surface detail visible under thin or patchy cover.
   float sourceLuma=dot(diffuseColor.rgb,vec3(.2126,.7152,.0722));
   vec3 snowColor=vec3(.71,.84,.98)*(.91+.15*clamp(sourceLuma,0.,1.));
   diffuseColor.rgb=mix(diffuseColor.rgb,snowColor,snow*.93);
  `);
 };
 material.customProgramCacheKey=()=>"phase7-seasonal-ground-1";
 return {amount,apply(weather,blend=1){const target=seasonalSnowTarget(profile,weather);amount.value+=(target-amount.value)*clamp(blend);return amount.value;}};
}

// Existing prop materials share the same seasonal amount. Exposed upper rock
// surfaces get a thin snow cap; grass blades become dormant rather than bright
// green strips through a snowy field. No geometry/navigation/cover changes.
export function installSeasonalSurface(material,amount,kind){
 if(!material||!amount||!["rock","grass"].includes(kind))return false;
 const old=material.onBeforeCompile,prior=material.customProgramCacheKey?.bind(material);
 const previousKey=prior?.()??"";
 material.onBeforeCompile=shader=>{
  old?.call(material,shader);shader.uniforms.seasonalSurfaceCover=amount;
  shader.vertexShader="varying float seasonalPropUp;\n"+shader.vertexShader.replace("#include <begin_vertex>","#include <begin_vertex>\nseasonalPropUp=normal.y;");
  const coating=kind==="rock"?`
   float cap=smoothstep(.30,.82,seasonalPropUp)*clamp(seasonalSurfaceCover*1.25-.16,0.,1.);
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.71,.84,.98)*(.90+.12*surfaceLuma),cap*.94);
  `:`
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.31,.27,.19)*(.75+.6*surfaceLuma),clamp(seasonalSurfaceCover,0.,1.)*.75);
  `;
  shader.fragmentShader="varying float seasonalPropUp; uniform float seasonalSurfaceCover;\n"+shader.fragmentShader.replace("#include <color_fragment>",`
   #include <color_fragment>
   float surfaceLuma=dot(diffuseColor.rgb,vec3(.2126,.7152,.0722));
   `+coating);
 };
 material.customProgramCacheKey=()=>previousKey+"/phase7-seasonal-"+kind;
 return true;
}

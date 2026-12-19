// Shared licensed ungulate rig. Shape weights are relative to the bind pose.
// Chest depth, barrel width, throat, ear rise, tail length, muzzle taper.
export const builds={
  Impala:    [-.08,-.14,-.13,.018,.041,.12],
  Gazelle:   [-.17,-.21,-.19,.026,.009,.21],
  Springbok: [-.14,-.17,-.16,.036,.021,.18],
  Lechwe:    [ .03, .05, .02,.012,.055,.04],
  Waterbuck: [ .13, .15, .22,.023,.078,-.06],
};

// Marks in unposed space. The shared shader applies genetic white patches,
// albinism, melanism, nose leather and individual hair grain afterwards.
const markings={
  Impala:`
    pigment*=vec3(1.42,.86,.54);
    float stockings=gaussian((p-vec3(-.39,.253,.109))/vec3(.051,.065,.044));
    float haunch=abs(p.x+.414+.33*(p.y-.73)+curl);
    float bars=(1.-smoothstep(.014,.035,haunch))*smoothstep(.55,.72,p.y)*(1.-smoothstep(.87,.96,p.y));
    pigment=mix(pigment,pearl,.77*rump);
    pigment=mix(pigment,ink,max(max(bars,stockings),tail));`,
  Gazelle:`
    pigment=mix(pigment,vec3(1.72,1.06,.45)*value,.78);
    float flank=abs(p.y-.735+.11*p.x*p.x+curl);
    pigment=mix(pigment,ink,(1.-smoothstep(.033,.057,flank))*side);
    pigment=mix(pigment,pearl,rump);
    pigment=mix(pigment,ink,max(tail,mask));`,
  Springbok:`
    pigment=mix(pigment,vec3(1.63,.87,.49)*value,.79);
    float flank=abs(p.y-.764+.19*p.x*p.x+curl);
    pigment=mix(pigment,vec3(.084,.028,.012),(1.-smoothstep(.042,.071,flank))*side);
    float fan=smoothstep(.86,.952,p.y+curl)*(1.-smoothstep(-.52,-.18,p.x));
    pigment=mix(pigment,pearl,max(max(rump,fan),face*.89));
    pigment=mix(pigment,ink,max(mask,tail));`,
  Lechwe:`
    pigment*=vec3(1.4,.66,.41);
    float front=smoothstep(.22,.33,p.x)*(1.-smoothstep(.59,.74,p.y));
    pigment=mix(pigment,pearl,max(rump,.88*throat));
    pigment=mix(pigment,ink,.81*max(front,tail));`,
  Waterbuck:`
    pigment=mix(pigment,vec3(.81,.74,.67)*value,.69);
    float collar=gaussian((p-vec3(.534,1.058,0.))/vec3(.13,.048,.15));
    float ring=length(vec2((p.y-.773)/.139,p.z/.136));
    float circle=(1.-smoothstep(.13,.32,abs(ring-1.+curl)))*(1.-smoothstep(-.456,-.321,p.x));
    pigment=mix(pigment,pearl,max(max(circle,collar),.7*chin));
    pigment*=1.-.52*tail;`
};
export function markingsFor(name){
  if(!markings[name])return "";
  return `{
    vec3 ink=vec3(.021,.015,.013)+value*.048;
    float side=1.-smoothstep(.24,.38,abs(p.x+.053));
    float tail=(1.-smoothstep(-.608,-.55,p.x))*(1.-smoothstep(.89,.97,p.y));
    float rump=1.-smoothstep(-.545,-.393,p.x-curl);
    float face=smoothstep(.645,.71,p.x)*(1.-nose);
    float line=p.y-1.28+.54*(p.x-.7)+curl*.47;
    float mask=(1.-smoothstep(.008,.019,abs(line)))*face*smoothstep(.022,.041,p.z);
    float underside=(1.-smoothstep(.673,.721,p.y+curl))*smoothstep(.39,.54,p.y)*side;
    pigment=mix(pigment,pearl,underside);
    pigment=mix(pigment,pearl,.79*face*(1.-smoothstep(.03,.066,abs(line))));
    ${markings[name]}
  }`;
}

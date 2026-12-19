// Shared licensed ungulate rig. Shape weights are relative to the bind pose.
// Chest depth, barrel width, throat, ear rise, tail length, muzzle taper, withers, ear spread.
export const builds={
  Impala:    [-.08,-.14,-.13,.018,.041,.12],
  Gazelle:   [-.17,-.21,-.19,.026,.009,.21],
  Springbok: [-.14,-.17,-.16,.036,.021,.18],
  Lechwe:    [ .03, .05, .02,.012,.055,.04],
  Waterbuck: [ .13, .15, .22,.023,.078,-.06],
  Kudu:      [ .13, .13, .27,.059,.092,-.09,.058,.35],
  Bongo:     [ .21, .27, .35,.036,.093,-.15,.032,.24],
  Sitatunga: [ .04, .09, .17,.022,.058,-.05,.012,.14],
  Eland:     [ .33, .39, .52,.008,.154,-.31,.095,.18],
  Duiker:    [ .24, .19, .23,-.042,-.03,.17,-.026,-.31],
  Oryx:      [ .14, .18, .19,.008,.152,-.18,.022,.06],
};

// Faint irregularities follow the coat. Widen the filter at distance to avoid
// flicker when a narrow stripe spans less than a single screen pixel.
function harness(count,width,strength){
  return `
    float warp=p.x+.45+.044*sin(p.x*9.+.22)*(1.-p.y)+curl*.41;
    float band=warp*${count}.0/.825+.11*sin(warp*21.);
    float aa=min(.48,.025+.5*fwidth(band));
    float bars=1.-smoothstep(${width}-aa,${width}+aa,abs(fract(band)-.5));
    float chevron=abs(p.y-1.269+.56*(p.x-.743)-.58*p.z+curl*.21);
    float harness=smoothstep(.01,.07,warp)*(1.-smoothstep(.76,.835,warp));
    harness*=smoothstep(.618,.741,p.y+.042*sin(warp*35.)+curl);
    pigment=mix(pigment,pearl,${strength}*harness*bars);
    pigment=mix(pigment,pearl,face*(1.-smoothstep(.009,.022,chevron)));
  `;
}

// Marks in unposed space. The shared shader applies genetic white patches,
// albinism, melanism, nose leather and individual hair grain afterwards.
const markings={
  Eland:`
    float knee=gaussian((p-vec3(.33,.321,.104))/vec3(.049,.065,.06));
    float ridge=smoothstep(.97,1.034,p.y)*(1.-smoothstep(.36,.55,p.x));
    float browPatch=gaussian((p-vec3(.73,1.302,0.))/vec3(.082,.062,.044));
    pigment=mix(pigment,vec3(1.23,.88,.59)*(value+.048),.73);
    pigment=mix(pigment,ink,max(max(.72*knee,.79*tail),max(.55*ridge,.62*browPatch)));
    pigment=mix(pigment,pearl,.58*(1.-smoothstep(.133,.24,p.y)));
    ${harness(7,.051,.34)}`,
  Duiker:`
    float saddle=smoothstep(.79,1.025,p.y+curl)*(1.-smoothstep(.29,.49,p.x));
    float forelock=gaussian((p-vec3(.654,1.34,0.))/vec3(.096,.07,.063));
    float blaze=1.-smoothstep(.013,.039,p.z+curl*.35);
    float stockings=1.-smoothstep(.35,.59,p.y+curl);
    pigment*=vec3(.99,.46,.265);
    pigment=mix(pigment,ink,max(max(.71*saddle,.83*stockings),max(face*blaze,.93*forelock)));
    pigment=mix(pigment,pearl,max(.82*tail,max(.54*chin,.52*orbit)));`,
  Kudu:`
    pigment=mix(pigment,vec3(.96,.81,.71)*value,.81);
    pigment*=1.-.43*max(tail,smoothstep(.927,.976,p.y)*side);
    pigment=mix(pigment,pearl,.68*chin);
    ${harness(7,.052,.87)}`,
  Bongo:`
    pigment*=vec3(1.38,.42,.24);
    float socks=1.-smoothstep(.42,.58,p.y+curl);
    float garter=1.-smoothstep(.04,.069,abs(p.y-.318+curl));
    float breast=1.-smoothstep(.026,.051,abs(p.y-1.006-.55*p.z+curl));
    pigment=mix(pigment,ink,max(tail,max(.89*socks,.59*throat)));
    pigment=mix(pigment,pearl,max(max(garter,breast*throat),.77*chin));
    ${harness(12,.10,.99)}`,
  Sitatunga:`
    pigment*=vec3(.68,.52,.47);
    pigment=mix(pigment,ink,.83*(1.-smoothstep(.31,.66,p.y+curl)));
    float dabs=length(vec2(fract(10.*p.x+.17)-.5,(p.y-.757+curl)*12.));
    pigment=mix(pigment,pearl,.67*side*(1.-smoothstep(.05,.235,dabs)));
    ${harness(8,.068,".31*smoothstep(.23,.64,mottling)")}`,
  Oryx:`
    float belt=abs(p.y-.703+.21*p.x*p.x+curl);
    float boots=smoothstep(.228,.32,p.y)*(1.-smoothstep(.46,.59,p.y+curl));
    float rein=1.-smoothstep(.009,.026,abs(line+.016));
    float blaze=1.-smoothstep(.013,.03,p.z);
    pigment=mix(pigment,vec3(1.45,1.19,.89)*(value+.121),.88);
    pigment=mix(pigment,pearl,max(face,1.-smoothstep(.29,.37,p.y)));
    pigment=mix(pigment,ink,max(tail,max(boots,(1.-smoothstep(.021,.049,belt))*side)));
    pigment=mix(pigment,ink,max(face*max(rein,blaze),max(crest,.81*throat)));`,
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

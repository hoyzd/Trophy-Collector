import {profiles} from "./profiles.js";
import {decode,randomStream,odds} from "./dna.js";

// Generation 2. Paths are measured in cm relative to the head. Render and
// measure the same sampled curves, including damaged tips and forks.
const distance=(a,b)=>Math.hypot(...a.map((v,i)=>v-b[i]));
const arc=p=>p.slice(1).reduce((n,v,i)=>n+distance(v,p[i]),0);
const round=n=>Math.round(n*10)/10;
function curve(knots,steps=5){
  const path=[knots[0]];
  for(let i=1;i<knots.length;i++){
    const a=knots[i-2]||knots[i-1],b=knots[i-1],c=knots[i],d=knots[i+1]||c;
    for(let j=1;j<=steps;j++){
      const t=j/steps;
      path.push(b.map((v,k)=>v+t*.5*((c[k]-a[k])+t*((2*a[k]-5*v+4*c[k]-d[k])+t*(3*(v-c[k])+d[k]-a[k])))));
    }
  }
  return path;
}
const styles={
  // back sweep, lateral flare, forward hook, twist turns, root radius / length
  Impala:[.44,.29,.44,0,.041], Gazelle:[.32,.19,.16,0,.052],
  Kudu:[.39,.35,.04,1.85,.039], Bongo:[.66,.25,.03,1.08,.054],
  Eland:[.19,.16,0,.65,.065], Sitatunga:[.45,.29,0,1.25,.044],
  Waterbuck:[.46,.21,.38,0,.047],Lechwe:[.54,.32,.31,0,.042],
  Oryx:[.44,.045,0,0,.026],Springbok:[.49,.34,.4,0,.057],
  Duiker:[.5,.08,0,0,.102],Giraffe:[.08,.13,0,0,.165],
};
function permanent(spec,g,d,side){
  const name=spec.name, s=side, horn=g.feature==="Horn";
  const L=g.development*(s===1?g.symmetry:1),w=.75+.5*d.width;
  let path,base,ratio,tip=.035;
  if(styles[name]){
    const [sweep,flare,hook,turns,radius]=styles[name];
    base=[-3,10,s*5];ratio=radius;
    path=Array.from({length:37},(_,i)=>{
      const t=i/36,angle=t*turns*6.283,spiral=turns?(name==="Kudu"?.13:.071)*g.curve:0;
      return [-sweep*t+hook*t**3*g.curve+spiral*Math.sin(angle),t,
        s*(flare*w*(hook?Math.sin(t*2.32):t)+spiral*(1-Math.cos(angle)))];
    });
    if(name==="Giraffe"){tip=.74;base=[-4,17,s*10]}
  }else if(spec.type==="bull"){
    const cape=name==="Buffalo";
    base=[0,17,s*3];ratio=cape?.19:.121;
    path=curve([[0,0,0],[-.04,-.05,s*.27*w],[0,cape?-.21:-.085,s*.58*w],
      [.09,.01,s*.74*w],[.13,g.curve*(cape?.34:.46),s*.54*w]]);
  }else if(name==="Rhino"){
    base=[s===1?34:18,s===1?1:11,0];ratio=.155;
    path=curve([[0,0,0],[.05,.38,0],[.18*g.curve,.98,0]]);
  }else{
    const elephant=name==="Elephant",hippo=name==="Hippo";
    base=elephant?[24,-10,s*16]:hippo?[29,-17,s*14]:[23,-10,s*11];
    ratio=elephant?.056:hippo?.094:.076;
    const end=elephant?[.91,.07*g.curve,s*.17*w]:hippo?[.13,.76,s*.21*w]:
      [name==="Warthog"?-.08:.12,.73,s*.44*w];
    path=curve([[0,0,0],elephant?[.28,-.27,s*.12*w]:[.23,.12,s*.21*w],
      elephant?[.65,-.31*g.curve,s*.19*w]:[.24,.44,s*.36*w],end]);
  }
  // Seat roots on the skull surface even as the body changes size.
  const [, , , ,jaw,b]=profiles[name], unit=g.unit*100;
  const skull=b*(1+.22*(1-g.maturity))*unit;
  if(name==="Rhino")base=[(s>0?.78:.39)*jaw*unit,(s>0?.08:.54)*skull,0];
  else if(!horn && spec.type!=="tall"){
    const elephant=name==="Elephant";
    base=[jaw*unit*(elephant?.74:.72),skull*(elephant?-.59:-.68),s*skull*(elephant?.63:name==="Hippo"?.81:.44)];
  }else if(spec.type==="bull")base=[0,.82*skull,s*skull*.27];
  else base=[-.19*skull,.79*skull,s*.38*skull];
  const length=L*(name==="Rhino"&&s<0?.44:1);
  const scale=length/arc(path);
  return {side:s,kind:horn?"Horn":g.feature,radius:length*ratio*g.girth,tip,
    path:path.map(p=>p.map((v,i)=>base[i]+v*scale))};
}
function antler(spec,g,d,side){
  const elk=spec.name==="Elk",moose=spec.name==="Moose",mule=spec.name==="Mule";
  const r=randomStream(g.seed+"/rack/"+side),year=randomStream(g.seed+"/"+g.year+"/"+side);
  const L=g.development*(side===1?g.symmetry:1),W=(.29+.41*d.width)*L,H=(.56+.78*d.height)*L;
  const radius=g.girth*(moose?.062:elk?.032:.046)*L;
  const palm=moose || d.palm;
  const shape=moose?[[0,0,0],[-.05,.08,.4],[-.16,.16,.9],[-.26,.3,1.35],[-.38,.53,1.48]]:
    elk?[[0,0,0],[-.04,.16,.36],[-.21,.36,.61],[-.48,.51,.78],[-.79,.6,.65]]:
    mule?[[0,0,0],[-.08,.21,.39],[-.11,.38,.79],[-.07,.57,1],[.1,.87,.82]]:
    [[0,0,0],[-.12,.19,.38],[-.06,.29,.83],[.23,.32,1],[.52,.35,.64]];
  const path=curve(shape.map(([x,y,z])=>[x*L*g.curve-g.unit*3,y*H+profiles[spec.name][5]*g.unit*84,side*(g.unit*5+z*W)]),8);
  const beam={side,kind:"Beam",path,radius,palm};
  const parts=[beam];
  const abnormal=g.form==="Non-typical", cactus=g.form==="Cactus";
  const count=Math.max(0,Math.round(((moose?6:elk?5:mule?2:3)-1+3*d.points)*g.branching));
  function branch(start,end,kind,rad,broken=false){
    const mid=start.map((x,i)=>(x+end[i])/2+[.035*L,-.03*L,.036*L*side][i]);
    const path=curve([start,mid,end]);
    if(broken)path.splice(6);
    parts.push({side,kind,radius:rad,path,tip:broken?.53:.02,broken});
    return path;
  }
  for(let i=0;i<count;i++){
    const brow=i===0;
    const frac=brow?.17:.34+.56*(i-1)/Math.max(1,count-2);
    const start=path[Math.round(32*(frac+.025*(r()-.5)))];
    const fork=mule&&!brow;
    const length=(brow?.22:fork?.46:.36)*(.55+.91*d.tine)*L*
      (.83+.28*r())*(.92+.12*year())*(i===count-1&&!fork?.74:1);
    const delta=brow?[elk?.8:.38,.78,-.12]:moose?[.4-i*.14,.59,.57]:
      elk?[.49,1,-.09]:fork?[i===1?.65:-.56,1,.13]:[.27-frac*.45,1,-.14];
    const end=start.map((x,k)=>x+delta[k]*length*(k===2?side:1));
    const broken=g.stage==="Hard" && (g.month>=10||g.month<3) && year()<.035;
    const tine=branch(start,end,brow?"Brow":"Tine",radius*.78,broken);
    if(!broken&&(fork || cactus || (abnormal&&i===1&&d.fork>.31))){
      const fused=!fork&&!cactus&&d.fork>.69;
      branch(tine[4],fused?tine[9]:[end[0]-.43*length,end[1]-.07*length,end[2]+side*.23*length],
        fused?"Fused":"Split",radius*.48);
    }
    if(cactus)branch(tine[3],[start[0]+length*.48,start[1]+length*.37,start[2]+side*.24*length],"Extra",radius*.58);
  }
  if(abnormal && count>1 && (side<0||d.abnormal>.8)){
    const p=path[21];
    branch(p,[p[0]-.13*L,p[1]-.31*L,p[2]+side*.11*L],"Drop",radius*.71);
  }
  return parts;
}
export function formation(spec,g,onlySide){
  if(!g.development)return [];
  return (onlySide?[onlySide]:[-1,1]).flatMap(side=>{
    const d=decode(g.dna);
    return spec.type==="deer"?antler(spec,g,d,side):permanent(spec,g,d,side);
  });
}
export function measure(parts){
  const lengths=parts.map(p=>arc(p.path)),primary=parts.map((p,i)=>p.kind==="Beam"||p.kind==="Horn"||p.kind==="Tusk"||p.kind==="Ossicone"?i:-1).filter(i=>i>=0);
  const z=parts.flatMap(p=>p.path.map(v=>v[2]));
  const tines=lengths.filter((n,i)=>!primary.includes(i)&&parts[i].kind!=="Fused"&&n>=2.54);
  const totals=[-1,1].map(side=>parts.reduce((n,p,i)=>p.side===side?n+lengths[i]:n,0));
  return {length:round(Math.max(...primary.map(i=>lengths[i]))),spread:round(Math.max(...z)-Math.min(...z)),
    mass:round(primary.reduce((n,i)=>n+2*Math.PI*parts[i].radius,0)),
    points:tines.length+primary.filter(i=>parts[i].kind==="Beam" && lengths[i]>=2.54).length,
    longest:round(Math.max(0,...tines)),total:round(totals[0]+totals[1]),
    difference:round(Math.abs(totals[0]-totals[1])),
    segments:parts.map((p,i)=>[p.side,p.kind,round(lengths[i]),!!p.broken])};
}
export function develop(spec,g,d,reference,quality,condition){
  const deer=spec.type==="deer",female=g.sex==="Female";
  if(!reference || (female && (deer||["Impala","Kudu","Waterbuck","Lechwe","Sitatunga"].includes(spec.name))))return;
  const tusk=["elephant","pig","hippo"].includes(spec.type);
  g.feature=deer?"Antler":tusk?"Tusk":spec.type==="tall"?"Ossicone":"Horn";
  const cactus=g.forced==="Cactus" || deer&&d.velvet&&["Whitetail","Mule"].includes(spec.name);
  const shed=spec.name==="Moose"?0:spec.name==="Elk"?2:1;
  const m=g.month;
  g.stage=!deer?"Permanent":cactus?"Velvet":m>=shed&&m<3?"Shed":m>=3&&m<8?"Velvet":m===8?"Polishing":"Hard";
  const growth=g.stage==="Shed"?0:g.stage==="Velvet"&&!cactus?(m-2)/5:1;
  const abnormal=g.forced==="Non-typical" || g.forced!=="Typical" && randomStream(g.seed+"/form")()<odds.abnormal*(.2+1.6*d.abnormal);
  g.form=deer?(cactus?"Cactus":abnormal||d.palm?"Non-typical":"Typical"):"Permanent";
  g.branching=Math.min(1,g.maturity**1.45*growth**1.6*(.91+.33*quality));
  g.symmetry=1-(1-d.balance)*(abnormal?.46:.13);
  g.girth=.84+.48*d.mass+.39*quality;
  g.curve=.68+.65*d.curl;
  const annual=deer?.96+.08*randomStream(g.seed+"/season/"+g.year)():1;
  const age=deer?g.maturity**1.28*g.vigor:tusk?.12+.88*Math.sqrt(g.maturity):.14+.86*g.maturity;
  g.development=reference*(.68+.44*d.beam+.61*quality)*condition*age*growth*annual*(female?.68:1);
  if(deer && g.age<1)g.development=0;
  if(!g.development)return;
  const metrics=measure(formation(spec,g));
  g.length=metrics.length;
  g.scale=g.length/reference;
  g.metrics=metrics;
  // Game index, not an official scoring system. Include measured asymmetry.
  const raw=metrics.total+metrics.spread*.42+metrics.mass*.9-metrics.difference*.24;
  const norm=deer?(spec.name==="Moose"?6.2:5.15):spec.type==="bull"?3.8:spec.type==="rhino"?2.45:2.85;
  g.score=Math.round(16+96*raw/(reference*norm));
}

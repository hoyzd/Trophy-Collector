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
  // The animated jaw's canine sockets are narrower than the legacy
  // skull. Use their true spacing in both the score and the visible pair.
  if(name==="Hippo"&&g.dentition===2)base[2]=s*.083*(.5+.5*g.chest)*unit;
  if(name==="Elephant"&&g.dentition===2)base[2]=s*.136*(.5+.5*g.chest)*unit;
  const length=L*(name==="Rhino"&&s<0?.44:1);
  const scale=length/arc(path);
  return {side:s,kind:horn?"Horn":g.feature,radius:length*ratio*g.girth,tip,
    path:path.map(p=>p.map((v,i)=>base[i]+v*scale))};
}
// Revision 3 uses a low, wrapping beam with a forward, inward hook.
// cm in skull space. Keep the revision on the phenotype, including sheds.
function whitetail(g,d,side){
  const r=randomStream(g.seed+"/beam3/"+side);
  const y=randomStream(g.seed+"/"+g.year+"/wear/"+side);
  const L=g.development*(side>0?g.symmetry:1);
  const width=L*(.202+.265*d.width),rise=L*(.215+.19*d.height);
  const F=L*(.42+.19*d.curl),skull=profiles.Whitetail[5]*g.unit*84;
  const radius=(.029+.006*d.mass)*g.girth*L;
  const hook=.47+.28*d.curl+.05*r();
  const beam=curve([[0,0,0],[-.054,.32,.22],[-.079,.63,.52],[-.045,.83,.81],
    [.105,.995,.984],[.336,1.032,1.01],[.63,.99,.948],[.873,.972,hook+.115],
    [1,1.07+.105*r(),hook-.11]].map(([x,h,z])=>
      [x*F-3*g.unit,h*rise+skull,side*(z*width+5*g.unit)]),7);
  const parts=[{side,kind:"Beam",path:beam,radius,palm:d.palm}];
  const cactus=g.form==="Cactus",odd=g.form==="Non-typical";
  const count=Math.round((2.14+3.13*d.points)*g.branching);
  function add(kind,path,size,broken=false){
    if(broken)path.splice(8+Math.floor(y()*7));
    parts.push({side,kind,path,broken,radius:radius*size,tip:broken?.56:.043});
  }
  for(let i=0;i<count;i++){
    const brow=i===0;
    const t=brow?.167:.421+.401*(i-1)/Math.max(1,count-2);
    const start=beam[Math.round((t+(r()-.5)*.046)*(beam.length-1))];
    const length=L*(brow?.199:.305)*(.73+.65*d.tine)*(.89+.24*r())*(.94+.12*y())*
      (brow?1:1-.38*((i-1)/Math.max(1,count-2))**2);
    const lean=brow?.72:.17-.33*t+.19*(r()-.5);
    const bend=brow?-.26:-.12-.15*r();
    const tine=curve([[0,0,0],[lean*.15-.066,.302,.029],[lean*.52-.036,.698,bend*.271],
      [lean,brow?.84:1,bend]].map(([x,h,z])=>
        [start[0]+length*x,start[1]+length*h,start[2]+side*length*z]),7);
    const broken=g.stage==="Hard" && (g.month>=10 || g.month<3) && y()<.035;
    add(brow?"Brow":"Tine",tine,brow?.68:.806-.047*i,broken);
    if(!broken && (cactus || odd && i===1 && d.fork>.31)){
      const p=tine[8],end=tine.at(-1);
      const fused=!cactus && d.fork>.69;
      add(fused?"Fused":"Split",curve([p,[p[0]-.19*length,p[1]+.24*length,p[2]+side*.08*length],
        fused?tine[20]:[end[0]-.31*length,end[1]-.11*length,end[2]+side*.123*length]]),.49);
    }
    if(cactus)add("Extra",curve([tine[4],[start[0]+.25*length,start[1]+.31*length,start[2]+side*.25*length],
      [start[0]+.39*length,start[1]+.49*length,start[2]+side*.24*length]]),.54);
  }
  if(odd && count>1 && (side<0||d.abnormal>.8)){
    const [x,h,z]=beam[34];
    add("Drop",curve([[x,h,z],[x-.063*L,h-.118*L,z+side*.053*L],[x-.051*L,h-.293*L,z+side*.032*L]]),.739);
  }
  return parts;
}

export function boneRadius(p,t){
  const beam=p.kind==="Beam", tip=p.tip??.047;
  const taper=beam?1-.186*t-.814*t**4.9:(1-t)**.63;
  const burr=beam? .327*Math.exp(-(((t-.037)/.027)**2)):.35*Math.exp(-((t/.16)**2));
  return p.radius*(tip+(1-tip)*taper+burr);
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
    if(spec.name==="Whitetail" && g.rack===3)return whitetail(g,d,side);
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
  const norm=deer?(spec.name==="Moose"?6.2:5.15):spec.type==="bull"?3.8:spec.type==="rhino"?2.45:spec.type==="hippo"&&g.dentition===2?2.54:2.85;
  g.score=Math.round(16+96*raw/(reference*norm));
}

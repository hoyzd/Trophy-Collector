import {muskoxHornParts,muskoxReviewScore} from "./v4MuskoxReview.js";
import {caribouAntlerStage,caribouReviewParts,caribouReviewScore} from "./v4CaribouReview.js";
import {mountainGoatReviewParts,mountainGoatReviewScore} from "./v4MountainGoatReviewHorn.js";
import {bighornReviewParts,bighornReviewScore,bighornReviewRadius} from "./v4BighornReviewHorn.js";
import {pronghornSheathPair,pronghornSheathStage} from "./v4ExpansionPronghorn.js";
import {profiles} from "./profiles.js";
import {decode,randomStream,odds} from "./dna.js";
import {variationIntent} from "./v4WildlifeFoundation.js";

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
// Farm revision 1. Paired alleles control the general architecture. A
// separate stream for seasonal wear leaves all branch sockets in place.
function anomaly(d){
  const tail=2*(1-d.potential)**2;
  return Math.max(0,Math.log10(.0025/Math.max(tail,1/196608))/2.69);
}
function farmBeam(g,d,side){
  const r=randomStream(g.seed+"/ohio1/"+side);
  const wear=randomStream(g.seed+"/"+g.year+"/chips/"+side);
  const L=g.development*(side>0?g.symmetry:1);
  const base=profiles.Whitetail[5]*g.unit*84;
  const radius=L*(.028+.006*d.mass)*g.girth;
  const anomalySize=anomaly(d)*g.branching;
  const odd=g.form!=="Typical";
  const spike=g.age<1.9 || g.branching<.18;
  const width=(.15+.37*d.width+.06*anomalySize)*(.95+.1*r());
  const rise=.14+.32*d.height,reach=.36+.28*d.beam;
  const hook=.2+.57*d.curl, sweep=.018+.25*d.curl;
  const knots=spike?[[0,0,0],[-.08,.23/rise,.15],[-.11,.48/rise,.36],[.05,.78/rise,.55]]:
    [[0,0,0],[-sweep*.67,.29,.18],[-sweep,.61,.49],[-sweep*.5,.86,.8],
    [.12,1,.98],[.38,1+(.5-d.curl)*.28,1],[.64,.94,.98-hook*.16],
    [.89,.88+.2*d.height,.92-hook*.46],[1,1.04+.22*r(),.86-hook*.85]];
  const beam=curve(knots.map(([x,h,z])=>[L*reach*x-3*g.unit,base+h*L*rise,side*(5*g.unit+z*L*width)]),7);
  const parts=[{side,kind:"Beam",path:beam,radius,palm:d.palm&&!spike}];
  if(spike)return parts;
  function branch(kind,start,x,h,z,size,damaged=false){
    const path=curve([[0,0,0],[x*.18-.016,h*.33,z*.06+.014],[x*.51-.013,h*.71,z*.43],[x,h,z]]
      .map(([u,v,w])=>[start[0]+L*u,start[1]+L*v,start[2]+side*L*w]),7);
    if(damaged)path.splice(8+Math.floor(8*wear()));
    parts.push({side,kind,path,radius:radius*size,broken:damaged,tip:damaged?.55:.04});
    return path;
  }
  const count=Math.round((1.93+3.62*d.points+1.48*anomalySize+(r()-.5)*(1.25-d.balance))*g.branching);
  const split=g.form==="Cactus" || odd && (anomalySize>.16 || d.fork>.38);
  for(let i=0;i<count;i++){
    const brow=i===0;
    const rank=(i-1)/Math.max(1,count-2);
    const socket=brow?8+Math.floor(4*r()):Math.round(22+24*rank+(r()-.5)*2.8);
    const length=(brow?.092+.18*d.fork:(.18+.22*d.tine)*(1-.4*rank**2))*(.83+.34*r())*(1+.22*anomalySize);
    const broken=g.stage==="Hard" && (g.month>=10 || !g.month) && wear()<.035;
    const stem=branch(brow?"Brow":"Tine",beam[socket],length*(brow?.78:.21-.34*rank+.24*(r()-.5)),
      length,length*(brow?-.24:-.07-.27*r()),brow?.65:.79-.04*i,broken);
    if(broken || !split)continue;
    if(i===1 && d.fork>.8 && anomalySize<.25){
      const p=stem[6];
      parts.push({side,kind:"Fused",path:curve([p,[p[0]-.065*L,p[1]+.1*L,p[2]+side*.04*L],stem[19]]),radius:radius*.46});
    }else if(g.form==="Cactus" || i===1 || r()<.16+.78*anomalySize){
      branch("Split",stem[7],brow?-.054:-.105,length*(.43+.25*r()),.056,.47);
    }
  }
  if(odd && count>=2){
    if(side<0 || d.abnormal>.64 || anomalySize>.18)
      branch("Drop",beam[30+Math.floor(11*r())],-.05,-(.14+.16*r()+.08*anomalySize),.073,.67);
    const extras=Math.floor(.3+d.abnormal+4.5*anomalySize+r());
    for(let j=0;j<extras;j++){
      const socket=12+Math.round(33*(j+r()*.55)/extras);
      branch(j%2?"Sticker":"Kicker",beam[socket],(r()-.65)*.18,(r()-.38)*.245,.073+.105*r(),.42+.13*r());
    }
  }
  if(g.farmRack===2 && odd)separateTips(parts);
  return parts;
}

// Rotate crowded side shoots about their actual socket. Rigid rotations
// preserve arc length. Keep fork sockets, burrs and fused bridges fixed.
// Only test non-typical sides and never do this work in the animation loop.
function separateTips(parts){
  for(const [index,p] of parts.entries()){
    const stem=p.kind==="Tine";
    if(stem ? p.broken || parts[index+1]?.kind==="Fused" :
        !["Kicker","Sticker","Split"].includes(p.kind))continue;
    // The lower stem carries its fork at sample 7. Only deflect above it.
    const pivot=stem?10:0;
    const [x,y,z]=p.path[pivot];
    function room(point){
      let gap=Infinity;
      for(const other of parts){
        if(other===p)continue;
        const path=other.path;
        for(let i=0;i<path.length;i++){
          const v=path[i];
          const d2=(point[0]-v[0])**2+(point[1]-v[1])**2+(point[2]-v[2])**2;
          if(d2>(other.radius*1.5+1.5)**2)continue;
          gap=Math.min(gap,Math.sqrt(d2)-boneRadius(other,i/(path.length-1)));
        }
      }
      return gap;
    }
    const tip=p.path.at(-1);
    let best=room(tip),chosen;
    if(best>=.8)continue;
    for(const angle of [.24,-.24,.48,-.48,.74,-.74]){
      const c=Math.cos(angle),s=Math.sin(angle);
      for(const [i,j] of [[1,2],[0,2],[0,1]]){
        const rotate=([u,v,w])=>{
          const a=[u-x,v-y,w-z];
          [a[i],a[j]]=[c*a[i]-s*a[j],s*a[i]+c*a[j]];
          return [x+a[0],y+a[1],z+a[2]];
        };
        const end=rotate(tip);
        if(stem || p.kind==="Split" ? end[1]<=y : (end[2]-z)*p.side<.1)continue;
        const gap=room(end);
        if(gap>best){best=gap;chosen=rotate}
      }
      if(best>=1.2)break;
    }
    if(chosen)p.path=p.path.map((v,i)=>i<=pivot?v:chosen(v));
  }
}

// Approximate gross inches. Four girths on each beam, net inner span,
// beam arcs and measurable points. Do not count bridges as free tips.
function scoreFarm(g,parts){
  let inside=0,girth=0,total=0;
  const measuredSides=new Set();
  for(const p of parts){
    const n=arc(p.path);
    if(p.kind==="Beam"){
      total+=n;
      // A secondary beam contributes length, not another four girths or span.
      if(measuredSides.has(p.side))continue;
      measuredSides.add(p.side);
      inside+=Math.max(...p.path.map((v,i)=>Math.abs(v[2])-boneRadius(p,i/(p.path.length-1))));
      for(const t of [.155,.335,.515,.695])girth+=2*Math.PI*boneRadius(p,t);
    }else if(n>=2.54 && p.kind!=="Fused")total+=n;
  }
  g.inside=round(inside);
  g.circumferences=round(girth);
  g.score=Math.round((total+inside+girth)/2.54);
  g.tier=g.score>=220?4:g.score>=165?3:g.score>=140?2:g.score>=120?1:0;
}
function whitetail(g,d,side){
  if(g.farmRack)return farmBeam(g,d,side);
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
  if(p.bighornHornRevision===1||p.mountainGoatHornRevision===1)return bighornReviewRadius(p,t);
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
const hasVariation=(g,trait)=>g.mutationVersion===1&&variationIntent(g.variationDNA,{species:"Animal",structure:g.feature,body:true,coat:true}).includes(trait);
function doubleBeam(g){return g.feature==="Antler"&&g.age>=2&&g.branching>=.35&&g.development>=12&&hasVariation(g,"Double main beam")}
function secondBeam(parts,g,side){
  if(!doubleBeam(g)||side!==(parseInt(g.seed.slice(-2),16)%2?1:-1))return parts;
  const primary=parts.find(p=>p.kind==="Beam");if(!primary)return parts;
  const root=primary.path[0],length=arc(primary.path),radius=primary.radius;
  // A distinct pedicle and shorter, outward-curving beam, with its own path.
  // The same part is rendered, measured and archived by existing consumers.
  const path=primary.path.map((v,i)=>{const t=i/(primary.path.length-1);return [root[0]+(v[0]-root[0])*.62-radius*1.6,root[1]+(v[1]-root[1])*.73+length*.14*t,root[2]+(v[2]-root[2])*.72+side*(radius*1.8+length*.17*t)];});
  return [...parts,{side,kind:"Beam",path,radius:radius*.62,tip:.047}];
}
export function formation(spec,g,onlySide){
  if(!g.development)return [];
  if(spec.name==="Musk ox"&&g.muskoxHornRevision===1)return muskoxHornParts(g,onlySide,curve);
  if(spec.name==="Caribou"&&[1,2].includes(g.caribouAntlerRevision))return caribouReviewParts(g,onlySide,curve);
  if(spec.name==="Mountain goat"&&g.mountainGoatHornRevision===1)return mountainGoatReviewParts(g,onlySide);
  if(spec.name==="Bighorn sheep"&&g.bighornHornRevision===1)return bighornReviewParts(g,onlySide);
  if(spec.name==="Pronghorn"&&g.sheathRevision===1){
    const roots={[-1]:[-2*g.unit,8*g.unit,-4.8*g.unit*g.chest],[1]:[-2*g.unit,8*g.unit,4.8*g.unit*g.chest]};
    return pronghornSheathPair({...g,development:g.sheathLength},roots).filter(p=>!onlySide||p.side===onlySide);
  }
  return (onlySide?[onlySide]:[-1,1]).flatMap(side=>{
    const d=decode(g.dna);
    if(spec.name==="Whitetail" && g.rack===3)return secondBeam(whitetail(g,d,side),g,side);
    return spec.type==="deer"?secondBeam(antler(spec,g,d,side),g,side):permanent(spec,g,d,side);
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
  if(spec.name==="Musk ox"&&spec.reviewOnly===true){
    const female=g.sex==="Female",age=Math.max(0,g.age),growth=age<.40?0:Math.min(1.04,(1-Math.exp(-(age-.40)/(female?1.65:2.35)))/(1-Math.exp(-(5.6)/(female?1.65:2.35))));
    g.muskoxHornRevision=1;g.feature="Horn";g.stage="Permanent";g.form="Permanent";g.branching=0;
    g.symmetry=.91+.09*d.balance;g.girth=(.83+.30*d.mass+.15*quality)*(female?.85:1);g.curve=.80+.40*d.curl;
    g.development=reference*(.76+.32*d.beam+.16*quality)*(female?.57:1)*growth;
    if(g.development){const m=measure(formation(spec,g));g.metrics=m;g.length=m.length;g.scale=m.length/(female?39:reference);g.score=muskoxReviewScore(m);}
    return;
  }
  if(spec.name==="Caribou"&&spec.reviewOnly===true){
    const female=g.sex==="Female",stage=caribouAntlerStage(g.month,g.sex,g.age);
    g.caribouAntlerRevision=spec.caribouReviewRevision===2?2:1;g.feature="Antler";g.stage=stage.stage;
    const abnormal=!female&&g.age>=2&&randomStream(g.seed+"/rangifer-form")()<odds.abnormal*(.2+1.6*d.abnormal);
    g.form=abnormal?"Non-typical":"Typical";
    g.branching=Math.min(1,g.maturity**1.1*stage.growth**1.3);
    g.symmetry=1-(1-d.balance)*(abnormal?.30:.10);
    g.girth=(.85+.38*d.mass+.16*quality)*(female?.84:1);g.curve=.80+.40*d.curl;
    const annual=.95+.10*randomStream(g.seed+"/rangifer-year/"+g.year)();
    g.development=reference*(.68+.42*d.beam+.35*quality)*condition*Math.min(1,g.maturity**.92)*g.vigor*stage.growth*annual*(female?.47:1);
    if(g.development){const m=measure(formation(spec,g));g.metrics=m;g.length=m.length;g.scale=m.length/(female?47:reference);g.score=caribouReviewScore(m,g.sex);}
    return;
  }
  if(spec.name==="Mountain goat"&&spec.reviewOnly===true){
    const female=g.sex==="Female",age=Math.max(0,g.age),growth=Math.min(1.035,(1-Math.exp(-Math.max(0,age-.14)/1.5))/(1-Math.exp(-(4-.14)/1.5)));
    g.mountainGoatHornRevision=1;g.feature="Horn";g.stage="Permanent";g.form="Permanent";g.branching=0;
    g.symmetry=.94+.06*d.balance;g.girth=female?.64+.25*d.mass+.08*quality:.85+.4*d.mass+.1*quality;g.curve=(.82+.42*d.curl)*(female?.84:1);
    g.development=reference*(.73+.37*d.beam+.20*quality)*growth*(female?.985:1);
    if(g.development>0){const m=measure(formation(spec,g));g.metrics=m;g.length=m.length;g.scale=m.length/reference;g.score=mountainGoatReviewScore(m);}
    return;
  }
  if(spec.name==="Bighorn sheep"&&spec.reviewOnly===true){
    // Permanent horns accumulate from birth, not annual shedding. Fixed
    // inherited target and age curve avoid reroll/shrink on season switches.
    // Future persistent damage/nutrition snapshots remain a release gate.
    const female=g.sex==="Female",age=Math.max(0,g.age),limit=female?4.5:8;
    const growth=Math.min(1.04,(1-Math.exp(-Math.max(0,age-.14)/(female?1.65:2.85)))/(1-Math.exp(-(limit-.14)/(female?1.65:2.85))));
    g.bighornHornRevision=1;g.feature="Horn";g.stage="Permanent";g.form="Permanent";
    g.symmetry=.92+.08*d.balance;g.girth=.82+.37*d.mass+.14*quality;g.curve=.80+.37*d.curl;
    g.branching=0;g.development=reference*(.69+.40*d.beam+.18*quality)*growth*(female?.285:1);
    if(g.development>0){const m=measure(formation(spec,g));g.metrics=m;g.length=m.length;g.scale=m.length/(female?25:reference);g.score=bighornReviewScore(m,g.sex);}
    return;
  }
  if(spec.name==="Pronghorn"){
    // Annual keratin sheath is a species-specific extension of the
    // canonical physical phenotype → measured geometry → score path.
    const stage=pronghornSheathStage(g.month,g.sex),female=g.sex==="Female";
    g.sheathRevision=1;g.feature="Horn";g.form="Annual sheath";g.stage=stage.stage;
    g.hasSheaths=!female||d.width<.61;
    g.girth=.82+.34*d.mass+.20*quality;g.curve=.72+.62*d.curl;
    g.symmetry=1-(1-d.balance)*.13;g.branching=female?0:Math.min(1,g.maturity**1.2);
    const annual=.95+.10*randomStream(g.seed+"/sheath/"+g.year)();
    g.sheathLength=female?Math.min(5,(1.4+3.1*d.beam)*g.maturity):
      Math.min(100,reference*(.60+.44*d.beam+.48*quality)*condition*g.maturity**.80*g.vigor*annual);
    g.development=g.age>=.5&&g.hasSheaths?g.sheathLength*stage.growth:0;
    if(g.development){
      const parts=formation(spec,g);if(!parts.length){g.development=0;return;}
      const m=measure(parts);g.metrics=m;g.length=m.length;g.scale=m.length/reference;
      if(!female)g.score=Math.round(16+90*(m.total+.74*m.mass+.12*m.spread-.24*m.difference)/(reference*2.8));
    }
    return;
  }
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
  if(g.farmRack){
    const extra=anomaly(d)*g.branching;
    if(extra>0 && !cactus)g.form="Non-typical";
    if(g.age<1.9 || g.branching<.18)g.form=cactus?"Cactus":"Typical";
    g.girth*=.87+.08*extra;
    g.development*=.94+.07*extra;
  }
  if(doubleBeam(g)&&!cactus)g.form="Non-typical";
  if(!deer&&hasVariation(g,"Unusual permanent structure"))g.curve*=d.curl>.5?1.25:.8;
  const parts=formation(spec,g);
  const metrics=measure(parts);
  g.length=metrics.length;
  g.scale=g.length/reference;
  g.metrics=metrics;
  if(g.farmRack)return scoreFarm(g,parts);
  // Game index, not an official scoring system. Include measured asymmetry.
  const raw=metrics.total+metrics.spread*.42+metrics.mass*.9-metrics.difference*.24;
  const norm=deer?(spec.name==="Moose"?6.2:5.15):spec.type==="bull"?3.8:spec.type==="rhino"?2.45:spec.type==="hippo"&&g.dentition===2?2.54:2.85;
  g.score=Math.round(16+96*raw/(reference*norm));
}

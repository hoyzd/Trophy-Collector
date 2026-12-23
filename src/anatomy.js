import {muskoxHornSection} from "./v4MuskoxReview.js";
import {profiles} from "./profiles.js";
import * as T from "../vendor/three.module.min.js";
import {formation,boneRadius} from "./trophy.js";
import {stampRenderedCrown} from "./v4RenderedCrown.js";
import {decode,randomStream} from "./dna.js";
import {facialMark,facialPigment} from "./v4WildlifeFoundation.js";

const V=T.Vector3,materials=new Map();
function surface(color){
  if(typeof color!=="string")return color;
  if(!materials.has(color))materials.set(color,new T.MeshStandardMaterial({
    color,roughness:color==="#130e09"?.19:.85,vertexColors:true}));
  return materials.get(color);
}
function attach(parent,x=0,y=0,z=0){
  const g=new T.Group();
  parent.add(g);g.position.set(x,y,z);
  return g;
}
// Parallel-transport cross sections along the spine. Each row gives
// x,y,z, depth in the sagittal plane, lateral half width. Indexed UV seam.
// Keep the same UVs and centerlines. A second index buffer skips alternating
// vertices around each ring and preserves every beam, joint and tip.
function distanceMesh(geo,n,last){
  const low=new T.BufferGeometry();
  for(const [key,attr] of Object.entries(geo.attributes))low.setAttribute(key,attr);
  const indices=[];
  for(let i=1;i<=last;i++)for(let j=0;j<n;j+=2){
    const k=i*(n+1)+j,h=k-n-1,d=Math.min(2,n-j);
    indices.push(h,h+d,k+d,h,k+d,k);
  }
  low.setIndex(indices);
  return low;
}
export function loft(parent,mat,rows,zone="Body",n=12,finish="",mark=null){
  const vertices=[],indices=[],uv=[],colors=[];
  const points=rows.map(row=>new V(...row)),last=rows.length-1;
  let lateral=new V(0,0,1);
  rows.forEach((row,i)=>{
    const tangent=points[Math.min(last,i+1)].clone().sub(points[Math.max(0,i-1)]).normalize();
    if(zone==="Torso" || (zone==="Head" && rows.length===11 && !finish))tangent.set(1,0,0);
    if(Math.abs(tangent.dot(lateral))>.999)lateral.set(1,0,0);
    const up=lateral.clone().cross(tangent).normalize();
    lateral=tangent.clone().cross(up).normalize();
    for(let j=0;j<=n;j++){
      const a=2*Math.PI*j/n,t=i/last, c=-Math.cos(a),s=-Math.sin(a);
      const bark=finish==="beam"||finish==="branch";
      const groove=bark&&(1-t)*Math.sin(7*a+.31*Math.cos(3*a+t*5)+t*2);
      const ridge=bark?1+.036*groove:finish==="bone"?1+.05*Math.sin(7*a+t)+.035*Math.cos(i*2.9):finish==="muskoxHorn"?1+(1-t)*.028*Math.sin(11*a+.25*Math.sin(t*9))+ .014*Math.cos(i*2.1):1;
      const p=points[i].clone().addScaledVector(up,row[3]*c*ridge).addScaledVector(lateral,(row[4]??row[3])*s*ridge);
      vertices.push(...p.toArray());uv.push(t,j/n);
      const tone=finish==="muskoxHorn"?(.75+.19*Math.sin(Math.PI*t)-.35*t**5+.03*Math.sin(11*a+t*11)):finish==="bone"?.55+.42*t+.09*Math.sin(i*2.9):finish==="mane"?1+.34*Math.cos(11*a):.96-.21*c+.24*Math.max(0,-c)**4;
      if(bark){
        const weather=(finish==="beam"?.24:.54)+.47*t+.29*t**4+.062*groove;
        colors.push(weather,weather*(.8+.2*t),weather*(.67+.33*t));
      }else if(mark)colors.push(...facialPigment(mark,t,a).map(v=>v*tone));
      else colors.push(tone,tone,tone);
      if(i && j){
        const k=i*(n+1)+j,h=k-n-1;
        indices.push(h-1,h,k,h-1,k,k-1);
      }
    }
  });
  const geo=new T.BufferGeometry();
  for(const [key,data,count] of [["position",vertices,3],["uv",uv,2],["color",colors,3]])geo.setAttribute(key,new T.Float32BufferAttribute(data,count));
  geo.setIndex(indices);geo.computeVertexNormals();
  const normals=geo.attributes.normal;
  for(let i=0;i<=last;i++){
    const k=i*(n+1),normal=new V().fromBufferAttribute(normals,k).add(new V().fromBufferAttribute(normals,k+n)).normalize();
    for(const j of [k,k+n])normals.setXYZ(j,...normal.toArray());
  }
  const o=new T.Mesh(geo,surface(mat));
  o.userData.zone=zone;
  o.userData.loft=true;
  o.userData.rings=[n,last];
  parent.add(o);
  return o;
}
export function crown(head,s,g,boss=false,side){
  const scale=1/(100*s.size*g.size*(boss?1.19:1));
  const parts=formation(s,g,side);
  const root=attach(head);
  root.scale.setScalar(scale);
  for(const p of parts){
    const beam=p.kind==="Beam",antler=g.feature==="Antler";
    const ivory=p.kind==="Tusk"||s.type==="rhino";
    const color=ivory?"#efdfbb":g.stage==="Velvet"?"#87715a":g.stage==="Polishing"?"#a47950":
      antler?"#d2b78d":s.name==="Musk ox"?"#b5a28b":s.type==="tall"?"#755237":"#534739";
    const rows=p.path.map((v,i)=>{
      const t=i/(p.path.length-1);
      if(s.name==="Musk ox"&&g.muskoxHornRevision===1)return [...v,...muskoxHornSection(p,t,g)];
      const radius=g.rack===3?boneRadius(p,t):p.radius*((1-t)**(beam?.57:.76)*(1-(p.tip??.025))+(p.tip??.025));
      const palm=p.palm?Math.sin(Math.PI*t)**2*p.radius*(s.name==="Caribou"?2.0:3.1):0;
      const burr=g.rack===3?1:beam&&i===1?1.34:!beam&&i===0?1.19:1;
      return [...v,radius*burr+palm,radius*burr];
    });
    if(p.broken || p.tip>.3)rows.push([...p.path.at(-1).map((x,k)=>x+(x-p.path.at(-2)[k])*.08),.01]);
    const mesh=loft(root,color,rows,"Head",beam||!antler?16:9,
      s.name==="Musk ox"&&g.muskoxHornRevision===1?"muskoxHorn":g.rack===3?(beam?"beam":"branch"):"bone");
    mesh.userData.part=p.kind;
  }
  stampRenderedCrown(root,s,g,parts,{source:"loft",sideOnly:side});
  return root;
}
const section=(rows)=>rows.map(([x,y,h,w])=>[x,y,0,h,w]);
// Foot silhouettes follow species and limb rather than a generic toe count.
// Geometry stays on the existing articulated foot socket; no changes to
// trophy measurement, skeletal hierarchy or historical rack geometry.
export function footAnatomy(spec,front){
 const t=spec.type;
 if(t==="elephant")return {kind:"pad",lengths:[1],nails:front>0?4:3,spread:0,length:1.3};
 if(t==="rhino")return {kind:"hoof",lengths:[.77,1,.77],spread:.66,length:1.25};
 if(t==="hippo")return {kind:"hoof",lengths:[.8,1,1,.8],spread:.58,length:1.24};
 if(t==="cat"||t==="mane")return {kind:"paw",lengths:[.8,1,1,.8],spread:.52,length:1.48};
 if(t==="croc")return {kind:"claw",lengths:front>0?[.68,.9,1,.88,.63]:[.72,1,.92,.7],spread:.64,length:1.55,claws:3};
 if(t==="bird")return {kind:"claw",lengths:[1,.63],spread:.73,length:2.4,claws:1};
 if(spec.name==="Zebra")return {kind:"hoof",lengths:[1],spread:0,length:1.2};
 return {kind:"hoof",lengths:[1,1],spread:.75,length:1.18};
}
export function anatomy(scene,s,boss,g,skin,oval){
  const t=s.type,name=s.name,d=decode(g.dna),r=randomStream(g.seed+"/details");
  const cat=["mane","cat"].includes(t),bird=t==="bird",croc=t==="croc",ele=t==="elephant";
  const stout=["hippo","rhino","elephant"].includes(t);
  const root=attach(scene),body=attach(root),ears=[],legs=[],detail=[];
  const initial=profiles[name];
  let [w,h,y,rise,jaw,b,f]=initial;
  w*=g.frame;h*=g.chest;b*=1+.22*(1-g.maturity);
  const dark=g.coat==="Albino"?"#ca9285":"#28211e",cream="#ecd5ad";
  const slope=["bull","tall","rhino"].includes(t)||name==="Moose"?.17:0;
  const tuck=cat?.36:stout?.035:.16;
  const torso=loft(body,skin,section([
    [-1.03,.02,.012,.014],[-.98,.04,.46,.42],[-.86,.06,.8,.77],[-.7,.08,.93,.92],
    [-.49,.06,.89,.84],[-.32,tuck*.52,.81-tuck*.33,.72],[-.13,tuck*.22,.91-tuck*.21,.78],
    [.12,-.04,1,.89],[.36,-.02,1.045,.93],[.53,.05+slope,1.09+slope,.95],
    [.68,.04+slope,.99+slope,.85],[.81,.018,.79,.7],[.91,0,.52,.52],[.963,0,.21,.25],[.97,0,.005,.01]
  ]),"Torso",22);
  torso.position.y=y;torso.scale.set(w,h,h*(croc?1.45:cat?.77:.82));
  const dx=bird?.19:croc?.51:cat?.45:stout?.48:t==="tall"?.6:.31;
  const neck=attach(body,w*.64,y+h*.32);
  const neckBase=bird?.108:cat?.208:Math.max(h*.73,b*1.25);
  const neckMat=(name==="Elk"||name==="Moose")&&g.coat==="Natural"?"#523826":skin;
  loft(neck,neckMat,[[-.2,-.08,0,neckBase*.58,neckBase*.58],[0,0,0,neckBase*1.08,neckBase],
    [dx*.36,rise*.29,0,neckBase*.92,neckBase*.78],[dx*.71,rise*.67,0,b*(bird?.64:1.08),b*(bird?.63:.87)],
    [dx,rise,0,b*.85,b*.79]],"Neck",16);
  const head=attach(neck,dx,rise);
  const lip=croc?-.27:bird?0:cat?-.43:stout?-.37:-.84;
  const wide=croc?1.25:ele?1.07:t==="hippo"?1.02:bird?.34:cat?.73:.56;
  const skull=section([[-.76,0,.07,.1],[-.61,.05,.67,.7],[-.26,.04,1,.92],[.07,.07,1.03,.96],
    [.48,.02,.91,.89],[.74,-.11,.76,.79]]).map(([x,y,z,a,c])=>[x*b,y*b,0,a*b,c*b]);
  for(const [x,k,q] of [[.49,.52,.93],[.71,.83,.88],[.9,.98,1],[.99,1,.77],[1,1,.02]])
    skull.push([jaw*x,lip*b*k,0,b*q*(croc?.29:bird?.235:cat?.55:.56),b*wide*q]);
  const mark=facialMark(g);
  const skullMesh=loft(head,skin,skull,"Head",18,"",mark);
  if(mark)skullMesh.userData.facialMark=true;
  if(!ele){
    const snout=bird?"#b98c57":t==="hippo"?"#795650":croc?"#514f39":dark;
    oval(head,snout,jaw*.962,lip*b+b*.088,0,jaw*.073,b*(croc?.17:.308),b*wide*.89,"Head");
    detail.push(oval(head,dark,jaw*.773,(lip-.26)*b,0,jaw*.218,.007,b*wide*.94,"Head"));
  }else loft(head,skin,section([[.32,0,.109],[.43,-.12,.127],[.46,-.32,.105],[.47,-.56,.078],[.55,-.81,.068],[.72,-.89,.056],[.81,-.81,.045]]),"Head",16);
  const crownRoot=crown(head,s,g,boss);
  if(t==="deer" && g.coat!=="Melanistic"){
    loft(neck,cream,[[dx*.48+.071,rise*.42,0,.014],[dx*.67+.11,rise*.56,0,.034,.083],[dx+.037,rise-b*.61,0,.054,.082]],"Neck",10);
  }
  if(g.mane>.25){
    const m=g.mane*.34;
    loft(neck,g.maneColor,section([[-.19,.03,.04],[0,.06,m*.69],[.18,.065,m*1.14],[.31,.16,m],[.4,.18,m*.55]]),"Neck",32,"mane");
    for(let i=0;i<16;i++){
      const angle=i*Math.PI/8,cy=Math.cos(angle),sz=Math.sin(angle);
      detail.push(loft(neck,g.maneColor,[[.32,.15+m*.58*cy,m*.58*sz,.077],[.19,.09+m*.88*cy,m*.89*sz,.083],
        [-.016-r()*.071,.03+m*(.85+r()*.21)*cy,m*.95*sz,.012]],"Neck",7));
    }
  }
  if(["Zebra","Wildebeest","Warthog","Bushpig"].includes(name))
    loft(neck,dark,[[-.42,.17,0,.015,.018],[-.15,neckBase,0,.085,.06],[dx*.42,rise*.91,0,.091,.055],[dx*.86,rise+b*.6,0,.025,.023]],"Neck");
  if(name==="Moose"||name==="Wildebeest"||name==="Eland")
    loft(head,"#443327",[[.05,-b*.65,0,.06],[.04,-b*1.45,0,.066],[0,-b*2.16,0,.005]],"Neck");
  for(const side of [-1,1]){
    const z=side*b;
    const eyeY=(croc||t==="hippo"?.71:.205)*b,eyeX=(cat?.59:.49)*b;
    detail.push(oval(head,cream,eyeX-.007,eyeY+.01,z*.796,.039,.026,.024,"Head"));
    const eye=oval(head,g.coat==="Albino"?"#b45952":"#130e09",eyeX,eyeY,z*.856,.024,.019,.017,"Head");
    detail.push(oval(head,"#fffbdd",eyeX+.009,eyeY+.009,z*.937,.006,.006,.006,"Head"));
    if(!bird&&!croc){
      const ear=attach(head,-b*.24,b*.65,z*.52);
      ears.push(ear);
      const l=ele?.57:cat?.106:name==="Mule"?.337:stout?.151:.19+.047*d.frame;
      ear.rotation.x=side*(ele?2.37:cat?.43:.72);
      ear.rotation.z=ele?-.06:.26;
      const width=ele?.21:cat?.061:l*.32;
      loft(ear,skin,[[0,0,0,width*.46,.038],[0,l*.38,0,width,.04],[-.02,l*.71,0,width*.83,.033],[-.03,l,0,.004,.004]],"Head");
      detail.push(loft(ear,"#a6735b",[[.028,l*.17,0,.006],[width*.82,l*.49,0,.021,width*.42],[0,l*.88,0,.002]],"Head",8));
    }
    if(!ele&&!bird)detail.push(oval(head,"#18120e",jaw,lip*b+b*.18,z*wide*.46,.012,.011,.014,"Head"));
    if(cat||["Oryx","Impala","Bongo","Springbok","Gazelle"].includes(name)){
      detail.push(loft(head,cat?dark:cream,[[eyeX,eyeY-.016,z*.84,.012],[jaw*.52,lip*b*.49,z*wide*.89,.015],[jaw*.83,lip*b*.87,z*wide*.96,.004]],"Head",7));
    }
    for(const front of bird?[0]:[-1,1]){
      const rear=front<1;
      const leg=attach(body,front*w*.63,y,side*h*(croc?1.09:.48));
      const upper=y*.5, lower=y*.46;
      const joint=attach(leg,0,-upper), foot=attach(joint,0,-lower);
      const muscle=rear?1.1:1;
      loft(leg,skin,[[0,h*.6,0,.01],[0,h*.33,0,f*1.63*muscle,f*1.27],
        [rear?-.02:.01,-h*.26,0,f*1.73*muscle,f*1.38],[rear?.026:-.02,-upper*.73,0,f*1.37,f],
        [0,-upper,0,f*.79],[0,-upper-f*.42,0,f*.31]],"Body");
      const ankle=stout?-.006:rear?-.067:.018;
      loft(joint,skin,[[0,f*.51,0,f*.42],[0,0,0,f*.83],[ankle*.54,-lower*.21,0,f*.74],
        [ankle,-lower*.44,0,f*(stout?.83:.61)],[ankle*.63,-lower*.69,0,f*(stout?.81:.46)],
        [0,-lower,0,f*(stout?.89:.53)]],"Body",10);
      const shape=footAnatomy(s,front),toes=shape.lengths.length;
      foot.userData.anatomy=shape.kind;
      for(let j=0;j<toes;j++){
        const offset=(j-(toes-1)*.5)*f*shape.spread*(bird?side:1);
        const len=f*shape.length*shape.lengths[j];
        const width=f*(shape.kind==="pad"?1.32:shape.kind==="paw"?.98:1.09)/toes;
        const mat=shape.kind==="paw"||shape.kind==="pad"||shape.kind==="claw"?skin:dark;
        const digit=loft(foot,mat,[[-f*.62,0,offset,.012],[-f*.33,.01,offset,.05,width*.78],
          [len*.45,0,offset,.045,width],[len,-.011,offset,.027,width*.68],[len*1.07,-.017,offset,.006]],"Body",8);
        digit.userData.footPart="digit";
        if(shape.claws&&j<shape.claws){
          const claw=loft(foot,dark,[[len*.78,-.005,offset,.014],[len*1.1,-.012,offset,.01],[len*1.23,-.038,offset,.001]],"Body",6);
          claw.userData.footPart="claw";detail.push(claw);
        }
      }
      if(shape.nails)for(let j=0;j<shape.nails;j++){
        const offset=(j-(shape.nails-1)*.5)*f*.44,len=f*shape.length;
        const nail=loft(foot,"#7c7163",[[len*.69,-.002,offset,.012],[len*.92,-.009,offset,.021,f*.17],[len*1.055,-.022,offset,.003]],"Body",6);
        nail.userData.footPart="nail";detail.push(nail);
      }
      Object.assign(leg,{joint,foot,upper,lower,front,side});
      legs.push(leg);
    }
  }
  if(boss){
    for(const side of [-1,1]){
      const z=side*b;
      loft(head,"#cfaa7d",[[.16*b,.78*b,.57*z,.003],[.44*b,.46*b,.73*z,.011],[.82*b,-.22*b,.69*z,.002]],"Head",7);
    }
  }
  const tail=attach(body,-w*.9,y+h*.38);
  const long=cat||ele||t==="horse"||t==="bull"||t==="tall";
  if(!bird){
    const l=long?y*.81:y*.39;
    loft(tail,skin,croc?[[0,0,0,.162],[-.41,-.03,0,.134],[-.89,-.11,0,.089],[-1.65,-.2,0,.009]]:
      [[0,0,0,.047],[-.13,-.09,0,.048],[-(cat?.42:.16),-l*.64,0,.032],[-(cat?.82:.22),-l,0,long?.025:.002]],"Body",9);
    if(long&&!cat||t==="mane")loft(tail,dark,[[-(cat?.78:.21),-l+.04,0,.026],[-(cat?.83:.22),-l,0,.05],[-(cat?.89:.24),-l-.13,0,.003]],"Body",8);
  }
  root.scale.setScalar(s.size*g.size*(boss?1.19:1));
  if(bird){
    for(const side of [-1,1])loft(body,"#47382d",[[-.59,y+.12,side*.13,.015],[-.25,y+.08,side*.22,.18,.07],[0,y+.13,side*.25,.176,.09],[.26,y+.07,side*.16,.04]],"Body",10);
  }
  const meshes=[];
  root.traverse(o=>{if(o.userData.loft)meshes.push({o,high:o.geometry})});
  let fullDetail=true;
  const model={root,body,torso,neck,head,legs,ears,tail,crownRoot,y,h,w,jaw,detail,
    detailLevel(full){
      if(fullDetail===full)return;
      fullDetail=full;
      for(const o of detail)o.visible=full;
      for(const m of meshes){
        if(!full)m.low??=distanceMesh(m.high,...m.o.userData.rings);
        m.o.geometry=full?m.high:m.low;
      }
    },
    dispose(){for(const {low,high} of meshes){low?.dispose();high.dispose()}}};
  return model;
}

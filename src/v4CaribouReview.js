// Staged Rangifer tarandus: both sexes carry distinctly shaped annual antlers.
// Shared DNA and physical path lofts; no whitetail crown or fixed donor rack.
// Months are zero based. Source biology: ADF&G Caribou Wildlife Notebook.
import {decode,randomStream} from './dna.js';
import {candidateMammalShape} from './v4ExpansionMammalShape.js';
// Source revision 2: 65,536 exact mature hard-antler male seeds per generator at maximum preparation.
export const caribouSourceCutoffs=Object.freeze({legacy:Object.freeze([179,192,201]),revision:Object.freeze([165,178,186])});
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const arc=path=>path.slice(1).reduce((s,p,i)=>s+Math.hypot(...p.map((x,j)=>x-path[i][j])),0);
export function caribouAntlerStage(month,sex,age){
 if(!Number.isInteger(month)||month<0||month>11||!['Male','Female'].includes(sex)||!Number.isFinite(age)||age<0)return null;
 if(age<.45)return {stage:'Shed',growth:0};
 if(sex==='Female'){
  if(month===5)return {stage:'Shed',growth:0};
  if(month===6||month===7)return {stage:'Velvet',growth:(month-5)/2.6};
  if(month===8)return {stage:'Polishing',growth:1};
  return {stage:'Hard',growth:1};
 }
 const shed=age>=5?11:0;
 if(month<3||month===shed)return {stage:'Shed',growth:0};
 if(month<8)return {stage:'Velvet',growth:(month-2)/5.3};
 return {stage:month===8?'Polishing':'Hard',growth:1};
}
// The alternate Rangifer donor preserves the real asymmetric skull seat
// spacing in the source body. Scale the actual delta by the same inherited
// frame, chest and head shape that will be rendered, not a fabricated rack.
export function caribouSourceSeatSpacing(g){
 const {unit,frame,chest,head}=candidateMammalShape('Caribou',g);
 return 100*unit*Math.hypot(-.071193*frame*head[0],-.0173691222*head[1],.131846*chest*head[2]);
}
function sourceCrownParts(g,onlySide,curve){
 const d=decode(g.dna),female=g.sex==='Female',young=g.age<1.6||g.branching<.26,parts=[];
 for(const side of onlySide?[onlySide]:[-1,1]){
  const rnd=randomStream(g.seed+'/rangifer-source2/'+side),length=g.development*(side===1?g.symmetry:1);
  const base=[0,0,side*caribouSourceSeatSpacing(g)/2];
  const breadth=(young?.10:female?.18:.28)+.16*d.width,back=(young?.19:.30)+.14*d.curl;
  const local=curve([[0,0,0],[-.10,.11,breadth*.16],[-back*.78,.27,breadth*.55],
   [-back,.47,breadth*.90],[-back*.82,.67,breadth],[-back*.37,.86,breadth*.91],[.045+.10*d.beam,1,breadth*.72]],8);
  const k=length/arc(local),beam=local.map(([x,y,z])=>[base[0]+x*k,base[1]+y*k,base[2]+side*z*k]);
  const radius=length*(female?.018:.033)*g.girth;
  parts.push({side,kind:'Beam',path:beam,radius,tip:.025});
  if(young)continue;
  const branch=(kind,index,axis,thickness,palm=false)=>{
   const p=beam[Math.min(beam.length-2,index)],v=axis.map(x=>x*length);
   const path=curve([[0,0,0],[v[0]*.30,v[1]*.19,v[2]*.25],[v[0]*.72,v[1]*.65,v[2]*.73],v]).map(([x,y,z])=>[p[0]+x,p[1]+y,p[2]+side*z]);
   parts.push({side,kind,path,radius:radius*thickness,tip:.021,palm});
   return path;
  };
  // A real Rangifer form: broad forward brow and shovel, rear-growing
  // sweep, and an upper branched crown. Female and young growth reduced.
  const shovel=!female&&g.age>=3&&((side===-1)===(d.balance>.50)||d.palm);
  const brow=branch('Brow',6,[(female?.19:.26)+.09*d.fork,.035+.05*d.height,-.045],female?.54:.78,shovel);
  if(shovel)for(let j=0;j<2+Math.round(d.points);j++){
   const q=brow[Math.min(brow.length-2,Math.round((brow.length-1)*(.55+.12*j)))],a=length*(.055+.045*rnd());
   parts.push({side,kind:'Split',path:curve([q,[q[0]+a*.42,q[1]+a*.49,q[2]+side*a*(j-1)*.22],[q[0]+a*.7,q[1]+a*.85,q[2]+side*a*(j-1)*.38]]),radius:radius*.27,tip:.018});
  }
  branch('Tine',17,[(female?.15:.23)+.08*d.tine,.15+.08*d.height,-.01],.57,!female&&d.palm);
  const n=Math.round((female?1.6:3.5)+d.points*(female?1.4:2));
  for(let j=0;j<n;j++){
   const a=(.145+.115*d.tine)*(1-.46*j/Math.max(1,n-1)),index=25+Math.round(j*(beam.length-29)/Math.max(1,n-1));
   // Upper points branch outward and forward rather than tracking the main beam's tangent.
   branch('Tine',index,[a*(1.25+.25*rnd()),a*(.31+.22*rnd()),(j%2===0?.31:-.15)*a],Math.max(.25,.49-.045*j),!female&&j===0&&d.palm);
  }
  if(g.form==='Non-typical'&&!female)branch('Sticker',23,[-.10,.16,.055],.36);
 }
 return parts;
}
export function caribouReviewParts(g,onlySide,curve){
 if(![1,2].includes(g?.caribouAntlerRevision)||!g.development||typeof curve!=='function')return [];
 if(g.caribouAntlerRevision===2)return sourceCrownParts(g,onlySide,curve);
 const d=decode(g.dna),female=g.sex==='Female',young=g.age<1.6||g.branching<.26,parts=[];
 for(const side of onlySide?[onlySide]:[-1,1]){
  const r=randomStream(g.seed+'/rangifer/'+side),length=g.development*(side===1?g.symmetry:1);
  // Source attachment is from separated original donor antler-root centres
  // inside the actual forehead; canonical head axes forward/up/lateral.
  const base=[-1.23*g.unit*g.frame,1.45*g.unit,side*4.75*g.unit*g.chest];
  const spread=(female?.15:.23)+.13*d.width,back=.20+.17*d.curl;
  const local=curve([[0,0,0],[-.13,.20,spread*.35],[-back,.42,spread*.75],[-back*.85,.68,spread],
     [-.08,.84,spread*.94],[.12+.11*d.beam,1,spread*.82]],8);
  const scale=length/arc(local);
  const beam=local.map(([x,y,z])=>[base[0]+x*scale,base[1]+y*scale,base[2]+side*z*scale]);
  const radius=length*(female?.021:.039)*g.girth;
  parts.push({side,kind:'Beam',path:beam,radius,tip:.035});
  if(young)continue;
  const branch=(kind,i,axis,width,palm=false)=>{
   const p=beam[i],v=axis.map(a=>a*length);
   const path=curve([[0,0,0],[v[0]*.28,v[1]*.27,v[2]*.25],[v[0]*.68,v[1]*.73,v[2]*.70],v]).map(([x,y,z])=>[p[0]+x,p[1]+y,p[2]+side*z]);
   parts.push({side,kind,path,radius:radius*width,palm,tip:.025});
   return path;
  };
  // Characteristic forward brow shovel; not an upright deer tine.
  const shovelled=!female&&g.age>=3&&((side===-1)===(d.balance>.5)||d.palm);
  const brow=branch('Brow',5,[.20+.12*d.fork,-.02+.07*d.height,-.035],.78,shovelled);
  if(shovelled)for(let k=0;k<2;k++){
   const p=brow[Math.min(brow.length-2,13+k*3)],l=length*(.065+.035*r());
   parts.push({side,kind:'Split',path:curve([p,[p[0]+l*.35,p[1]+l*.35,p[2]+side*l*.10],[p[0]+l*.8,p[1]+l*.55,p[2]+side*l*(k===0?-.32:.32)]]),radius:radius*.35,tip:.025});
  }
  branch('Tine',15,[.25+.13*d.tine,.16+.04*d.height,-.01],.69);
  const count=Math.round((female?1.2:2.2)+d.points*(female?1.5:2.7));
  for(let k=0;k<count;k++){
   const i=26+Math.round(k*11/Math.max(1,count-1)),amount=(.13+.12*d.tine)*(1-.44*k/Math.max(1,count-1));
   branch('Tine',i,[amount*(.65+.34*r()),amount*(.81+.27*r()),(.025+.02*r())*(k%2?1:-1)],.50-.04*k,!female&&k===0&&d.palm);
  }
  if(g.form==='Non-typical'&&!female)branch('Sticker',22,[-.09,.15,.06],.41);
 }
 return parts;
}
export function caribouReviewScore(m,sex){
 return Math.round(16+96*(m.total+.39*m.spread+.78*m.mass-.24*m.difference)/(sex==='Female'?49*4.8:100*5.1));
}

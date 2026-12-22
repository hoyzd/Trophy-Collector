// Staged Rangifer tarandus: both sexes carry distinctly shaped annual antlers.
// Shared DNA and physical path lofts; no whitetail crown or fixed donor rack.
// Months are zero based. Source biology: ADF&G Caribou Wildlife Notebook.
import {decode,randomStream} from './dna.js';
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
export function caribouReviewParts(g,onlySide,curve){
 if(g?.caribouAntlerRevision!==1||!g.development||typeof curve!=='function')return [];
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

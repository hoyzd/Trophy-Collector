// Review-only species geometry. Candidate roots come from the measured exact
// horn-free Bighorn scalp revision, never a resized deer/boar horn.
// NPS Jewel Cave and Yellowstone describe permanent, heavily ridged ram
// horns and much smaller ewes; CPW identifies ewe horns as spike-like.
import {permanentReviewHornAxes} from './v4ExpansionMammalShape.js';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const roots=Object.freeze({[-1]:Object.freeze([-4.015215787844884,11.91377592086792,-6.159296631813049]),[1]:Object.freeze([-4.111048135714757,11.90088939666748,6.042580679059029])});
const arc=path=>path.slice(1).reduce((sum,p,i)=>sum+Math.hypot(...p.map((x,j)=>x-path[i][j])),0);
export function bighornReviewAxes(g){
 return permanentReviewHornAxes('Bighorn sheep',g);
}
export function bighornReviewParts(g,onlySide){
 if(g?.bighornHornRevision!==1||!['Male','Female'].includes(g.sex)||![g.age,g.development,g.girth,g.curve,g.symmetry].every(Number.isFinite)||g.development<=0)return [];
 const female=g.sex==='Female',axes=bighornReviewAxes(g),age=Math.max(0,g.age);
 const adultCurl=clamp(.12+.94*Math.pow(clamp(age/8,0,1),.78),.12,1.08);
 const turns=female?clamp(.10+.16*Math.min(1,age/4.5)*g.curve,.10,.29):clamp(adultCurl*(.92+.08*g.curve),.12,1.12);
 // The annuli are anchored in age-based growth rather than the calendar
 // season. Spacing is uneven because growth decelerates in later years.
 // Fine corrugations are not fabricated as extra annual rings.
 const annuli=Array.from({length:Math.min(12,Math.max(0,Math.floor(age)-1))},(_,i)=>.12+.75*Math.pow((i+1)/Math.max(1,Math.floor(age)),1.43));
 return (onlySide?[onlySide]:[-1,1]).map(side=>{
  const root=roots[side].map((v,i)=>v*axes[i]),length=g.development*(side===1?g.symmetry:1);
  const path=Array.from({length:97},(_,i)=>{
   const t=i/96,a=t*2*Math.PI*turns,rr=1-.30*t;
   if(female){
    // Fine swept-back, slightly flared ewe horn: not a tiny full ram curl.
    return [-.84*t+.14*t*t*g.curve,.42*t-.42*t*t+.08*Math.sin(a),side*(.28*t+.04*Math.sin(Math.PI*t))];
   }
   // Spiral projects clear of the temple, swells outward, then turns
   // back and down beside the cheek, with a forward/outward terminal hook.
   // Slightly oval rather than a perfectly circular ornamental loop.
   const lift=.30*Math.sin(Math.PI*clamp(t/.30,0,1));
   const flare=(1-Math.exp(-t*13))*(.92-.22*t)+.10*t*t;
   return [-rr*Math.sin(a)+.14*t*t,1.08*rr*Math.cos(a)-1.08+lift,side*flare*(.73+.14*(g.curve-1))];
  });
  const factor=length/arc(path);
  return {side,kind:'Horn',radius:clamp(length*(female?.035:.052)*g.girth,.12,female?1.65:6.1),tip:.025,path:path.map(p=>p.map((v,i)=>root[i]+v*factor)),bighornHornRevision:1,annuli,turns};
 });
}
export function bighornReviewScore(metrics,sex){
 const reference=sex==='Female'?25:90;
 return Math.round(16+96*(metrics.total+.74*metrics.mass+.10*metrics.spread-.25*metrics.difference)/(reference*3.0));
}
export function bighornReviewRadius(p,t){
 const taper=p.tip+(1-p.tip)*(1-t)**.70;
 const ridges=p.annuli.reduce((v,k)=>v+.075*Math.exp(-(((t-k)/.018)**2))-.045*Math.exp(-(((t-k-.026)/.010)**2)),0);
 return p.radius*taper*(1+(t>.02&&t<.96?ridges:0));
}
// Additive path metadata for actual keratin ring geometry. Old path archives
// retain their exact existing shape and serialization.
export function bighornPartMetadata(p){
 if(p?.mountainGoatHornRevision!==undefined){
  if(p.mountainGoatHornRevision!==1||p.bighornHornRevision!==undefined||p.kind!=='Horn'||p.turns!==undefined||!Array.isArray(p.annuli)||p.annuli.length>12||!p.annuli.every((v,i)=>Number.isFinite(v)&&v>0&&v<1&&(i===0||v>p.annuli[i-1])))return null;
  return {mountainGoatHornRevision:1,annuli:[...p.annuli]};
 }
 if(p?.bighornHornRevision===undefined)return p?.annuli===undefined&&p?.turns===undefined?{}:null;
 if(p.bighornHornRevision!==1||p.kind!=='Horn'||!Array.isArray(p.annuli)||p.annuli.length>12||
    !p.annuli.every((v,i)=>Number.isFinite(v)&&v>0&&v<1&&(i===0||v>p.annuli[i-1]))||
    !Number.isFinite(p.turns)||p.turns<.10||p.turns>1.12)return null;
 return {bighornHornRevision:1,annuli:[...p.annuli],turns:p.turns};
}

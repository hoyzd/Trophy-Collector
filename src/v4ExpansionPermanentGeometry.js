// New permanent trophy geometry. All distances are cm in head-local space.
// The rendered and measured paths must be identical; callers must supply
// reviewed left/right skull attachment points, not inferred donor horns.
const shapes=Object.freeze({
 "Bighorn sheep":{kind:"Horn",curl:1.06,radius:.044,flare:.72},
 "Dall sheep":{kind:"Horn",curl:.94,radius:.037,flare:.91},
 "Mountain goat":{kind:"Horn",curl:0,radius:.054,flare:.10},
 "Wild boar":{kind:"Tusk",curl:0,radius:.080,flare:.27}
});
const arc=path=>path.slice(1).reduce((n,p,i)=>n+Math.hypot(...p.map((x,k)=>x-path[i][k])),0);
const finiteVector=p=>Array.isArray(p)&&p.length===3&&p.every(Number.isFinite);
export function expansionPermanentPart(name,{side,root,length,girth=1,curve=1,width=1}={}){
 const s=shapes[name];
 if(!s||![-1,1].includes(side)||!finiteVector(root)||!Number.isFinite(length)||length<=0||
 ![girth,curve,width].every(v=>Number.isFinite(v)&&v>=.4&&v<=1.8))return null;
 const n=72,path=Array.from({length:n+1},(_,i)=>{
  const t=i/n;
  if(s.curl){
   // A tapering spiral grows out from the temple, turns behind the skull,
   // drops beside the cheek and hooks forward. Dall is slimmer/flared.
   const a=t*Math.PI*2*s.curl*(.83+.17*curve),r=1-.38*t;
   // Lift and flare out of the actual temple before curling. The
   // previous nearly planar spiral clipped through the cheeks and its
   // excessive base radius produced featureless donut-like crowns.
   const lift=t<.36?.25*Math.sin(Math.PI*t/.36):0;
   const seat=(1-Math.exp(-t*12))*(1-.16*t);
   return [-r*Math.sin(a),r*Math.cos(a)-1+lift,side*s.flare*width*seat];
  }
  if(name==="Mountain goat")return [-.29*curve*t*t,t,side*s.flare*width*t];
  // Boar canine first exits outward from the jaw and then sweeps upward.
  return [.43*Math.sin(t*Math.PI*.69)-.18*curve*t*t,.83*t*t,side*s.flare*width*Math.sin(t*Math.PI*.78)];
 });
 const scale=length/arc(path);
 return {side,kind:s.kind,radius:length*s.radius*girth,tip:.025,path:path.map(p=>p.map((v,i)=>root[i]+v*scale))};
}
export function expansionPermanentPair(name,g,roots){
 if(!g||!roots||!Number.isFinite(g.development)||g.development<=0||
 !Number.isFinite(g.symmetry)||g.symmetry<=0||g.symmetry>1.2)return [];
 const parts=[-1,1].map(side=>expansionPermanentPart(name,{side,root:roots[side],
 length:g.development*(side===1?g.symmetry:1),girth:g.girth,curve:g.curve,width:g.width??1}));
 return parts.every(Boolean)?parts:[];
}

// Original review-only pronghorn keratin sheath loft. Units are the same as the supplied measured path.
// Preserves the centerline used by existing trophy scoring; no changes to genes, stage or root.
// Fit the forward axis and validate both main sheath and prong junction on the current skull.
// Main sheath and prong are separately closed meshes; fusion/union is intentionally not performed here.
export function buildSheathSurface(part,{segments=32,front=[1,0,0],seed=0}={}){
 const valid=v=>Array.isArray(v)&&v.length===3&&v.every(Number.isFinite);
 const sub=(a,b)=>a.map((x,i)=>x-b[i]),dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],norm=v=>{const l=Math.hypot(...v);if(l<1e-9)throw Error("degenerate axis");return v.map(x=>x/l)};
 if(!part||!["Horn","Prong"].includes(part.kind)||!Array.isArray(part.path)||part.path.length<3||!part.path.every(valid)||!Number.isFinite(part.radius)||part.radius<=0||!valid(front)||!Number.isInteger(segments)||segments<12||segments>64||!Number.isFinite(seed))throw Error("invalid sheath");
 const path=part.path.map(p=>p.slice()),dist=[0];
 for(let i=1;i<path.length;i++){const l=Math.hypot(...sub(path[i],path[i-1]));if(l<1e-8)throw Error("duplicate sheath station");dist.push(dist[i-1]+l)}
 const length=dist.at(-1),positions=[],colors=[],indices=[],stations=[];
 const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
 let prev;
 for(let j=0;j<path.length;j++){
  const t=dist[j]/length,tangent=norm(sub(path[Math.min(j+1,path.length-1)],path[Math.max(0,j-1)]));
  let anchor=prev??front;
  if(Math.abs(dot(norm(anchor),tangent))>.97)anchor=Math.abs(tangent[2])<.9?[0,0,1]:[0,1,0];
  const u=norm(anchor.map((x,i)=>x-dot(anchor,tangent)*tangent[i])),v=cross(tangent,u);prev=u;
  const main=part.kind==="Horn";
  const taper=.035+.965*Math.pow(1-t,main?.72:.86);
  const flare=1+.14*Math.exp(-t*24),ecc=main?.83+.13*t:.88+.09*t;
  const radius=part.radius*taper*flare;
  stations.push({center:path[j].slice(),radius,arc:dist[j]});
  for(let k=0;k<segments;k++){
   const a=2*Math.PI*k/segments,grain=Math.sin(a*9+seed+.35*Math.sin(t*23))+ .35*Math.sin(a*17+seed*1.7);
   const annulus=Math.sin(t*2*Math.PI*12+.55*Math.sin(a*2+seed));
   const relief=1+(.016*grain+.012*annulus)*(1-t);
   const x=radius*Math.cos(a)*relief,y=radius*ecc*Math.sin(a)*relief;
   positions.push(...path[j].map((p,i)=>p+x*u[i]+y*v[i]));
   const shade=clamp(.075+.014*grain+.009*annulus+.027*t,.035,.14);
   colors.push(shade,shade*.83,shade*.66);
  }
 }
 for(let j=0;j<path.length-1;j++)for(let k=0;k<segments;k++){
  const a=j*segments+k,b=j*segments+(k+1)%segments,c=a+segments,d=b+segments;
  indices.push(a,b,c,b,d,c);
 }
 for(const j of [0,path.length-1]){
  const center=positions.length/3;positions.push(...path[j]);colors.push(.075,.062,.05);
  for(let k=0;k<segments;k++){const a=j*segments+k,b=j*segments+(k+1)%segments;indices.push(center,...(j===0?[b,a]:[a,b]))}
 }
 return {positions,colors,indices,stations,centerline:path,length,material:{roughness:.82,metalness:0}};
}

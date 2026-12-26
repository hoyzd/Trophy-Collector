// Original Trophy Collector pronghorn eye study. Review only; not registered in runtime.
// Inputs are measured donor skull landmarks in meters. No baked eye coordinates, no donor asset.
// Fit the aperture to a sculpted socket and replace the original eye only after visual review.
// Geometry uses local tangent axes, asymmetric upper/lower lid, dark iris and horizontal pupil.
// Source: NPS Yellowstone pronghorn anatomy https://www.nps.gov/yell/learn/nature/pronghorn.htm
export function buildPronghornEye({center,forward,up,width=.032,height=.023,depth=.009,segments=48,rings=16,albino=false,coatColor=[.21,.135,.075]}={}){
  const finiteVec=v=>Array.isArray(v)&&v.length===3&&v.every(Number.isFinite);
  const dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0);
  const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
  const unit=v=>{const n=Math.hypot(...v);if(n<1e-8)throw new Error("degenerate eye axis");return v.map(x=>x/n)};
  if(![center,forward,up,coatColor].every(finiteVec)||coatColor.some(x=>x<0||x>1)||![width,height,depth].every(x=>Number.isFinite(x)&&x>0)||height>width||depth>width||!Number.isInteger(segments)||segments<16||segments>128||!Number.isInteger(rings)||rings<4||rings>48)throw new Error("invalid eye landmarks or dimensions");
  const n=unit(forward),h=unit(cross(up,n)),v=cross(n,h);
  const mix=(a,b,t)=>a.map((x,i)=>x+(b[i]-x)*t);
  const smooth=(a,b,x)=>{let t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};
  const point=(x,y,z)=>center.map((c,i)=>c+x*h[i]+y*v[i]+z*n[i]);
  const iris=albino?[.32,.09,.06]:[.115,.068,.039],edge=albino?[.19,.055,.045]:[.035,.022,.014],pupil=albino?[.09,.018,.016]:[.009,.006,.004];
  const make=()=>({positions:[],colors:[],indices:[]});
  const globe=make(),lid=make();
  function add(mesh,p,c){let i=mesh.positions.length/3;mesh.positions.push(...p);mesh.colors.push(...c);return i}
  function boundary(t){const s=Math.sin(t),c=Math.cos(t);return [width*.5*c,height*.5*s*(.70+.30*Math.abs(s))*(s>=0?.87:1.13)]}
  function eyeColor(x,y){
    const r=Math.hypot(x/(width*.44),y/(height*.56)),p=Math.hypot(x/(width*.32),y/(height*.17));
    const angle=Math.atan2(y/height,x/width),fiber=.5+.5*Math.sin(43*angle+13*r+.7*Math.sin(17*angle));
    const base=mix(iris,edge,smooth(.55,1.0,r));
    const textured=base.map(c=>c*(.88+.16*fiber));
    return mix(pupil,textured,smooth(.87,1.08,p));
  }
  add(globe,point(0,0,depth),pupil);
  for(let j=1;j<=rings;j++)for(let i=0;i<segments;i++){
    const t=2*Math.PI*i/segments,q=j/rings,[x,y]=boundary(t);
    add(globe,point(x*q,y*q,depth*Math.sqrt(Math.max(0,1-q*q))),eyeColor(x*q,y*q));
  }
  for(let i=0;i<segments;i++){let k=(i+1)%segments;globe.indices.push(0,1+i,1+k)}
  for(let j=1;j<rings;j++)for(let i=0;i<segments;i++){let k=(i+1)%segments,a=1+(j-1)*segments+i,b=1+(j-1)*segments+k,c=1+j*segments+i,d=1+j*segments+k;globe.indices.push(a,c,d,a,d,b)}
  const lidProfiles=[[1,0],[1.035,.0016],[1.10,.0022],[1.19,.0004],[1.30,-.0025]];
  const lidPigment=albino?[.20,.085,.07]:[.043,.027,.019];
  for(let j=0;j<lidProfiles.length;j++)for(let i=0;i<segments;i++){
    const t=2*Math.PI*i/segments,[x,y]=boundary(t),[s,z]=lidProfiles[j],upper=Math.max(0,Math.sin(t)),scale=width/.032;
    const color=mix(lidPigment,coatColor,smooth(1.035,1.30,s));
    // The first ring exactly shares the last corneal ring; shape changes only outside it.
    const lift=upper*.0007*scale*smooth(1,1.10,s);
    add(lid,point(x*s,y*s+lift,z*scale),color);
  }
  for(let j=0;j<lidProfiles.length-1;j++)for(let i=0;i<segments;i++){let k=(i+1)%segments,a=j*segments+i,b=j*segments+k,c=(j+1)*segments+i,d=(j+1)*segments+k;lid.indices.push(a,c,d,a,d,b)}
  return {globe,lid,material:{globe:{roughness:.27,metalness:0},lid:{roughness:.85,metalness:0}},dimensions:{width,height,depth}};
}

// Shared review-only permanent keratin material data. Real age annuli
// remain the exact inherited path metadata and are not added to scoring.
// The source-specific fine texture is high-pass photo grain, not new rings.
import {permanentReviewPartMetadata} from './v4PermanentReviewHornMeta.js';
import {dallKeratinPhotoGrain} from './v4DallKeratinPhotoGrain.js';
const width=256,height=32,clamp=(v,l,h)=>Math.max(l,Math.min(h,v)),byte=v=>Math.round(clamp(v,0,255));
export function reviewKeratinSurface(p){
 const meta=permanentReviewPartMetadata(p);
 // Opt-in reviewed source only. Existing other species/archives unchanged.
 if(!meta||meta.dallHornRevision!==1)return null;
 const bump=new Uint8Array(width*height),color=new Uint8Array(width*height*4);
 for(let y=0;y<height;y++)for(let x=0;x<width;x++){
  const t=x/(width-1),j=y===height-1?0:y;
  const a=j/(height-1)*2*Math.PI,ring=meta.annuli.reduce((v,r)=>v+Math.exp(-(((t-r)/.013)**2)),0);
  const shoulder=meta.annuli.reduce((v,r)=>v+Math.exp(-(((t-r+.013)/.017)**2)),0);
  const u=Math.floor(t*127)%32,v=j*32+u,grain=dallKeratinPhotoGrain[v]/63;
  const fine=grain*(1-.46*t);
  bump[y*width+x]=byte(128-60*ring+22*shoulder+13*fine+5*Math.sin(a*7+t*3));
  const shade=247-64*ring+10*shoulder+9*fine - 5*(1-t);
  const k=(y*width+x)*4;color[k]=byte(shade);color[k+1]=byte(shade*.99);color[k+2]=byte(shade*.97);color[k+3]=255;
 }
 return {width,height,rings:meta.annuli.length,bump,color};
}

// Broad, mildly triangular Dall keratin near the root, less compressed as
// it tapers. Normalize the actual sampled perimeter to the same equivalent
// physical circumference used by inherited score; no new measured rings.
export function reviewDallSection(t,n=24){
 if(!Number.isFinite(t)||t<0||t>1||!Number.isInteger(n)||n<12||n>64)return null;
 const a=1+.17*(1-t),b=1-.12*(1-t);
 const points=Array.from({length:n},(_,j)=>{const q=j*2*Math.PI/n,r=1+.046*(1-t)*Math.cos(3*q)+.012*(1-t)*Math.sin(9*q+t*3);return [-a*Math.cos(q)*r,-b*Math.sin(q)*r];});
 points.push([...points[0]]);const circumference=points.slice(1).reduce((sum,q,i)=>sum+Math.hypot(q[0]-points[i][0],q[1]-points[i][1]),0);
 const norm=2*Math.PI/circumference;return points.map(q=>q.map(v=>v*norm));
}

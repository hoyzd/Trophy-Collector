// Fictional damage zones in normalized torso coordinates. Used for both
// play and the analysis overlay. These are game rules, not ballistic data.
export const volumes=[
  {zone:"Heart",center:[.38,-.23,0],radii:[.092,.092,.138],color:0xf0a14c},
  {zone:"Lungs",center:[.29,0,0],radii:[.49,.73,.48],color:0x80c9d4},
];

// Test the forward half of the actual incoming ray, including glancing
// contacts and quartering views. Keep the interior point in mesh space
// so it follows the same pose transform as the entry point.
export function traceTorso(point,direction){
  const start=point.toArray(),axis=direction.toArray();
  for(const {zone,center,radii} of volumes){
    const p=start.map((s,i)=>(s-center[i])/radii[i]);
    const d=axis.map((v,i)=>v/radii[i]);
    const dot=(a,b)=>a.reduce((sum,x,i)=>sum+x*b[i],0);
    const denominator=dot(d,d);
    if(!denominator)break;
    const t=Math.max(0,-dot(p,d)/denominator);
    const nearest=p.map((x,i)=>x+t*d[i]);
    if(dot(nearest,nearest)<=1){
      return {zone,inside:start.map((x,i)=>x+t*axis[i])};
    }
  }
  return {zone:point.x<0&&point.y<.48?"Abdomen":"Body"};
}

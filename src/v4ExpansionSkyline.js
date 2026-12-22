// Distant relief is scenery, never a navigable/spawnable surface. Every
// skyline has interconnected ridges and distinct regional crest structure,
// rather than a row of identical randomly spaced triangular mountain cones.
const mountainProfiles=Object.freeze({
 colorado:{height:.30,complexity:1.8,snow:.73,color:0x7c8490},
 alaska:{height:.36,complexity:1.45,snow:.44,color:0x758697},
 montana:{height:.24,complexity:1.15,snow:.83,color:0x858877},
 "new-zealand":{height:.31,complexity:1.9,snow:.65,color:0x74848a},
 himalayas:{height:.48,complexity:2.1,snow:.48,color:0x8e8790},
});
const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
const wave=(u,scale,phase)=>Math.sin(u*scale+phase);
export function skylineRidges(profile){
 const style=mountainProfiles[profile.id]??(profile.shape==="ridge"?{height:.13,complexity:.85,snow:2,color:profile.rock}:null);
 if(!style)return [];
 const result=[],columns=288,span=profile.half*2.8+45;
 for(let band=0;band<3;band++){
  const phase=profile.phase+band*1.93,depth=profile.far+88+band*65;
  const height=(profile.relief+profile.far*style.height)*(1+band*.11);
  const rows=Array.from({length:13},()=>[]);
  for(let i=0;i<=columns;i++){
   const u=-1+2*i/columns,x=u*span,s=style.complexity;
   // Interacting long crest, secondary saddles, rough shoulder detail. 
   const massif=.53+.23*wave(u,4.9*s,phase)+.16*wave(u,9.1*s,phase*1.3);
   const rugged=.065*wave(u,31*s,phase*2)+.037*wave(u,53*s,phase*.83)+.010*wave(u,91*s,phase*1.93);
   const crest=height*clamp(massif+rugged,.18,.96)+7;
   const slopeDepth=49+13*wave(u,5.9,phase+.5)+7*wave(u,13,phase+2);
   for(let row=0;row<rows.length;row++){
    const t=row/(rows.length-1);
    // Ridges, glacial gullies and shoulders continue down the physical
    // slope toward the viewer rather than painting a vertical curtain.
    const fold=(.11*wave(u,18.6*s,phase+t*3)+.045*wave(u,48*s,phase+t*4.6))*Math.sin(Math.PI*t);
    const shoulder=.065*wave(u,8.6*s,phase+t*2.7)*Math.sin(Math.PI*t);
    const y=-3+(crest+3)*Math.pow(t,1.34)+height*(fold+shoulder);
    const z=-depth+(1-t)*slopeDepth+5*wave(u,8.8*s,phase+t)+2*wave(u,32*s,phase+t*3);
    const gully=wave(u,30*s,phase+t*4.5)+.38*wave(u,59*s,phase+t*3.4);
    const stratum=wave(u,14*s,phase-t*15)+.45*wave(u,37*s,phase-t*22);
    const snow=clamp((y/height-style.snow+.09*gully+.04*stratum)/.13,0,1);
    rows[row].push({x,y,z,snow,shade:clamp(.77+.17*gully+.065*stratum+.12*t,.49,1.16)});
   }
  }
  result.push({rows,band,color:style.color});
 }
 return result;
}

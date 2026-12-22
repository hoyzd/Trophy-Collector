// Distant relief is scenery, never a navigable/spawnable surface. Every
// skyline has interconnected ridges and distinct regional crest structure,
// rather than a row of identical randomly spaced triangular mountain cones.
const mountainProfiles=Object.freeze({
 colorado:{height:.21,complexity:1.8,snow:.73,color:0x7c8490},
 alaska:{height:.24,complexity:1.45,snow:.44,color:0x758697},
 montana:{height:.16,complexity:1.15,snow:.83,color:0x858877},
 "new-zealand":{height:.22,complexity:1.9,snow:.65,color:0x74848a},
 himalayas:{height:.29,complexity:2.1,snow:.48,color:0x8e8790},
});
const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
const wave=(u,scale,phase)=>Math.sin(u*scale+phase);
export function skylineRidges(profile){
 const style=mountainProfiles[profile.id]??(profile.shape==="ridge"?{height:.13,complexity:.85,snow:2,color:profile.rock}:null);
 if(!style)return [];
 const alpineBenchmark=profile.id==="colorado"&&profile.site===0;
 const result=[],columns=288,span=profile.half*4.25+115;
 for(let band=0;band<3;band++){
  const phase=profile.phase+band*1.93,depth=profile.far+132+band*72;
  const height=(profile.relief*.36+profile.far*style.height)*(1+band*.14)*(alpineBenchmark?[1.68,1.55,1.46][band]:1);
  const masses=Array.from({length:6},(_,j)=>({center:-1.20+j*.46+.11*wave(j,1.73,phase),width:.18+.13*(.5+.5*wave(j,1.45,phase+1)),height:.60+.38*(.5+.5*wave(j,2.17,phase+2)),asym:.74+.45*(.5+.5*wave(j,3.1,phase))}));
  const rows=Array.from({length:alpineBenchmark?25:13},()=>[]);
  for(let i=0;i<=columns;i++){
   const u=-1+2*i/columns,x=u*span,s=style.complexity;
   // Interacting long crest, secondary saddles, rough shoulder detail. 
   // Broad asymmetric massifs rather than repeated high periodic spikes.
   const massif=Math.max(...masses.map(m=>{const d=(u-m.center)/(m.width*(u<m.center?m.asym:1));return m.height*Math.exp(-(Math.abs(d)**1.36));}));
   const rugged=.033*wave(u,16*s,phase*2)+.019*wave(u,31*s,phase*.83)+.008*wave(u,63*s,phase*1.93);
   // The Colorado cover art has steep, broken peaks, rather than smooth
   // snow domes. A bounded, continuous multi-scale ridge breaks the crest.
   const broken=alpineBenchmark?.035*(Math.abs(wave(u,26*s,phase))-0.5)+.017*wave(u,47*s,phase*1.2):0;
   const crest=height*clamp(.13+.87*massif+rugged+broken,.20,1.06)+4;
   const slopeDepth=80+20*wave(u,5.9,phase+.5)+13*wave(u,13,phase+2);
   for(let row=0;row<rows.length;row++){
    const t=row/(rows.length-1);
    // Ridges, glacial gullies and shoulders continue down the physical
    // slope toward the viewer rather than painting a vertical curtain.
    const fold=(.075*wave(u,8.6*s,phase+t*3)+.025*wave(u,30*s,phase+t*4.6))*Math.sin(Math.PI*t);
    const shoulder=.085*wave(u,4.6*s,phase+t*2.7)*Math.sin(Math.PI*t);
    const rib=alpineBenchmark?(.045*Math.abs(wave(u,18*s,phase+t*2.2))-.026)*Math.sin(Math.PI*t):0;
    // Higher-resolution Colorado faces carry discontinuous-looking but
    // spatially continuous ribs and erosion channels down the rock.
    const erosion=alpineBenchmark?(.055*Math.abs(wave(u,34*s,phase+t*4.8))-.035+.014*wave(u,61*s,phase-t*7))*Math.sin(Math.PI*t):0;
    const y=-3+(crest+3)*Math.pow(t,1.2)+height*(fold+shoulder+rib+erosion);
    const z=-depth+(1-t)*slopeDepth+5*wave(u,8.8*s,phase+t)+2*wave(u,32*s,phase+t*3)
      +(alpineBenchmark?7*wave(u,23*s,phase+t*3.8)*Math.sin(Math.PI*t):0);
    const gully=wave(u,30*s,phase+t*4.5)+.38*wave(u,59*s,phase+t*3.4);
    const stratum=wave(u,14*s,phase-t*15)+.45*wave(u,37*s,phase-t*22);
    // Rock remains exposed on the steep faces; snow settles in branching
    // gullies and high pockets instead of coating every summit equally.
    const chute=alpineBenchmark?Math.pow(Math.max(0,-gully),2)*.20:0;
    const snow=clamp((y/height-style.snow+.09*gully+.04*stratum+chute-(alpineBenchmark?.08:0))/.13,0,1);
    const rockShade=alpineBenchmark?.095*wave(u,81*s,phase-t*5)+.045*wave(u,113*s,phase-t*17):0;
    rows[row].push({x,y,z,snow,shade:clamp(.73+.18*gully+.085*stratum+.10*t+rockShade,.43,1.18)});
   }
  }
  result.push({rows,band,color:style.color});
 }
 return result;
}

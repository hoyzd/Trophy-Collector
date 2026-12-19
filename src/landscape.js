// Distances in metres in the local frame of each observation point.
// The 1,350 × 720 m map uses the same proportions as the illustrated parcel.
export const parcel = {width:1350, depth:720};
export const habitats = [
  {map:[26,39], near:23, far:336, half:34, rise:14, cover:98, bedding:[-88,-227], groves:[]},
  {map:[78,42], near:23, far:108, half:19, rise:4, cover:26, bedding:[31,-67], groves:[[10,44],[-8,74]]},
  {map:[27,76], near:23, far:79, half:18, rise:2, cover:22, bedding:[-24,-46], groves:[[-9,51],[10,64]]},
  {map:[66,80], near:24, far:178, half:20, rise:8, cover:25, bedding:[27,-110], groves:[[-8,39],[8,67],[-10,101],[9,131]]},
];

// Bias trips toward the near and middle distances. A saved trip retains
// its normalized lane, start time, direction and speed across the expansion.
export function rangeAt(site,lane) {
  const {near,far,groves}=habitats[site];
  // Reserve an eight-metre strip for each island of cover. The normalized
  // lane never moves during a visit, so skipping an island cannot cause jumps.
  let d=near+(far-near-8*groves.length)*Math.pow(lane,site===0 ? 2.5 : 1.75);
  for(const [,center] of groves)if(d>=center-4)d+=8;
  return d;
}
export const creekCenter=x=>13+2.7*Math.sin(x*.14)+1.4*Math.sin(x*.32);
export const creekWidth=x=>2.3+.6*Math.sin(x*.24+1);
export const trailCenter=d=>Math.sin(d*.102)*4+Math.sin(d*.041)*7;
export function elevation(site,x,z) {
  const {far,half,rise}=habitats[site], d=-z;
  const progress=Math.min(1,Math.max(0,(d-30)/(far-30)));
  // Crossings are level along the deer's stride. A shallow bowl keeps
  // distant crossings visible above the foreground, including from a blind.
  const valley=rise*progress*progress;
  const bank=site===0 ? Math.max(0,1-Math.abs(d)/21)*2.1 : 0;
  const edge=Math.max(0,Math.abs(x)-half,d-far-6,-d-12);
  const relief=Math.min(1,edge/(site===0?115:58));
  const hills=10+5*Math.sin(.032*x+.016*z)+4*Math.cos(.038*z-.02*x)
    +Math.min(1,edge/240)*(24+17*Math.cos(.014*x+.009*z));
  return valley+bank+relief*relief*hills;
}

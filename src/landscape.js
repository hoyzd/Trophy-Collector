// Distances in metres in the local frame of each observation point.
// The 1,760 × 940 m map uses the same proportions as the illustrated parcel.
export const parcel = {width:1760, depth:940};
export const habitats = [
  {map:[21,39], near:23, far:390, half:86, rise:14, cover:98, bedding:[-98,-227], groves:[]},
  {map:[77,36], near:23, far:134, half:40, rise:4, cover:44, bedding:[46,-67], groves:[[10,44],[-8,74]]},
  {map:[21,73], near:23, far:97, half:38, rise:2, cover:39, bedding:[-45,-46], groves:[[-9,51],[10,64]]},
  {map:[58,84], near:24, far:214, half:47, rise:8, cover:51, bedding:[51,-110], groves:[[-8,39],[8,67],[-10,101],[9,131]]},
  {map:[47,17], near:24, far:475, half:109, rise:18, cover:119, bedding:[122,-336], groves:[]},
  {map:[81,61], near:23, far:71, half:33, rise:5, cover:34, bedding:[-38,-39], groves:[[-7,32],[9,47],[-10,59]]},
  {map:[12,14], near:26, far:165, half:45, rise:11, cover:48, bedding:[-52,-86], groves:[[-14,39],[10,66],[-12,95],[13,124]]},
  {map:[86,12], near:30, far:310, half:76, rise:12, cover:83, bedding:[83,-182], groves:[[15,110],[-21,195]]},
];
// Half-width of each clearing. Both the wildlife clock and the rendered
// hedgerows use this boundary, independent of the current lens or camera.
export const clearing=[82,36,34,43,105,29,41,72];
export const isCreek=site=>site===1||site===5;
export const isField=site=>site===0||site===4||site===7;

// Bias trips toward the near and middle distances. A saved trip retains
// its normalized lane, start time, direction and speed across the expansion.
export function rangeAt(site,lane) {
  const {near,far,groves}=habitats[site];
  // Reserve an eight-metre strip for each island of cover. The normalized
  // lane never moves during a visit, so skipping an island cannot cause jumps.
  let d=near+(far-near-8*groves.length)*Math.pow(lane,site===4 ? 1.15 : site===0 ? 2.5 : 1.75);
  for(const [,center] of groves)if(d>=center-4)d+=8;
  return d;
}
export const creekCenter=x=>13+2.7*Math.sin(x*.14)+1.4*Math.sin(x*.32);
export const creekWidth=x=>2.3+.6*Math.sin(x*.24+1);
export const trailCenter=d=>Math.sin(d*.102)*4+Math.sin(d*.041)*7;
export function elevation(site,x,z) {
  const {far,half,rise}=habitats[site], d=-z;
  const progress=Math.min(1,Math.max(0,(d-30)/(far-30)));
  // Contours run across the property. A shallow bowl keeps
  // distant crossings visible above the foreground, including from a blind.
  const valley=rise*progress*progress;
  const bank=site===4 ? 14*Math.max(0,1-Math.abs(d)/21) : site===0 ? Math.max(0,1-Math.abs(d)/21)*2.1 : 0;
  const edge=Math.max(0,Math.abs(x)-half,d-far-6,-d-12);
  const relief=Math.min(1,edge/(isField(site)?115:58));
  const hills=10+5*Math.sin(.032*x+.016*z)+4*Math.cos(.038*z-.02*x)
    +Math.min(1,edge/240)*(24+17*Math.cos(.014*x+.009*z));
  // Broad side slopes leave the established central zero untouched.
  const flank=Math.min(1,Math.max(0,(Math.abs(x)-12)/(half-12)));
  const roll=flank*flank*(isField(site)?4.4:1.65)*(.55+.45*Math.sin(.044*d+.025*x))
    *Math.min(1,Math.max(0,(d-19)/32));
  return valley+bank+roll+relief*relief*hills;
}

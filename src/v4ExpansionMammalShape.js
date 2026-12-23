// Shared candidate body and age/sex dimensions. Mature size remains the
// inherited gene scale; younger bodies have shorter trunks and rounder heads.
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const finite=(v,fallback)=>Number.isFinite(v)?v:fallback;
export function candidateYouth(genes){
 return 1-clamp(finite(genes?.maturity,1)*1.4,0,1);
}
export function candidateMammalShape(name,genes){
 const young=candidateYouth(genes),adult=1-young,male=genes?.sex==="Male"?adult:0;
 const heavy=name==="Black bear"||name==="Mountain lion"||name==="Musk ox";
 return {
  unit:clamp(finite(genes?.unit,1),.35,2.4),
  frame:clamp(finite(genes?.frame,1),.7,1.3),
  chest:clamp(finite(genes?.chest,1),.65,1.4),
  head:name==="Musk ox"?[1,1,1]:[1+.045*young+(heavy?.06:.025)*male,1+.18*young+.025*male,1+.21*young+(heavy?.08:.035)*male],
  ear:1+.1*young,
  ...(name==="Bighorn sheep"?{neckWidth:1+.07*male-.17*(genes?.sex==="Female"?adult:0)-.09*young}:{})
 };
}
export function candidateCubSpots(name,genes){
 return name==="Mountain lion"&&genes?.coat!=="Albino"?candidateYouth(genes):0;
}

// Physical reference axes for the shared measured review horn paths. The
// renderer inverse-scales the path before attaching to the shaped head.
export function permanentReviewHornAxes(name,genes){const shape=candidateMammalShape(name,genes);return [shape.unit*shape.frame*shape.head[0],shape.unit*shape.head[1],shape.unit*shape.chest*shape.head[2]];}

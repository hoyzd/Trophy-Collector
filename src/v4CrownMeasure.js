// Frozen V4 measurement revision. Historical trophies must not change if
// trophy.js evolves later. Paths use centimetres, not rendered screen units.
const arc=path=>path.slice(1).reduce((n,v,i)=>n+Math.hypot(...v.map((x,k)=>x-path[i][k])),0);
const round=n=>Math.round(n*10)/10;
const primaryKinds=new Set(["Beam","Horn","Tusk","Ossicone"]);
export function measureCrownV1(parts){
 if(!Array.isArray(parts)||!parts.length)return null;
 const lengths=parts.map(p=>arc(p.path)),primary=parts.map((p,i)=>primaryKinds.has(p.kind)?i:-1).filter(i=>i>=0);
 if(!primary.length)return null;
 const z=parts.flatMap(p=>p.path.map(v=>v[2]));
 const tines=lengths.filter((n,i)=>!primary.includes(i)&&parts[i].kind!=="Fused"&&n>=2.54);
 const totals=[-1,1].map(side=>parts.reduce((n,p,i)=>p.side===side?n+lengths[i]:n,0));
 return {length:round(Math.max(...primary.map(i=>lengths[i]))),spread:round(Math.max(...z)-Math.min(...z)),
  mass:round(primary.reduce((n,i)=>n+2*Math.PI*parts[i].radius,0)),
  points:tines.length+primary.filter(i=>parts[i].kind==="Beam"&&lengths[i]>=2.54).length,
  longest:round(Math.max(0,...tines)),total:round(totals[0]+totals[1]),
  difference:round(Math.abs(totals[0]-totals[1])),
  segments:parts.map((p,i)=>[p.side,p.kind,round(lengths[i]),!!p.broken])};
}
export function crownBreakdown(parts){
 const summary=measureCrownV1(parts);if(!summary)return null;
 const sides=[-1,1].map(side=>{
  const list=parts.filter(p=>p.side===side);
  return {side,primary:list.filter(p=>primaryKinds.has(p.kind)).map(p=>({kind:p.kind,lengthCm:round(arc(p.path)),baseCircumferenceCm:round(2*Math.PI*p.radius)})),
   points:list.filter(p=>!primaryKinds.has(p.kind)&&p.kind!=="Fused"&&arc(p.path)>=2.54).map(p=>({kind:p.kind,lengthCm:round(arc(p.path)),broken:!!p.broken})),
   broken:list.filter(p=>p.broken).length};
 });
 return {method:"crown-geometry-v1",unit:"cm",summary,sides};
}

// Saved measurements remain authoritative. Attach new detail only when the
// inspected model still reproduces the recorded shape and segment order.
export function inspectionBreakdown(proof,metric){
 if(!proof?.complete||!Array.isArray(metric?.segments))return null;
 const detail=crownBreakdown(proof.parts);
 if(!detail)return null;
 const m=detail.summary;
 if(m.spread!==metric.spread||m.points!==metric.points||m.mass!==metric.mass||
   m.segments.length!==metric.segments.length||
   m.segments.some((segment,i)=>segment.some((v,k)=>v!==metric.segments[i]?.[k])))return null;
 return detail;
}

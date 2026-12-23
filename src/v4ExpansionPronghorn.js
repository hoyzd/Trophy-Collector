// Staged species-specific pronghorn sheath phenotype and measured paths.
// Shared trophy measure/renderer consume the same actual curves;
// unlike antlers and permanent sheep horns, these keratin sheaths regrow annually.
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const arc=p=>p.slice(1).reduce((v,q,i)=>v+Math.hypot(...q.map((x,k)=>x-p[i][k])),0);
export function pronghornSheathStage(month,sex){
 if(!Number.isInteger(month)||month<0||month>11||!["Male","Female"].includes(sex))return null;
 // Fictional calendar uses common northern buck season; female sheaths
 // maintain modest individual development, not the male annual curve.
 if(sex==="Female")return {stage:"Small sheath",growth:.9};
 if(month===10||month===11||month===0)return {stage:"Shed sheath",growth:0};
 if(month>=1&&month<=6)return {stage:"Growing sheath",growth:(month-.2)/7};
 return {stage:"Hard sheath",growth:1};
}
export function pronghornSheathPair(g,roots){
 const stage=pronghornSheathStage(g?.month,g?.sex);
 if(!stage||!roots||!Number.isFinite(g.development)||g.development<=0||!Number.isFinite(g.symmetry)||g.symmetry<=0||
   !Number.isFinite(g.girth)||g.girth<=0||!Number.isFinite(g.maturity)||g.maturity<0||g.maturity>1||
   !stage.growth||g.sex==="Female"&&g.hasSheaths!==true)return [];
 const output=[];
 for(const side of [-1,1]){
  const root=roots[side];if(!Array.isArray(root)||root.length!==3||root.some(x=>!Number.isFinite(x)))return [];
  const female=g.sex==="Female",length=(female?Math.min(5,g.development):g.development)*stage.growth*(side===1?g.symmetry:1);
  const curve=clamp(g.curve??1,.65,1.4);
  const path=Array.from({length:49},(_,i)=>{const t=i/48;return [-.27*curve*t*t-.13*t**5,t,side*.16*t];});
  const scale=length/arc(path);
  const horn=path.map(p=>p.map((v,i)=>root[i]+v*scale));
  const radius=length*(female?.115:.056)*clamp(g.girth,.6,1.5);
  output.push({side,kind:"Horn",path:horn,radius,tip:.035});
  if(!female&&g.maturity>.42&&length>8){
   // Forward prong at the actual mid-sheath centerline. Keep prong
   // length separate from the main sheath's independently scored length.
   const base=horn[24],len=length*(.20+.08*g.maturity);
   const branch=Array.from({length:19},(_,i)=>{const t=i/18;return [.95*t,.35*t*t,side*.09*t];});
   const b=len/arc(branch);
   output.push({side,kind:"Prong",path:branch.map(p=>p.map((v,i)=>base[i]+b*v)),radius:radius*.61,tip:.025});
  }
 }
 return output;
}
